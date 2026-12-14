import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Globe,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import { isFirebaseConfigured } from '../../firebase/config';
import { getActiveSkillListings } from '../../services/listingService';
import { getProviderRatingSummaryMap } from '../../services/reviewService';
import { getPublicProfilesMap } from '../../services/userService';
import { SKILL_CATEGORIES, getSkillsByCategory } from '../../utils/skillMasterList';
import SkillDetailModal from './SkillDetailModal';
import './SkillDiscoverySection.css';

const CATEGORY_MAP = Object.fromEntries(SKILL_CATEGORIES.map((c) => [c.id, c.name]));

export default function SkillDiscoverySection({
  title = 'Live Community Skill Listings',
  subtitle = 'Browse active skills shared by verified local providers. Filter by skill, category, location, or online/in-person availability.',
  compact = false,
  onRequestSubmitted,
}) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [skillFilter, setSkillFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('all');

  const [selectedListing, setSelectedListing] = useState(null);

  const loadListings = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await getActiveSkillListings();
      const providerUids = data.map((item) => item.providerUid);
      const [profilesMap, ratingsMap] = await Promise.all([
        getPublicProfilesMap(providerUids),
        getProviderRatingSummaryMap(providerUids),
      ]);
      const enriched = data.map((item) => ({
        ...item,
        providerName: profilesMap[item.providerUid]?.fullName || item.providerName || 'Community Provider',
        providerLocation: profilesMap[item.providerUid]?.location || item.providerLocation || item.location,
        providerBio: profilesMap[item.providerUid]?.bio || '',
        averageRating: ratingsMap[item.providerUid]?.averageRating || 0,
        totalReviews: ratingsMap[item.providerUid]?.totalReviews || 0,
      }));
      setListings(enriched);
    } catch (err) {
      setError(err.message || 'Unable to load skill listings right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const availableSkillsForFilter = useMemo(
    () => getSkillsByCategory(categoryFilter),
    [categoryFilter]
  );

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    const chosenSkill = skillFilter !== 'all' ? skillFilter.toLowerCase() : '';

    return listings.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;

      if (chosenSkill) {
        const skillText = `${item.title || ''} ${item.teachTopics || ''}`.toLowerCase();
        if (!skillText.includes(chosenSkill)) return false;
      }

      if (modeFilter !== 'all') {
        if (modeFilter === 'online' && item.teachingMode === 'in-person') return false;
        if (modeFilter === 'in-person' && item.teachingMode === 'online') return false;
      }

      if (loc) {
        const itemLoc = `${item.location || ''} ${item.providerLocation || ''}`.toLowerCase();
        if (!itemLoc.includes(loc)) return false;
      }

      if (q) {
        const text = [
          item.title,
          item.description,
          item.teachTopics,
          item.exchangeTopics,
          item.providerName,
          CATEGORY_MAP[item.category] || item.category,
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }

      return true;
    });
  }, [listings, searchQuery, categoryFilter, skillFilter, locationFilter, modeFilter]);

  const hasFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'all' ||
    skillFilter !== 'all' ||
    locationFilter.trim() !== '' ||
    modeFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setSkillFilter('all');
    setLocationFilter('');
    setModeFilter('all');
  };

  return (
    <section className={compact ? 'discovery discovery--compact' : 'section section--cream'}>
      <div className={compact ? '' : 'container'}>
        {!compact && (
          <div className="section__header">
            <span className="section__eyebrow">
              <Sparkles size={14} />
              <span>Real-Time Firestore Directory</span>
            </span>
            <h2 className="section__title">{title}</h2>
            <p className="section__subtitle">{subtitle}</p>
          </div>
        )}

        <div className="discovery__filters">
          <div className="discovery__filter-field discovery__filter-field--wide">
            <Search size={17} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill name, topic, or provider..."
              aria-label="Search skill listings"
            />
          </div>

          <div className="discovery__filter-field">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setSkillFilter('all');
              }}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="discovery__filter-field">
            <select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              aria-label="Filter by specific skill"
            >
              <option value="all">All Skills</option>
              {availableSkillsForFilter.map((skill) => (
                <option key={`${skill.categoryId}_${skill.name}`} value={skill.name}>
                  {skill.name}
                </option>
              ))}
            </select>
          </div>

          <div className="discovery__filter-field">
            <MapPin size={16} />
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Filter by location..."
              aria-label="Filter by location"
            />
          </div>

          <div className="discovery__filter-field">
            <Globe size={16} />
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              aria-label="Filter by teaching mode"
            >
              <option value="all">Online & In-Person</option>
              <option value="online">Online Available</option>
              <option value="in-person">In-Person Available</option>
            </select>
          </div>

          {hasFilters && (
            <button type="button" className="btn btn--secondary" onClick={resetFilters}>
              <RotateCcw size={15} />
              <span>Reset</span>
            </button>
          )}
        </div>

        {!isFirebaseConfigured ? (
          <div className="discovery__state">
            <AlertCircle size={22} />
            <p>Configure Firebase in <code>.env.local</code> to load live community skill listings.</p>
          </div>
        ) : loading ? (
          <div className="discovery__state">
            <Loader2 size={24} className="spin" />
            <p>Loading active skill listings...</p>
          </div>
        ) : error ? (
          <div className="discovery__state discovery__state--error">
            <AlertCircle size={22} />
            <p>{error}</p>
            <button type="button" className="btn btn--secondary" onClick={loadListings}>
              Try Again
            </button>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="discovery__state">
            <p>
              {listings.length === 0
                ? 'No published skill listings yet. Providers can create the first listing from their Provider Dashboard!'
                : 'No active listings match your current filters.'}
            </p>
            {hasFilters && (
              <button type="button" className="btn btn--secondary" onClick={resetFilters}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="discovery__grid">
            {filteredListings.map((listing) => (
              <article key={listing.id} className="listing-card">
                <div className="listing-card__top">
                  <span className="listing-card__category">
                    {CATEGORY_MAP[listing.category] || listing.category}
                  </span>
                  <span className="listing-card__price">
                    <Tag size={13} />
                    {listing.pricingType === 'paid' && listing.price > 0
                      ? `$${listing.price}/session`
                      : listing.pricingType === 'free'
                        ? 'Free Session'
                        : 'Skill Exchange'}
                  </span>
                </div>

                <h3 className="listing-card__title">{listing.title}</h3>
                <p className="listing-card__desc">{listing.description}</p>

                {listing.exchangeTopics && (
                  <div className="listing-card__swap">
                    <ArrowLeftRight size={14} />
                    <span>Open to learn: {listing.exchangeTopics}</span>
                  </div>
                )}

                <div className="listing-card__meta">
                  <span className="listing-card__provider-line">
                    <strong>{listing.providerName}</strong> • {listing.experienceLevel}
                    {listing.totalReviews > 0 && (
                      <span className="listing-card__rating">
                        <Star size={13} fill="currentColor" />
                        {listing.averageRating} ({listing.totalReviews})
                      </span>
                    )}
                  </span>
                  <span className="listing-card__loc">
                    <MapPin size={13} />
                    {listing.teachingMode === 'online'
                      ? 'Online'
                      : listing.teachingMode === 'both'
                        ? `${listing.location} & Online`
                        : listing.location}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn--primary listing-card__btn"
                  onClick={() => setSelectedListing(listing)}
                >
                  View Details & Request
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedListing && (
        <SkillDetailModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onRequestSubmitted={() => {
            setSelectedListing(null);
            if (onRequestSubmitted) onRequestSubmitted();
          }}
        />
      )}
    </section>
  );
}


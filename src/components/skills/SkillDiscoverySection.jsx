import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Globe,
  Loader2,
  MapPin,
  RotateCcw,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import { isFirebaseConfigured } from '../../firebase/config';
import { getProviderAvailability } from '../../services/availabilityService';
import { getActiveSkillListings } from '../../services/listingService';
import { getMasterSkillCatalog } from '../../services/masterSkillService';
import { getProviderRatingSummaryMap } from '../../services/reviewService';
import { getPublicProfilesMap } from '../../services/userService';
import {
  SKILL_CATEGORIES,
  SKILL_MASTER_LIST,
  getSkillsByCategory,
  searchMasterSkills,
} from '../../utils/skillMasterList';
import ExpandableSkillBrowser from './ExpandableSkillBrowser';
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
  const [masterCatalog, setMasterCatalog] = useState(SKILL_MASTER_LIST);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [subcategoryFilter, setSubcategoryFilter] = useState('all');
  const [skillFilter, setSkillFilter] = useState('all');
  const [skillIdFilter, setSkillIdFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('all');

  const [selectedListing, setSelectedListing] = useState(null);
  const resultsBannerRef = useRef(null);

  const loadListings = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await getActiveSkillListings();
      const providerUids = data.map((item) => item.providerUid).filter(Boolean);
      const uniqueProviderUids = Array.from(new Set(providerUids));
      const [profilesMap, ratingsMap, availabilityEntries] = await Promise.all([
        getPublicProfilesMap(providerUids),
        getProviderRatingSummaryMap(providerUids),
        Promise.all(
          uniqueProviderUids.map(async (uid) => [
            uid,
            await getProviderAvailability(uid).catch(() => ({ sessionDurationMinutes: 60, slots: [] })),
          ])
        ),
      ]);
      const availabilityMap = Object.fromEntries(availabilityEntries);
      const enriched = data.map((item) => {
        const avail = availabilityMap[item.providerUid] || { sessionDurationMinutes: 60, slots: [] };
        const availableDays = Array.from(new Set((avail.slots || []).map((s) => s.day)));
        return {
          ...item,
          providerName: profilesMap[item.providerUid]?.fullName || item.providerName || 'Community Provider',
          providerLocation: profilesMap[item.providerUid]?.location || item.providerLocation || item.location,
          providerBio: profilesMap[item.providerUid]?.bio || '',
          averageRating: ratingsMap[item.providerUid]?.averageRating || 0,
          totalReviews: ratingsMap[item.providerUid]?.totalReviews || 0,
          sessionDurationMinutes: avail.sessionDurationMinutes || 60,
          availableDays,
        };
      });
      setListings(enriched);
    } catch (err) {
      setError(err.message || 'Unable to load skill listings right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadListings();
    getMasterSkillCatalog().then(setMasterCatalog).catch(() => {});
  }, [loadListings]);

  const availableSkillsForFilter = useMemo(
    () => getSkillsByCategory(categoryFilter, masterCatalog),
    [categoryFilter, masterCatalog]
  );

  const synonymMatchedSkills = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    return searchMasterSkills(q, masterCatalog);
  }, [searchQuery, masterCatalog]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    const chosenSkill = skillFilter !== 'all' ? skillFilter.toLowerCase() : '';
    const synonymIds = new Set(synonymMatchedSkills.map((s) => s.id));
    const synonymNames = synonymMatchedSkills.map((s) => s.name.toLowerCase());

    const selectedMasterObj =
      skillIdFilter !== 'all' || chosenSkill
        ? availableSkillsForFilter.find(
            (s) =>
              (skillIdFilter !== 'all' && s.id === skillIdFilter) ||
              (chosenSkill && s.name.toLowerCase() === chosenSkill)
          )
        : null;
    const selectedSynonyms = Array.isArray(selectedMasterObj?.synonyms)
      ? selectedMasterObj.synonyms.map((syn) => syn.toLowerCase())
      : [];
    const selectedTokens = chosenSkill
      .split(/[\s&/(),]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 3);
    const primaryPhrase = chosenSkill
      .split(/\s*[&/(]\s*/)[0]
      ?.trim()
      .replace(/\s+(basics|skills|for beginners)$/i, '')
      .trim();

    return listings.filter((item) => {
      const hasSpecificSkill = skillIdFilter !== 'all' || Boolean(chosenSkill);

      if (!hasSpecificSkill && categoryFilter !== 'all') {
        const itemCatId = item.categoryId || item.category;
        if (itemCatId !== categoryFilter && item.category !== categoryFilter) {
          return false;
        }
      }

      if (!hasSpecificSkill && subcategoryFilter !== 'all') {
        const subSkills = availableSkillsForFilter
          .filter((s) => s.subcategoryId === subcategoryFilter)
          .map((s) => s.name.toLowerCase());
        const matchesSubId = item.subcategoryId === subcategoryFilter;
        const matchesSubName = subSkills.some((name) =>
          `${item.title || ''} ${item.skillName || ''} ${item.teachTopics || ''}`
            .toLowerCase()
            .includes(name)
        );
        const matchesSelectedInSub =
          selectedMasterObj && selectedMasterObj.subcategoryId === subcategoryFilter;
        if (!matchesSubId && !matchesSubName && !matchesSelectedInSub) return false;
      }

      if (hasSpecificSkill) {
        const matchesId =
          skillIdFilter !== 'all' &&
          (item.skillId === skillIdFilter ||
            item.masterSkillId === skillIdFilter ||
            (item.skillName && item.skillName.toLowerCase() === chosenSkill));
        const skillText = `${item.title || ''} ${item.skillName || ''} ${item.teachTopics || ''} ${item.description || ''}`.toLowerCase();
        const matchesTitle = chosenSkill ? skillText.includes(chosenSkill) : false;
        const matchesPrimaryPhrase =
          !item.skillId && primaryPhrase && primaryPhrase.length >= 5
            ? skillText.includes(primaryPhrase)
            : false;
        const matchesSynonym = selectedSynonyms.some((syn) => skillText.includes(syn));
        const matchesTokens =
          selectedTokens.length > 0 && selectedTokens.every((token) => skillText.includes(token));
        if (
          !matchesId &&
          !matchesTitle &&
          !matchesPrimaryPhrase &&
          !matchesSynonym &&
          !matchesTokens
        ) {
          return false;
        }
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
          item.skillName,
          item.description,
          item.teachTopics,
          item.exchangeTopics,
          item.providerName,
          item.subcategoryName,
          item.categoryName,
          CATEGORY_MAP[item.category] || item.category,
        ]
          .join(' ')
          .toLowerCase();
        const directMatch = text.includes(q);
        const synonymMatch =
          (item.skillId && synonymIds.has(item.skillId)) ||
          synonymNames.some((name) => text.includes(name));
        if (!directMatch && !synonymMatch) return false;
      }

      return true;
    });
  }, [
    listings,
    searchQuery,
    categoryFilter,
    subcategoryFilter,
    skillFilter,
    skillIdFilter,
    locationFilter,
    modeFilter,
    availableSkillsForFilter,
    synonymMatchedSkills,
  ]);

  const hasFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'all' ||
    subcategoryFilter !== 'all' ||
    skillFilter !== 'all' ||
    skillIdFilter !== 'all' ||
    locationFilter.trim() !== '' ||
    modeFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setSubcategoryFilter('all');
    setSkillFilter('all');
    setSkillIdFilter('all');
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

        <ExpandableSkillBrowser
          catalog={masterCatalog}
          mode="browse"
          heading="Find a Skill"
          categoriesHeading="Browse Categories"
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategoryId={categoryFilter}
          selectedSubcategoryId={subcategoryFilter}
          selectedSkillId={skillIdFilter}
          onSelectSkill={({ categoryId, subcategoryId, skill }) => {
            setSearchQuery('');
            setCategoryFilter(categoryId);
            setSubcategoryFilter(subcategoryId);
            setSkillFilter(skill.name);
            setSkillIdFilter(skill.id || skill.name);
            setTimeout(() => {
              resultsBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 60);
          }}
          onClearSelection={resetFilters}
        />

        <div className="discovery__filters">
          <div className="discovery__filter-field">
            <MapPin size={16} />
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Filter by neighbourhood or location..."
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

        {(skillFilter !== 'all' || subcategoryFilter !== 'all' || categoryFilter !== 'all') && (
          <div
            ref={resultsBannerRef}
            className="skill-browser__selected-banner"
            role="status"
            aria-live="polite"
          >
            Showing <strong>{filteredListings.length}</strong>{' '}
            {filteredListings.length === 1 ? 'listing' : 'listings'}
            {skillFilter !== 'all'
              ? ` for "${skillFilter}"`
              : categoryFilter !== 'all'
                ? ` in ${CATEGORY_MAP[categoryFilter] || categoryFilter}`
                : ''}
            .
          </div>
        )}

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
              {skillFilter !== 'all'
                ? `No providers have published an active listing for "${skillFilter}" yet. Explore another skill or check back soon.`
                : listings.length === 0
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
                  <span className="listing-card__loc">
                    {listing.availableDays?.length > 0
                      ? `Slots: ${listing.availableDays.join(', ')} (${listing.sessionDurationMinutes} min)`
                      : `Duration: ${listing.sessionDurationMinutes || 60} min`}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn--primary listing-card__btn"
                  onClick={() => setSelectedListing(listing)}
                >
                  View Details &amp; Schedule Session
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


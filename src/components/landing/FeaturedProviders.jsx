import { MapPin, RotateCcw, Tag } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import './FeaturedProviders.css';

export default function FeaturedProviders({
  providers,
  hasActiveFilters,
  onResetFilters,
  onSelectProvider,
}) {
  const { t } = useLanguage();

  return (
    <section id="providers" className="section section--cream">
      <div className="container">
        <div className="section__header">
          <span className="section__eyebrow">{t.providers.eyebrow}</span>
          <h2 className="section__title">{t.providers.title}</h2>
          <p className="section__subtitle">{t.providers.subtitle}</p>
        </div>

        {hasActiveFilters && (
          <div className="providers__filter-bar">
            <span>
              {t.search.resultsPrefix} <strong>{providers.length}</strong> {t.search.resultsSuffix}
            </span>
            <button type="button" className="providers__reset-btn" onClick={onResetFilters}>
              <RotateCcw size={15} />
              <span>{t.search.clearFilter}</span>
            </button>
          </div>
        )}

        {providers.length === 0 ? (
          <div className="providers__empty">
            <p>{t.providers.noMatches}</p>
            <button type="button" className="btn btn--primary" onClick={onResetFilters}>
              {t.search.clearFilter}
            </button>
          </div>
        ) : (
          <div className="providers__grid">
            {providers.map((provider) => (
              <article key={provider.id} className="provider-card">
                <div className="provider-card__header">
                  <div className="provider-card__identity">
                    <div className="provider-card__avatar">{provider.initials}</div>
                    <div>
                      <h3 className="provider-card__name">{provider.name}</h3>
                      <p className="provider-card__role">{provider.role}</p>
                    </div>
                  </div>

                  <span className="provider-card__demo-pill">{t.providers.demoBadge}</span>
                </div>

                <div className="provider-card__skill-offered">
                  <span>Skill Offered</span>
                  <strong>{provider.skillOffered}</strong>
                </div>

                <p className="provider-card__desc">{provider.description}</p>

                <div className="provider-card__details">
                  <span className="provider-card__detail-item">
                    <MapPin size={14} />
                    {provider.location}
                  </span>
                  <span className="provider-card__session-badge">
                    <Tag size={13} />
                    {provider.sessionType}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn--secondary provider-card__btn"
                  onClick={() => onSelectProvider(provider)}
                >
                  {t.providers.viewProfile}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

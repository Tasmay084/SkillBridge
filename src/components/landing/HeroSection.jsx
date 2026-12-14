import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MapPin,
  Play,
  Sparkles,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import './HeroSection.css';

export default function HeroSection({ onOpenDemo }) {
  const { t } = useLanguage();

  return (
    <section id="top" className="hero">
      <div className="container hero__grid">
        <div className="hero__content">
          <div className="hero__badge">
            <Sparkles size={15} />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="hero__title">
            {t.hero.titleLine1}
            <span className="hero__title-accent">{t.hero.titleAccent}</span>
            {t.hero.titleLine3}
          </h1>

          <p className="hero__subtitle">{t.hero.subtitle}</p>

          <div className="hero__ctas">
            <Link to="/register" className="btn btn--primary hero__cta-primary">
              <span>{t.hero.primaryCta}</span>
              <ArrowRight size={18} />
            </Link>

            <button
              type="button"
              className="btn btn--secondary"
              onClick={onOpenDemo}
            >
              <Play size={16} fill="currentColor" />
              <span>{t.hero.secondaryCta}</span>
            </button>
          </div>

          <div className="hero__trust">
            <div className="hero__trust-item">
              <CheckCircle2 size={18} />
              <span>{t.hero.trust1}</span>
            </div>
            <div className="hero__trust-item">
              <MapPin size={18} />
              <span>{t.hero.trust2}</span>
            </div>
            <div className="hero__trust-item">
              <Clock size={18} />
              <span>{t.hero.trust3}</span>
            </div>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__card-backdrop" aria-hidden="true" />

          <div className="hero__showcase-card">
            <div className="hero__showcase-header">
              <span className="hero__showcase-pill">{t.hero.showcasePill}</span>
              <span className="hero__showcase-dot" />
            </div>

            <div className="hero__showcase-body">
              <div className="hero__session-preview">
                <div className="hero__avatar-group">
                  <span className="hero__avatar">AP</span>
                  <span className="hero__avatar hero__avatar--alt">FK</span>
                </div>
                <div>
                  <p className="hero__session-title">{t.hero.showcaseTitle}</p>
                  <p className="hero__session-meta">{t.hero.showcaseMeta}</p>
                </div>
              </div>

              <div className="hero__progress-box">
                <div className="hero__progress-row">
                  <span>{t.hero.showcaseActivityTitle}</span>
                  <strong>{t.hero.showcaseActivityStatus}</strong>
                </div>
                <div className="hero__progress-track">
                  <div className="hero__progress-fill" />
                </div>
                <div className="hero__progress-tags">
                  <span>{t.hero.showcaseTag1}</span>
                  <span>{t.hero.showcaseTag2}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="hero__float-stat hero__float-stat--members">
            <span className="hero__float-icon">
              <Users size={18} />
            </span>
            <div>
              <strong>{t.hero.statMembersLabel}</strong>
              <span>{t.hero.statMembersSub}</span>
            </div>
          </div>

          <div className="hero__float-stat hero__float-stat--rating">
            <span className="hero__float-icon">
              <HeartHandshake size={18} />
            </span>
            <div>
              <strong>{t.hero.statRatingLabel}</strong>
              <span>{t.hero.statRatingSub}</span>
            </div>
          </div>

          <div className="hero__float-stat hero__float-stat--skills">
            <span className="hero__float-icon">
              <BookOpen size={18} />
            </span>
            <div>
              <strong>{t.hero.statSkillsLabel}</strong>
              <span>{t.hero.statSkillsSub}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

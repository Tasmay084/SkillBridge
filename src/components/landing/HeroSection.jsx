import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  MapPin,
  Play,
  Search,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import './HeroSection.css';

export default function HeroSection({ onOpenDemo, onSearchSkills }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState('');

  const handleHeroSearch = (event) => {
    event.preventDefault();
    if (onSearchSkills) {
      onSearchSkills(heroQuery);
      return;
    }
    navigate('/explore');
  };

  return (
    <section id="top" className="hero">
      <div className="container hero__grid">
        {/* Left side: Indian mentor/learner portrait + decorative skill tags */}
        <div className="hero__visual">
          <div className="hero__photo-frame">
            <img
              src="/images/hero-indian-woman.jpg"
              alt="Confident Indian woman holding a notebook ready to share skills on SkillBridge"
              className="hero__photo"
            />

            <span className="hero__tag hero__tag--top-left">
              <Sparkles size={13} />
              <span>Business &amp; Tech</span>
            </span>

            <span className="hero__tag hero__tag--mid-left">
              <Sparkles size={13} />
              <span>Creative Arts</span>
            </span>

            <span className="hero__tag hero__tag--right">
              <Sparkles size={13} />
              <span>Language Skills</span>
            </span>

            <div className="hero__progress-card" aria-hidden="true">
              <div className="hero__progress-card-head">
                <BarChart3 size={14} />
                <span>Your Learning Progress</span>
              </div>
              <div className="hero__mini-bars">
                <span style={{ height: '38%' }} />
                <span style={{ height: '56%' }} />
                <span style={{ height: '74%' }} />
                <span className="is-peak" style={{ height: '94%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Bold heading, description, search bar, and CTAs */}
        <div className="hero__content">
          <div className="hero__badge">
            <Sparkles size={15} />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="hero__title">
            Discover Skills.
            <span className="hero__title-accent">Share Knowledge.</span>
            Grow Together.
          </h1>

          <p className="hero__subtitle">
            Connect directly with talented local learners, experienced mentors, and skilled
            neighbours. Learn practical real-world skills, share your own knowledge, and grow
            together through affordable sessions and community skill exchange.
          </p>

          <form className="hero__search-form" onSubmit={handleHeroSearch}>
            <div className="hero__search-input-wrap">
              <Search size={18} />
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search skills, mentors, or topics..."
                aria-label="Search skills, mentors, or topics"
              />
            </div>
            <button type="submit" className="btn btn--primary hero__explore-btn">
              <span>Explore Skills</span>
              <ArrowRight size={17} />
            </button>
          </form>

          <div className="hero__ctas">
            <Link to="/register" className="btn btn--secondary hero__cta-secondary">
              <span>{t.hero.primaryCta}</span>
              <ArrowRight size={16} />
            </Link>

            <button
              type="button"
              className="btn btn--secondary"
              onClick={onOpenDemo}
            >
              <Play size={15} fill="currentColor" />
              <span>{t.hero.secondaryCta}</span>
            </button>
          </div>

          <div className="hero__trust">
            <div className="hero__trust-item">
              <CheckCircle2 size={17} />
              <span>{t.hero.trust1}</span>
            </div>
            <div className="hero__trust-item">
              <MapPin size={17} />
              <span>{t.hero.trust2}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

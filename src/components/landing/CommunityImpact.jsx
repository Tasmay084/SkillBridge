import { Award, BookOpenCheck, Hammer, HeartHandshake, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { COMMUNITY_BENEFITS } from '../../utils/homepageData';
import './CommunityImpact.css';

const BENEFIT_ICONS = {
  BookOpenCheck,
  Award,
  Sparkles,
  Hammer,
  HeartHandshake,
};

export default function CommunityImpact() {
  const { t } = useLanguage();

  return (
    <section className="section section--forest">
      <div className="container">
        <div className="section__header">
          <span className="section__eyebrow">{t.impact.eyebrow}</span>
          <h2 className="section__title">{t.impact.title}</h2>
          <p className="section__subtitle">{t.impact.subtitle}</p>
        </div>

        <div className="impact__benefits-grid">
          {COMMUNITY_BENEFITS.map((benefit) => {
            const Icon = BENEFIT_ICONS[benefit.iconName] || HeartHandshake;

            return (
              <div key={benefit.id} className="impact-benefit-card">
                <span className="impact-benefit-card__icon">
                  <Icon size={22} />
                </span>
                <h3 className="impact-benefit-card__title">{benefit.title}</h3>
                <p className="impact-benefit-card__desc">{benefit.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

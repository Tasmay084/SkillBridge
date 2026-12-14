import { MessageSquareHeart, Search, Users } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { HOW_IT_WORKS_STEPS } from '../../utils/homepageData';
import './HowItWorks.css';

const STEP_ICONS = {
  Search,
  MessageSquareHeart,
  Users,
};

export default function HowItWorks() {
  const { t } = useLanguage();

  return (
    <section id="how-it-works" className="section section--beige">
      <div className="container">
        <div className="section__header">
          <span className="section__eyebrow">{t.howItWorks.eyebrow}</span>
          <h2 className="section__title">{t.howItWorks.title}</h2>
          <p className="section__subtitle">{t.howItWorks.subtitle}</p>
        </div>

        <div className="steps__grid">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = STEP_ICONS[item.iconName] || Search;

            return (
              <div key={item.step} className="step-card">
                <div className="step-card__top">
                  <span className="step-card__icon">
                    <Icon size={22} />
                  </span>
                  <span className="step-card__num">{item.step}</span>
                </div>
                <h3 className="step-card__title">{item.title}</h3>
                <p className="step-card__desc">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

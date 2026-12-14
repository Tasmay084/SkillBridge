import { ArrowLeftRight, Calendar, Clock, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { SKILL_EXCHANGES } from '../../utils/homepageData';
import './SkillExchangeSection.css';

export default function SkillExchangeSection({ onProposeSwap }) {
  const { t } = useLanguage();

  return (
    <section id="skill-exchange" className="section section--cream">
      <div className="container">
        <div className="section__header">
          <span className="section__eyebrow">{t.exchange.eyebrow}</span>
          <h2 className="section__title">{t.exchange.title}</h2>
          <p className="section__subtitle">{t.exchange.subtitle}</p>
        </div>

        <div className="exchange__grid">
          {SKILL_EXCHANGES.map((item) => (
            <article key={item.id} className="exchange-card">
              <div className="exchange-card__user">
                <span className="exchange-card__avatar">{item.initials}</span>
                <div>
                  <h3 className="exchange-card__name">{item.member}</h3>
                  <p className="exchange-card__location">
                    <MapPin size={13} />
                    <span>{item.location}</span>
                  </p>
                </div>
              </div>

              <div className="exchange-card__pair">
                <div className="exchange-card__side">
                  <span>Offering</span>
                  <strong>{item.offering}</strong>
                </div>
                <span className="exchange-card__swap-icon" aria-hidden="true">
                  <ArrowLeftRight size={16} />
                </span>
                <div className="exchange-card__side exchange-card__side--seeking">
                  <span>Seeking</span>
                  <strong>{item.seeking}</strong>
                </div>
              </div>

              <div className="exchange-card__schedule">
                <span>
                  <Calendar size={14} />
                  {item.availability}
                </span>
                <span>
                  <Clock size={14} />
                  {item.duration}
                </span>
              </div>

              <button
                type="button"
                className="btn btn--primary exchange-card__btn"
                onClick={() => onProposeSwap(item)}
              >
                {t.exchange.proposeSwap}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

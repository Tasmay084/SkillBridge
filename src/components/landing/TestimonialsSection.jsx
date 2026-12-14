import { Quote } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { TESTIMONIALS } from '../../utils/homepageData';
import './TestimonialsSection.css';

export default function TestimonialsSection() {
  const { t } = useLanguage();

  return (
    <section id="testimonials" className="section section--beige">
      <div className="container">
        <div className="section__header">
          <span className="section__eyebrow">{t.testimonials.eyebrow}</span>
          <h2 className="section__title">{t.testimonials.title}</h2>
          <p className="section__subtitle">{t.testimonials.subtitle}</p>
        </div>

        <div className="testimonials__grid">
          {TESTIMONIALS.map((item) => (
            <article key={item.id} className="testimonial-card">
              <div className="testimonial-card__top">
                <span className="testimonial-card__quote-icon" aria-hidden="true">
                  <Quote size={18} />
                </span>
                <span className="provider-card__demo-pill">Sample Story</span>
              </div>

              <p className="testimonial-card__quote">“{item.quote}”</p>

              <div className="testimonial-card__author">
                <span className="testimonial-card__avatar">{item.initials}</span>
                <div>
                  <strong>{item.author}</strong>
                  <span>{item.role}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

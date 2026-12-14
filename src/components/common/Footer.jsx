import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import './Footer.css';

export default function Footer() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSubscribe = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const handleSectionLink = (event, sectionId) => {
    event.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand-col">
            <Link
              to="/"
              className="footer__brand"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <span className="footer__logo-mark">
                <Sparkles size={18} />
              </span>
              <span>
                Skill<strong>Bridge</strong>
              </span>
            </Link>
            <p className="footer__tagline">{t.footer.tagline}</p>
          </div>

          <div className="footer__links-col">
            <h4>Platform</h4>
            <Link to="/about">About SkillBridge</Link>
            <a href="#skills" onClick={(e) => handleSectionLink(e, 'skills')}>
              Explore Skills
            </a>
            <Link to="/become-provider">Become a Provider</Link>
            <a href="#how-it-works" onClick={(e) => handleSectionLink(e, 'how-it-works')}>
              How It Works
            </a>
          </div>

          <div className="footer__links-col">
            <h4>Support & Legal</h4>
            <Link to="/contact">Contact Us</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms and Conditions</Link>
          </div>

          <div className="footer__newsletter-col">
            <h4>{t.footer.newsletterTitle}</h4>
            <p>{t.footer.newsletterSubtitle}</p>

            {subscribed ? (
              <div className="footer__subscribed">
                <CheckCircle2 size={18} />
                <span>{t.footer.newsletterSuccess}</span>
              </div>
            ) : (
              <form className="footer__form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.footer.newsletterPlaceholder}
                  aria-label="Email address for newsletter"
                />
                <button type="submit" className="btn btn--cream">
                  {t.footer.newsletterCta}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} SkillBridge. Hyperlocal Community Skill Sharing.</p>
          <a href="#top" onClick={(e) => handleSectionLink(e, 'top')}>
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

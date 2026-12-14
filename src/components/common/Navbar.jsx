import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ChevronDown,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { useAuth } from '../../context/useAuth';
import { switchActiveRole } from '../../services/userService';
import NotificationBell from '../notifications/NotificationBell';
import './Navbar.css';

const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const langWrapperRef = useRef(null);
  const profileWrapperRef = useRef(null);

  const { language, setLanguage, t } = useLanguage();
  const { user, profile, isAuthenticated, refreshProfile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const roles = Array.isArray(profile?.roles) && profile.roles.length > 0 ? profile.roles : ['learner'];
  const activeRole = roles.includes(profile?.activeRole) ? profile.activeRole : roles[0];
  const isDualRole = roles.includes('learner') && roles.includes('provider');
  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Account';

  useEffect(() => {
    if (!langMenuOpen && !profileMenuOpen) return undefined;

    const handleClickOutside = (event) => {
      if (langWrapperRef.current && !langWrapperRef.current.contains(event.target)) {
        setLangMenuOpen(false);
      }
      if (profileWrapperRef.current && !profileWrapperRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [langMenuOpen, profileMenuOpen]);

  const navLinks = [
    { label: t.nav.howItWorks, id: 'how-it-works' },
    { label: t.nav.skills, id: 'skills' },
    { label: t.nav.providers, id: 'providers' },
    { label: t.nav.skillExchange, id: 'skill-exchange' },
    { label: t.nav.testimonials, id: 'testimonials' },
  ];

  const handleSectionNavigate = (event, sectionId) => {
    event.preventDefault();
    setMobileOpen(false);

    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }

    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLogoClick = () => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLanguage = (code) => {
    setLanguage(code);
    setLangMenuOpen(false);
    setMobileOpen(false);
  };

  const handleQuickSwitchRole = async () => {
    if (!user?.uid || !isDualRole) return;
    const nextRole = activeRole === 'provider' ? 'learner' : 'provider';
    try {
      await switchActiveRole(user.uid, nextRole, roles);
      await refreshProfile();
      setProfileMenuOpen(false);
      setMobileOpen(false);
    } catch {
      // Handled in dashboard if detailed feedback is needed
    }
  };

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link
          to="/"
          className="navbar__brand"
          aria-label="SkillBridge Home"
          onClick={handleLogoClick}
        >
          <span className="navbar__logo-mark">
            <Sparkles size={18} />
          </span>
          <span className="navbar__brand-text">
            Skill<strong>Bridge</strong>
          </span>
        </Link>

        <nav className="navbar__links" aria-label="Primary Navigation">
          {navLinks.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="navbar__link"
              onClick={(e) => handleSectionNavigate(e, item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="navbar__actions">
          <div className="navbar__lang-wrapper" ref={langWrapperRef}>
            <button
              type="button"
              className="navbar__lang-btn"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label={t.nav.languageLabel}
              aria-expanded={langMenuOpen}
            >
              <Globe size={16} />
              <span>{language.toUpperCase()}</span>
              <ChevronDown size={14} />
            </button>

            {langMenuOpen && (
              <div className="navbar__lang-menu" role="menu" aria-label={t.nav.languageLabel}>
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={language === opt.code}
                    className={`navbar__lang-option ${language === opt.code ? 'is-selected' : ''}`}
                    onClick={() => handleSelectLanguage(opt.code)}
                  >
                    <span>{opt.label}</span>
                    <small>{opt.code.toUpperCase()}</small>
                  </button>
                ))}
              </div>
            )}
          </div>

          {isAuthenticated ? (
            <>
              <NotificationBell />
              <div className="navbar__profile-wrapper" ref={profileWrapperRef}>
              <button
                type="button"
                className="navbar__profile-btn"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-label="Account menu"
              >
                <span className="navbar__profile-avatar">
                  <User size={15} />
                </span>
                <span className="navbar__profile-meta">
                  <strong>{displayName}</strong>
                  <small>{activeRole === 'provider' ? 'Provider Mode' : 'Learner Mode'}</small>
                </span>
                <ChevronDown size={14} />
              </button>

              {profileMenuOpen && (
                <div className="navbar__profile-menu" role="menu">
                  <Link
                    to="/dashboard"
                    className="navbar__profile-item"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <LayoutDashboard size={15} />
                    <span>Dashboard</span>
                  </Link>

                  {isDualRole && (
                    <button
                      type="button"
                      className="navbar__profile-item"
                      onClick={handleQuickSwitchRole}
                    >
                      <ArrowLeftRight size={15} />
                      <span>
                        Switch to {activeRole === 'provider' ? 'Learner' : 'Provider'} Mode
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="navbar__profile-item navbar__profile-item--danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={15} />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--secondary navbar__login-btn">
                {t.nav.login}
              </Link>

              <Link to="/register" className="btn btn--primary">
                {t.nav.getStarted}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar__menu-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="navbar__mobile-drawer">
          <nav className="navbar__mobile-links" aria-label="Mobile Navigation">
            {navLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="navbar__mobile-link"
                onClick={(e) => handleSectionNavigate(e, item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="navbar__mobile-lang">
            <span>{t.nav.languageLabel}:</span>
            <div className="navbar__mobile-lang-btns">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  className={`navbar__lang-btn ${language === opt.code ? 'is-selected' : ''}`}
                  onClick={() => handleSelectLanguage(opt.code)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="navbar__mobile-actions">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="btn btn--primary"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard ({activeRole === 'provider' ? 'Provider' : 'Learner'})
                </Link>
                <Link
                  to="/notifications"
                  className="btn btn--secondary"
                  onClick={() => setMobileOpen(false)}
                >
                  Notifications
                </Link>
                {isDualRole && (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={handleQuickSwitchRole}
                  >
                    Switch to {activeRole === 'provider' ? 'Learner' : 'Provider'} Mode
                  </button>
                )}
                <button type="button" className="btn btn--secondary" onClick={handleLogout}>
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn--secondary"
                  onClick={() => setMobileOpen(false)}
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  className="btn btn--primary"
                  onClick={() => setMobileOpen(false)}
                >
                  {t.nav.getStarted}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, PlayCircle, Tag, X } from 'lucide-react';
import './HomepageModals.css';

function useEscapeToClose(isOpen, onClose) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);
}

export function DemoModal({ onClose }) {
  const [activeTab, setActiveTab] = useState('discover');
  useEscapeToClose(true, onClose);

  const tabContent = {
    discover: {
      title: '1. Discover Skilled Neighbours Nearby',
      desc: 'Search by practical skill or category to find retired teachers, college students, homemakers, and local artisans right in your neighbourhood.',
      highlights: [
        '9 practical skill categories from tutoring to tailoring',
        'Clear session types: Free, Affordable, or Skill Exchange',
        'Built for hyperlocal community connections',
      ],
    },
    exchange: {
      title: '2. Exchange Skills Without Paying Money',
      desc: 'Trade what you know for what you want to learn. For example, teach basic computer skills to a neighbour and receive tailoring lessons in return.',
      highlights: [
        'Supports students, homemakers, and skilled workers',
        'Flexible schedules around work, school, and family',
        'Preserves traditional and practical local skills',
      ],
    },
    roadmap: {
      title: '3. What Launches in Upcoming Phases',
      desc: 'Phase 1 establishes the SkillBridge homepage and local discovery experience. Upcoming phases will add:',
      highlights: [
        'User registration, login, and verified profiles (Phase 2)',
        'Real-time Firebase provider directory & messaging',
        'Session scheduling and community progress tracking',
      ],
    },
  };

  const current = tabContent[activeTab];

  return (
    <div
      className="sb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Platform Demo"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sb-modal sb-modal--wide">
        <button type="button" className="sb-modal__close" onClick={onClose} aria-label="Close demo">
          <X size={20} />
        </button>

        <div className="sb-demo__badge">
          <PlayCircle size={16} />
          <span>How SkillBridge Works</span>
        </div>

        <h3 className="sb-modal__title">Hyperlocal Skill Sharing Walkthrough</h3>

        <div className="sb-modal__tabs">
          <button
            type="button"
            className={activeTab === 'discover' ? 'is-active' : ''}
            onClick={() => setActiveTab('discover')}
          >
            1. Discover
          </button>
          <button
            type="button"
            className={activeTab === 'exchange' ? 'is-active' : ''}
            onClick={() => setActiveTab('exchange')}
          >
            2. Skill Exchange
          </button>
          <button
            type="button"
            className={activeTab === 'roadmap' ? 'is-active' : ''}
            onClick={() => setActiveTab('roadmap')}
          >
            3. Next Phases
          </button>
        </div>

        <div className="sb-demo__panel">
          <h4>{current.title}</h4>
          <p>{current.desc}</p>
          <ul>
            {current.highlights.map((point) => (
              <li key={point}>
                <CheckCircle2 size={16} />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="sb-demo__actions">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Close
          </button>
          <Link to="/register" className="btn btn--primary" onClick={onClose}>
            Get Started Free
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ProviderModal({ provider, onClose }) {
  const [goal, setGoal] = useState('');
  const [sent, setSent] = useState(false);
  useEscapeToClose(Boolean(provider), onClose);

  if (!provider) return null;

  const handleRequest = (event) => {
    event.preventDefault();
    if (!goal.trim()) return;
    setSent(true);
  };

  return (
    <div
      className="sb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={provider.name}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sb-modal">
        <button type="button" className="sb-modal__close" onClick={onClose} aria-label="Close profile">
          <X size={20} />
        </button>

        <div className="sb-provider-head">
          <span className="sb-provider-head__avatar">{provider.initials}</span>
          <div>
            <h3>{provider.name}</h3>
            <p>{provider.role}</p>
            <small>
              <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
              {provider.location} • <Tag size={12} style={{ display: 'inline', margin: '0 4px' }} />
              {provider.sessionType}
            </small>
          </div>
        </div>

        <p className="sb-provider-bio">{provider.bio}</p>

        <div className="sb-provider-swap">
          <span>Skill Offered:</span>
          <strong>{provider.skillOffered}</strong>
        </div>

        <div className="sb-provider-swap">
          <span>Open to Skill Exchange for:</span>
          <strong>{provider.wantsToLearn}</strong>
        </div>

        {sent ? (
          <div className="sb-modal__success">
            <CheckCircle2 size={38} />
            <h4>Preview Request Recorded</h4>
            <p>
              This is a sample demonstration profile. Live session requests and messaging will be
              connected in a later development phase.
            </p>
            <button type="button" className="btn btn--primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="sb-modal__form" onSubmit={handleRequest}>
            <label>
              What would you like to learn? (Sample Preview)
              <textarea
                rows={3}
                required
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder={`Hi ${provider.name.split(' ')[0]}, I'd love to learn ${provider.skillOffered}...`}
              />
            </label>
            <button type="submit" className="btn btn--primary sb-modal__submit">
              Request Learning Session (Demo)
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function SwapModal({ exchange, onClose }) {
  const [yourSkill, setYourSkill] = useState('');
  const [sent, setSent] = useState(false);
  useEscapeToClose(Boolean(exchange), onClose);

  if (!exchange) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!yourSkill.trim()) return;
    setSent(true);
  };

  return (
    <div
      className="sb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Propose Skill Swap"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sb-modal">
        <button type="button" className="sb-modal__close" onClick={onClose} aria-label="Close swap modal">
          <X size={20} />
        </button>

        {sent ? (
          <div className="sb-modal__success">
            <CheckCircle2 size={42} />
            <h3>Sample Swap Preview Recorded</h3>
            <p>
              In the live platform (upcoming phase), your offer to teach <strong>{yourSkill}</strong>{' '}
              in exchange for <strong>{exchange.offering}</strong> will be sent directly.
            </p>
            <button type="button" className="btn btn--primary" onClick={onClose}>
              Back to Homepage
            </button>
          </div>
        ) : (
          <>
            <h3 className="sb-modal__title">Propose a Skill Swap</h3>
            <p className="sb-modal__subtitle">
              Sample listing: Offering <strong>{exchange.offering}</strong> in exchange for{' '}
              <strong>{exchange.seeking}</strong> ({exchange.duration}).
            </p>

            <form className="sb-modal__form" onSubmit={handleSubmit}>
              <label>
                Skill You Can Teach in Return
                <input
                  type="text"
                  required
                  value={yourSkill}
                  onChange={(e) => setYourSkill(e.target.value)}
                  placeholder={`e.g. ${exchange.seeking}`}
                />
              </label>
              <label>
                Preferred Local Schedule
                <input type="text" defaultValue={exchange.availability} required />
              </label>
              <button type="submit" className="btn btn--primary sb-modal__submit">
                Submit Swap Proposal (Demo)
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

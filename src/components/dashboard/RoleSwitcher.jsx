import { BookOpen, GraduationCap, PlusCircle } from 'lucide-react';
import './RoleSwitcher.css';

export default function RoleSwitcher({
  roles = [],
  activeRole,
  onSwitchRole,
  onAddRole,
  busy = false,
}) {
  const hasLearner = roles.includes('learner');
  const hasProvider = roles.includes('provider');
  const isDualRole = hasLearner && hasProvider;

  return (
    <div className="role-switcher">
      <div className="role-switcher__info">
        <span className="role-switcher__label">Working Mode</span>
        <strong>
          {activeRole === 'provider' ? 'Provider Mode (Teaching)' : 'Learner Mode (Learning)'}
        </strong>
      </div>

      <div className="role-switcher__controls">
        {isDualRole ? (
          <div className="role-switcher__toggle" role="group" aria-label="Switch working mode">
            <button
              type="button"
              className={`role-switcher__btn ${activeRole === 'learner' ? 'is-active' : ''}`}
              disabled={busy || activeRole === 'learner'}
              onClick={() => onSwitchRole('learner')}
            >
              <BookOpen size={15} />
              <span>Learner Mode</span>
            </button>
            <button
              type="button"
              className={`role-switcher__btn ${activeRole === 'provider' ? 'is-active' : ''}`}
              disabled={busy || activeRole === 'provider'}
              onClick={() => onSwitchRole('provider')}
            >
              <GraduationCap size={15} />
              <span>Provider Mode</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--secondary role-switcher__add-btn"
            disabled={busy}
            onClick={() => onAddRole(hasLearner ? 'provider' : 'learner')}
          >
            <PlusCircle size={16} />
            <span>
              {hasLearner ? 'Also Teach Skills (Add Provider Role)' : 'Also Learn Skills (Add Learner Role)'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}


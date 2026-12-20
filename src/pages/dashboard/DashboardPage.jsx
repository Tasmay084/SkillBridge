import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BadgeCheck,
  Edit3,
  LogOut,
  Mail,
  MapPin,
  Phone,
  UserCheck,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import RoleSwitcher from '../../components/dashboard/RoleSwitcher';
import EditProfileModal from '../../components/dashboard/EditProfileModal';
import LearnerWorkspace from '../../components/dashboard/LearnerWorkspace';
import ProviderWorkspace from '../../components/dashboard/ProviderWorkspace';
import AdminSkillManager from '../../components/dashboard/AdminSkillManager';
import { useAuth } from '../../context/useAuth';
import { addRoleToAccount, switchActiveRole } from '../../services/userService';
import './DashboardPage.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, profile, isAdmin, refreshProfile, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [adminViewOpen, setAdminViewOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const roles = Array.isArray(profile?.roles) && profile.roles.length > 0 ? profile.roles : ['learner'];
  const activeRole = roles.includes(profile?.activeRole) ? profile.activeRole : roles[0];

  const handleSwitchRole = async (nextRole) => {
    if (!user?.uid || busy) return;
    setBusy(true);
    setError('');
    setFeedback('');

    try {
      await switchActiveRole(user.uid, nextRole, roles);
      await refreshProfile();
      setFeedback(`Switched to ${nextRole === 'provider' ? 'Provider Mode' : 'Learner Mode'}.`);
    } catch (err) {
      setError(err.message || 'Could not switch role.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddRole = async (newRole) => {
    if (!user?.uid || busy) return;
    setBusy(true);
    setError('');
    setFeedback('');

    try {
      await addRoleToAccount(user.uid, newRole, profile);
      await refreshProfile();
      setFeedback(
        `Added ${newRole === 'provider' ? 'Provider' : 'Learner'} role to your account. You can now switch between both modes anytime.`
      );
    } catch (err) {
      setError(err.message || 'Could not add role.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <PublicLayout>
      <section className="dashboard">
        <div className="container">
          <div className="dashboard__header">
            <div>
              <span className="section__eyebrow">SkillBridge Dashboard</span>
              <h1>Welcome, {profile?.fullName || user?.displayName || 'Community Member'}</h1>
              <p>
                Manage your local profile, switch between Learner and Provider modes, and coordinate
                skill-sharing sessions.
              </p>
            </div>

            <button type="button" className="btn btn--secondary" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Log Out</span>
            </button>
          </div>

          {error && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {feedback && (
            <div className="auth-alert auth-alert--success">
              <BadgeCheck size={18} />
              <span>{feedback}</span>
            </div>
          )}

          <div className="dashboard__switcher-wrap">
            <RoleSwitcher
              roles={roles}
              activeRole={activeRole}
              onSwitchRole={(nextRole) => {
                setAdminViewOpen(false);
                handleSwitchRole(nextRole);
              }}
              onAddRole={handleAddRole}
              busy={busy}
            />
            {isAdmin && (
              <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className={`btn ${adminViewOpen ? 'btn--primary' : 'btn--secondary'}`}
                  onClick={() => setAdminViewOpen((prev) => !prev)}
                >
                  <span>
                    {adminViewOpen
                      ? 'Back to Workspace'
                      : 'Admin: Master Skill Management & Approvals'}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="dashboard__layout">
            <aside className="dashboard-card dashboard__sidebar">
              <div className="dashboard-card__head-row">
                <div className="dashboard-card__head">
                  <UserCheck size={20} />
                  <h2>Account Profile</h2>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary dashboard-edit-btn"
                  onClick={() => setEditProfileOpen(true)}
                >
                  <Edit3 size={14} />
                  <span>Edit</span>
                </button>
              </div>

              <ul className="dashboard-profile-list">
                <li>
                  <Mail size={16} />
                  <div>
                    <span>Email</span>
                    <strong>{profile?.email || user?.email}</strong>
                  </div>
                </li>
                <li>
                  <Phone size={16} />
                  <div>
                    <span>Phone</span>
                    <strong>{profile?.phoneNumber || 'Not set'}</strong>
                  </div>
                </li>
                <li>
                  <MapPin size={16} />
                  <div>
                    <span>Neighbourhood</span>
                    <strong>{profile?.location || 'Not set'}</strong>
                  </div>
                </li>
                <li>
                  <BadgeCheck size={16} />
                  <div>
                    <span>Verification Status</span>
                    <strong>{user?.emailVerified ? 'Verified Account' : 'Unverified'}</strong>
                  </div>
                </li>
              </ul>

              {profile?.bio && (
                <div className="dashboard-profile-bio">
                  <span>Bio</span>
                  <p>{profile.bio}</p>
                </div>
              )}

              <div className="dashboard-roles-row">
                <span>Registered Roles:</span>
                <div className="dashboard-role-pills">
                  {roles.map((r) => (
                    <span key={r} className="dashboard-role-pill">
                      {r === 'provider' ? 'Skill Provider' : 'Learner'}
                    </span>
                  ))}
                </div>
              </div>
            </aside>

            <div className="dashboard__main">
              {isAdmin && adminViewOpen ? (
                <AdminSkillManager />
              ) : (
                <>
                  {activeRole === 'learner' && roles.includes('learner') && (
                    <LearnerWorkspace user={user} profile={profile} />
                  )}

                  {activeRole === 'provider' && roles.includes('provider') && (
                    <ProviderWorkspace user={user} profile={profile} />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {editProfileOpen && (
        <EditProfileModal
          user={user}
          profile={profile}
          onClose={() => setEditProfileOpen(false)}
          onSaved={async () => {
            await refreshProfile();
            setEditProfileOpen(false);
            setFeedback('Profile updated successfully.');
          }}
        />
      )}
    </PublicLayout>
  );
}

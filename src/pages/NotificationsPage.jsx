import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { useAuth } from '../context/useAuth';
import { isFirebaseConfigured } from '../firebase/config';
import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
  subscribeToNotifications,
} from '../services/notificationService';
import { switchActiveRole } from '../services/userService';
import { formatNotificationTime, getNotificationTypeLabel } from '../utils/notificationFormat';
import './NotificationsPage.css';

export default function NotificationsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [markingAll, setMarkingAll] = useState(false);
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    if (!user?.uid || !isFirebaseConfigured) {
      setNotifications([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setError('');
    const unsub = subscribeToNotifications(
      user.uid,
      (items) => {
        setNotifications(items);
        setLoading(false);
        setError('');
      },
      (err) => {
        setLoading(false);
        setError(err?.message || 'Unable to load notifications.');
      }
    );

    return () => unsub();
  }, [user?.uid]);

  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const visibleItems =
    filter === 'unread' ? notifications.filter((item) => !item.isRead) : notifications;

  const handleMarkSingle = async (item) => {
    if (!item?.id || item.isRead || busyId) return;
    setBusyId(item.id);
    setError('');
    try {
      await markNotificationAsRead(item.id);
    } catch (err) {
      setError(err?.message || 'Could not mark notification as read.');
    } finally {
      setBusyId('');
    }
  };

  const handleMarkAll = async () => {
    if (markingAll || unreadCount === 0) return;
    setMarkingAll(true);
    setError('');
    try {
      await markAllNotificationsAsRead(notifications);
    } catch (err) {
      setError(err?.message || 'Could not mark all notifications as read.');
    } finally {
      setMarkingAll(false);
    }
  };

  const handleOpenNotification = async (item) => {
    if (item?.id && !item.isRead) {
      markNotificationAsRead(item.id).catch(() => {});
    }

    const roles = Array.isArray(profile?.roles) ? profile.roles : [];
    if (
      item?.targetRole &&
      roles.includes(item.targetRole) &&
      profile?.activeRole !== item.targetRole
    ) {
      try {
        await switchActiveRole(user.uid, item.targetRole, roles);
        await refreshProfile();
      } catch {
        // Navigate regardless; user can switch manually in dashboard
      }
    }

    navigate(item?.targetPath || '/dashboard');
  };

  return (
    <PublicLayout>
      <section className="notifications-page">
        <div className="container">
          <div className="notifications-page__header">
            <div>
              <Link to="/dashboard" className="notifications-page__back">
                <ArrowLeft size={16} />
                <span>Back to Dashboard</span>
              </Link>
              <h1>Notifications</h1>
              <p>Stay up to date with session requests, schedule changes, messages, and reviews.</p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleMarkAll}
                disabled={markingAll}
              >
                <CheckCheck size={16} />
                <span>{markingAll ? 'Updating...' : `Mark All as Read (${unreadCount})`}</span>
              </button>
            )}
          </div>

          <div className="notifications-page__tabs" role="tablist" aria-label="Notification filter">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className={`notifications-page__tab ${filter === 'all' ? 'is-active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'unread'}
              className={`notifications-page__tab ${filter === 'unread' ? 'is-active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {error && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="notifications-page__state">
              <Loader2 size={24} className="notif-bell__spin" />
              <p>Loading your notifications...</p>
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="notifications-page__state">
              <Bell size={28} />
              <h3>{filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}</h3>
              <p>
                {filter === 'unread'
                  ? 'You have read all your recent SkillBridge updates.'
                  : 'Activity about your sessions, messages, and reviews will appear here.'}
              </p>
            </div>
          ) : (
            <div className="notifications-page__list">
              {visibleItems.map((item) => (
                <article
                  key={item.id}
                  className={`notifications-page__card ${item.isRead ? 'is-read' : 'is-unread'}`}
                >
                  <div className="notifications-page__card-body">
                    <div className="notifications-page__card-meta">
                      <span className="notif-bell__type">{getNotificationTypeLabel(item.type)}</span>
                      <span className="notifications-page__status">
                        {item.isRead ? 'Read' : 'Unread'}
                      </span>
                      <span className="notifications-page__time">
                        {formatNotificationTime(item.createdAt)}
                      </span>
                    </div>
                    <h2>{item.title}</h2>
                    <p>{item.message}</p>
                  </div>

                  <div className="notifications-page__card-actions">
                    {!item.isRead && (
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => handleMarkSingle(item)}
                        disabled={busyId === item.id}
                      >
                        <Check size={15} />
                        <span>{busyId === item.id ? 'Saving...' : 'Mark as Read'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => handleOpenNotification(item)}
                    >
                      <span>Open</span>
                      <ExternalLink size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}


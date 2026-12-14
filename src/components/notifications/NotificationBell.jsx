import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, ExternalLink, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { isFirebaseConfigured } from '../../firebase/config';
import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
  subscribeToNotifications,
} from '../../services/notificationService';
import { switchActiveRole } from '../../services/userService';
import { formatNotificationTime, getNotificationTypeLabel } from '../../utils/notificationFormat';
import './NotificationBell.css';

export default function NotificationBell() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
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

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  if (!user?.uid) return null;

  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const recentNotifications = notifications.slice(0, 6);

  const handleMarkSingle = async (event, item) => {
    event.stopPropagation();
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
    setOpen(false);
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
    <div className="notif-bell" ref={wrapperRef}>
      <button
        type="button"
        className={`notif-bell__btn ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="notif-bell__badge" aria-hidden="true">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notif-bell__dropdown" role="dialog" aria-label="Notifications">
          <div className="notif-bell__header">
            <div>
              <strong>Notifications</strong>
              <span>{unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}</span>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                className="notif-bell__mark-all"
                onClick={handleMarkAll}
                disabled={markingAll}
              >
                <CheckCheck size={14} />
                <span>{markingAll ? 'Updating...' : 'Mark all read'}</span>
              </button>
            )}
          </div>

          {error && <div className="notif-bell__error">{error}</div>}

          <div className="notif-bell__list">
            {loading ? (
              <div className="notif-bell__empty">
                <Loader2 size={18} className="notif-bell__spin" />
                <span>Loading notifications...</span>
              </div>
            ) : recentNotifications.length === 0 ? (
              <div className="notif-bell__empty">
                <Bell size={20} />
                <span>No notifications yet.</span>
              </div>
            ) : (
              recentNotifications.map((item) => (
                <div
                  key={item.id}
                  className={`notif-bell__item ${item.isRead ? 'is-read' : 'is-unread'}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleOpenNotification(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenNotification(item);
                    }
                  }}
                >
                  <div className="notif-bell__item-top">
                    <span className="notif-bell__type">{getNotificationTypeLabel(item.type)}</span>
                    <span className="notif-bell__time">{formatNotificationTime(item.createdAt)}</span>
                  </div>
                  <strong className="notif-bell__item-title">{item.title}</strong>
                  <p className="notif-bell__item-msg">{item.message}</p>
                  <div className="notif-bell__item-actions">
                    {!item.isRead && (
                      <button
                        type="button"
                        className="notif-bell__read-btn"
                        onClick={(e) => handleMarkSingle(e, item)}
                        disabled={busyId === item.id}
                      >
                        <Check size={13} />
                        <span>{busyId === item.id ? 'Saving...' : 'Mark read'}</span>
                      </button>
                    )}
                    <span className="notif-bell__open-hint">
                      Open <ExternalLink size={12} />
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="notif-bell__footer">
            <Link to="/notifications" className="notif-bell__view-all" onClick={() => setOpen(false)}>
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}


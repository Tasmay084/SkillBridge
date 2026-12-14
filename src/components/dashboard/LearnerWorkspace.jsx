import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Star,
  XCircle,
} from 'lucide-react';
import { subscribeToLearnerRequests } from '../../services/requestService';
import { getLearnerReviewedRequestIds } from '../../services/reviewService';
import { getPublicProfilesMap } from '../../services/userService';
import SkillDiscoverySection from '../skills/SkillDiscoverySection';
import CancelSessionModal from './CancelSessionModal';
import ConversationPanel from './ConversationPanel';
import RescheduleModal from './RescheduleModal';
import ReviewModal from './ReviewModal';
import './Workspace.css';

export default function LearnerWorkspace({ user, profile }) {
  const [activeTab, setActiveTab] = useState('browse');
  const [requests, setRequests] = useState([]);
  const [providerProfiles, setProviderProfiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewedIds, setReviewedIds] = useState(() => new Set());
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  useEffect(() => {
    if (!user?.uid) return undefined;
    setLoading(true);

    const unsubscribe = subscribeToLearnerRequests(
      user.uid,
      (items) => {
        setRequests(items);
        if (items.length > 0) {
          setSelectedRequestId((prev) => prev || items[0].id);
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Unable to load your learning requests.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  useEffect(() => {
    if (requests.length === 0) return undefined;
    let active = true;
    getPublicProfilesMap(requests.map((r) => r.providerUid)).then((map) => {
      if (active) setProviderProfiles(map);
    });
    return () => {
      active = false;
    };
  }, [requests]);

  useEffect(() => {
    if (!user?.uid) return undefined;
    let active = true;
    getLearnerReviewedRequestIds(user.uid)
      .then((ids) => {
        if (active) setReviewedIds(ids);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.uid, requests.length]);

  const getProviderName = (reqItem) =>
    providerProfiles[reqItem?.providerUid]?.fullName?.trim() ||
    reqItem?.providerName ||
    'Skill Provider';

  const canModifySession = (status) => status === 'Pending' || status === 'Accepted';

  const upcomingSessions = requests.filter((r) => r.status === 'Accepted');
  const selectedConversation = requests.find((r) => r.id === selectedRequestId) || requests[0];

  return (
    <div className="workspace">
      <div className="workspace__tabs" role="tablist" aria-label="Learner Workspace">
        <button
          type="button"
          className={activeTab === 'browse' ? 'is-active' : ''}
          onClick={() => setActiveTab('browse')}
        >
          Browse Skills
        </button>
        <button
          type="button"
          className={activeTab === 'requests' ? 'is-active' : ''}
          onClick={() => setActiveTab('requests')}
        >
          My Learning Requests ({requests.length})
        </button>
        <button
          type="button"
          className={activeTab === 'upcoming' ? 'is-active' : ''}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming Sessions ({upcomingSessions.length})
        </button>
        <button
          type="button"
          className={activeTab === 'messages' ? 'is-active' : ''}
          onClick={() => setActiveTab('messages')}
        >
          My Conversations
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
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      {activeTab === 'browse' && (
        <SkillDiscoverySection
          compact
          onRequestSubmitted={() => {
            setFeedback('Learning request submitted! You can track its status below.');
            setActiveTab('requests');
          }}
        />
      )}

      {activeTab === 'requests' && (
        <div className="workspace__panel">
          {loading ? (
            <div className="workspace__empty">
              <Loader2 size={24} className="spin" />
              <p>Loading your requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="workspace__empty">
              <p>You haven&apos;t submitted any learning requests yet.</p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setActiveTab('browse')}
              >
                Browse Published Skills
              </button>
            </div>
          ) : (
            <div className="workspace__list">
              {requests.map((reqItem) => (
                <article key={reqItem.id} className="ws-request-row">
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div className="ws-request-row__top">
                      <strong>{reqItem.listingTitle}</strong>
                      <span className={`status-pill status-pill--${reqItem.status.toLowerCase()}`}>
                        {reqItem.status}
                      </span>
                    </div>
                    <p className="ws-card__meta">
                      Provider: <strong>{getProviderName(reqItem)}</strong> • {reqItem.requestedDate}{' '}
                      at {reqItem.requestedTime}
                    </p>
                    <p className="ws-card__desc">“{reqItem.message}”</p>
                    {reqItem.rescheduleRequest?.status === 'Pending' && (
                      <p className="ws-card__meta" style={{ color: 'var(--color-forest-900)', fontWeight: 600 }}>
                        Reschedule requested for {reqItem.rescheduleRequest.requestedDate} at{' '}
                        {reqItem.rescheduleRequest.requestedTime} (awaiting provider approval)
                      </p>
                    )}
                    {reqItem.rescheduleRequest?.status === 'Rejected' && (
                      <p className="ws-card__meta">
                        Last reschedule request ({reqItem.rescheduleRequest.requestedDate} at{' '}
                        {reqItem.rescheduleRequest.requestedTime}) was declined; original time kept.
                      </p>
                    )}
                  </div>

                  <div className="ws-request-row__actions">
                    {canModifySession(reqItem.status) && (
                      <>
                        <button
                          type="button"
                          className="btn btn--secondary"
                          onClick={() => {
                            setError('');
                            setFeedback('');
                            setRescheduleTarget(reqItem);
                          }}
                        >
                          <CalendarClock size={15} />
                          <span>Reschedule</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary"
                          onClick={() => {
                            setError('');
                            setFeedback('');
                            setCancelTarget(reqItem);
                          }}
                        >
                          <XCircle size={15} />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}
                    {reqItem.status === 'Completed' && !reviewedIds.has(reqItem.id) && (
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => {
                          setError('');
                          setFeedback('');
                          setReviewTarget(reqItem);
                        }}
                      >
                        <Star size={15} />
                        <span>Leave Review</span>
                      </button>
                    )}
                    {reqItem.status === 'Completed' && reviewedIds.has(reqItem.id) && (
                      <span className="status-pill status-pill--accepted">Reviewed</span>
                    )}
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => {
                        setSelectedRequestId(reqItem.id);
                        setActiveTab('messages');
                      }}
                    >
                      <MessageSquare size={15} />
                      <span>Message</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'upcoming' && (
        <div className="workspace__panel">
          {upcomingSessions.length === 0 ? (
            <div className="workspace__empty">
              <Calendar size={26} />
              <p>No upcoming accepted sessions yet.</p>
            </div>
          ) : (
            <div className="workspace__list">
              {upcomingSessions.map((session) => (
                <article key={session.id} className="ws-request-row">
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <strong>{session.listingTitle}</strong>
                    <p className="ws-card__meta">
                      Provider: {getProviderName(session)} • {session.requestedDate} at{' '}
                      {session.requestedTime}
                    </p>
                    {session.rescheduleRequest?.status === 'Pending' && (
                      <p className="ws-card__meta" style={{ color: 'var(--color-forest-900)', fontWeight: 600 }}>
                        Reschedule requested for {session.rescheduleRequest.requestedDate} at{' '}
                        {session.rescheduleRequest.requestedTime} (awaiting provider approval)
                      </p>
                    )}
                  </div>
                  <div className="ws-request-row__actions">
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => setRescheduleTarget(session)}
                    >
                      <CalendarClock size={15} />
                      <span>Reschedule</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => setCancelTarget(session)}
                    >
                      <XCircle size={15} />
                      <span>Cancel</span>
                    </button>
                    {reqItem.status === 'Completed' && !reviewedIds.has(reqItem.id) && (
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => {
                          setError('');
                          setFeedback('');
                          setReviewTarget(reqItem);
                        }}
                      >
                        <Star size={15} />
                        <span>Leave Review</span>
                      </button>
                    )}
                    {reqItem.status === 'Completed' && reviewedIds.has(reqItem.id) && (
                      <span className="status-pill status-pill--accepted">Reviewed</span>
                    )}
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => {
                        setSelectedRequestId(session.id);
                        setActiveTab('messages');
                      }}
                    >
                      <MessageSquare size={15} />
                      <span>Message</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'messages' && (
        <div className="ws-chat-layout">
          <div className="ws-chat-sidebar">
            {requests.length === 0 ? (
              <p className="ws-card__meta">No conversations yet.</p>
            ) : (
              requests.map((reqItem) => (
                <button
                  key={reqItem.id}
                  type="button"
                  className={`ws-chat-thread ${
                    selectedConversation?.id === reqItem.id ? 'is-active' : ''
                  }`}
                  onClick={() => setSelectedRequestId(reqItem.id)}
                >
                  <strong>{getProviderName(reqItem)}</strong>
                  <span>{reqItem.listingTitle}</span>
                  <small>
                    {reqItem.requestedDate} • {reqItem.status}
                  </small>
                </button>
              ))
            )}
          </div>
          <ConversationPanel
            requestItem={selectedConversation}
            currentUserId={user.uid}
            currentUserName={profile?.fullName || user.displayName || 'Learner'}
            counterpartName={selectedConversation ? getProviderName(selectedConversation) : ''}
          />
        </div>
      )}

      {cancelTarget && (
        <CancelSessionModal
          requestItem={cancelTarget}
          counterpartLabel="Provider"
          counterpartName={getProviderName(cancelTarget)}
          onClose={() => setCancelTarget(null)}
          onCancelled={(cancelledItem) => {
            setCancelTarget(null);
            setFeedback(
              cancelledItem.status === 'Accepted'
                ? `Session "${cancelledItem.listingTitle}" cancelled and the booked time slot has been released.`
                : `Request for "${cancelledItem.listingTitle}" cancelled.`
            );
          }}
        />
      )}

      {rescheduleTarget && (
        <RescheduleModal
          requestItem={{
            ...rescheduleTarget,
            providerName: getProviderName(rescheduleTarget),
          }}
          currentUserId={user.uid}
          currentUserName={profile?.fullName || user.displayName || 'Learner'}
          onClose={() => setRescheduleTarget(null)}
          onRescheduled={(newDate, newTime) => {
            setRescheduleTarget(null);
            setFeedback(
              `Reschedule requested for ${newDate} at ${newTime}. Your current session remains intact until the provider approves.`
            );
          }}
        />
      )}

      {reviewTarget && (
        <ReviewModal
          requestItem={reviewTarget}
          learnerUid={user.uid}
          learnerName={profile?.fullName || user.displayName || 'Learner'}
          providerName={getProviderName(reviewTarget)}
          onClose={() => setReviewTarget(null)}
          onSubmitted={(requestId, submittedRating) => {
            setReviewedIds((prev) => new Set([...prev, requestId]));
            setReviewTarget(null);
            setFeedback(`Thank you! Your ${submittedRating}-star review has been published.`);
          }}
        />
      )}
    </div>
  );
}

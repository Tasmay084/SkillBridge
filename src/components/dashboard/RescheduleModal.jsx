import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  getDayCodeFromDate,
  getDayLabel,
  getProviderAvailability,
  getProviderBookedSlots,
  getTodayDateString,
  getUpcomingAvailableDates,
} from '../../services/availabilityService';
import { sendRequestMessage } from '../../services/messageService';
import { buildSlotKey, requestSessionReschedule } from '../../services/requestService';

function createRescheduleMessageId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `reschedule_${crypto.randomUUID()}`;
  }
  return `reschedule_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function RescheduleModal({
  requestItem,
  currentUserId,
  currentUserName,
  onClose,
  onRescheduled,
}) {
  const [availability, setAvailability] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingAvail, setLoadingAvail] = useState(true);

  const [newDate, setNewDate] = useState(requestItem?.requestedDate || getTodayDateString());
  const [newTime, setNewTime] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Tracks committed reschedule state separately from message sending and UI refresh
  const [postCommitState, setPostCommitState] = useState(null);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose, submitting]);

  useEffect(() => {
    if (!requestItem?.providerUid) return undefined;
    let active = true;

    async function loadSchedule() {
      setLoadingAvail(true);
      try {
        const [avail, booked] = await Promise.all([
          getProviderAvailability(requestItem.providerUid),
          getProviderBookedSlots(requestItem.providerUid),
        ]);
        if (!active) return;
        setAvailability(avail);
        setBookedSlots(booked);

        const upcoming = getUpcomingAvailableDates(avail.slots || [], 6);
        const currentCode = getDayCodeFromDate(requestItem?.requestedDate || getTodayDateString());
        const currentHasSlots = (avail.slots || []).some((s) => s.day === currentCode);
        if (!currentHasSlots && upcoming.length > 0) {
          setNewDate(upcoming[0].date);
          setNewTime('');
        }
      } catch {
        if (active) setAvailability({ sessionDurationMinutes: 60, slots: [] });
      } finally {
        if (active) setLoadingAvail(false);
      }
    }

    loadSchedule();
    return () => {
      active = false;
    };
  }, [requestItem?.providerUid]);

  const bookedKeySet = useMemo(
    () => new Set(bookedSlots.map((b) => b.slotKey)),
    [bookedSlots]
  );

  const upcomingDates = useMemo(
    () => getUpcomingAvailableDates(availability?.slots || [], 6),
    [availability]
  );

  const selectedDayCode = getDayCodeFromDate(newDate);
  const selectedDayLabel = getDayLabel(selectedDayCode);

  const availableTimesForDate = useMemo(() => {
    const allSlots = availability?.slots || [];
    return allSlots.filter((s) => s.day === selectedDayCode).map((s) => s.time);
  }, [availability, selectedDayCode]);

  const uniqueAvailableDays = useMemo(() => {
    const set = new Set((availability?.slots || []).map((s) => getDayLabel(s.day)));
    return Array.from(set);
  }, [availability]);

  if (!requestItem) return null;

  const runOnRescheduled = async (dateVal, timeVal, summary, messageSent, messageError = '') => {
    try {
      await onRescheduled(dateVal, timeVal);
    } catch (refreshErr) {
      setPostCommitState({
        newDate: dateVal,
        newTime: timeVal,
        summary,
        messageSent,
        messageError,
        refreshError: refreshErr?.message || 'Workspace refresh failed. Please reload if needed.',
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError('');

    if (!newDate) {
      setError('Please select a new date.');
      return;
    }
    if (!newTime) {
      setError('Please select an available time slot.');
      return;
    }

    setSubmitting(true);
    try {
      await requestSessionReschedule(requestItem, newDate, newTime);
    } catch (err) {
      if (import.meta.env.DEV) {
        console.error('Reschedule error:', err?.code, err?.message);
      }
      setError(err.message || 'Unable to reschedule this session.');
      setSubmitting(false);
      return;
    }

    const summary = note.trim()
      ? `Reschedule requested for ${newDate} at ${newTime}: ${note.trim()}`
      : `Reschedule requested for ${newDate} at ${newTime}.`;
    const messageId = createRescheduleMessageId();

    let messageSent = false;
    let messageError = '';

    try {
      await sendRequestMessage(requestItem.id, {
        senderUid: currentUserId,
        senderName: currentUserName,
        text: summary,
        messageId,
      });
      messageSent = true;
    } catch (msgErr) {
      messageError = msgErr?.message || 'Could not send the chat summary message.';
    }

    if (!messageSent) {
      setPostCommitState({
        newDate,
        newTime,
        summary,
        messageId,
        messageSent: false,
        messageError,
        refreshError: '',
      });
      setSubmitting(false);
      return;
    }

    await runOnRescheduled(newDate, newTime, summary, true, '');
    setSubmitting(false);
  };

  const handleRetryMessage = async () => {
    if (!postCommitState || submitting || postCommitState.messageSent) return;
    setSubmitting(true);

    let sent = false;
    let msgErrText = '';

    try {
      await sendRequestMessage(requestItem.id, {
        senderUid: currentUserId,
        senderName: currentUserName,
        text: postCommitState.summary,
        messageId: postCommitState.messageId,
      });
      sent = true;
    } catch (msgErr) {
      msgErrText = msgErr?.message || 'Still unable to send the chat summary.';
    }

    if (!sent) {
      setPostCommitState((prev) => ({
        ...prev,
        messageSent: false,
        messageError: msgErrText,
      }));
      setSubmitting(false);
      return;
    }

    setPostCommitState((prev) => ({
      ...prev,
      messageSent: true,
      messageError: '',
    }));

    await runOnRescheduled(
      postCommitState.newDate,
      postCommitState.newTime,
      postCommitState.summary,
      true,
      ''
    );
    setSubmitting(false);
  };

  const handleClosePostCommit = async () => {
    if (!postCommitState || submitting) return;
    setSubmitting(true);
    try {
      await onRescheduled(postCommitState.newDate, postCommitState.newTime);
    } catch {
      // Preserve the committed reschedule and close even if workspace refresh fails
    } finally {
      setSubmitting(false);
      onClose();
    }
  };

  return (
    <div
      className="sb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Reschedule Session"
      onClick={(e) => e.target === e.currentTarget && !submitting && onClose()}
    >
      <div className="sb-modal sb-modal--wide">
        <button
          type="button"
          className="sb-modal__close"
          onClick={postCommitState ? handleClosePostCommit : onClose}
          disabled={submitting}
          aria-label="Close reschedule modal"
        >
          <X size={20} />
        </button>

        {postCommitState ? (
          <div className="detail-modal__body">
            <div className="auth-alert auth-alert--success">
              <CheckCircle2 size={18} />
              <span>
                Reschedule requested for <strong>{postCommitState.newDate}</strong> at{' '}
                <strong>{postCommitState.newTime}</strong>. Your current session remains unchanged
                until the provider approves.
              </span>
            </div>

            {!postCommitState.messageSent && postCommitState.messageError && (
              <div className="auth-alert auth-alert--warning" role="alert">
                <AlertTriangle size={18} />
                <div>
                  <strong>Chat summary could not be sent</strong>
                  <p>
                    Your new date and time are saved, but the conversation note failed (
                    {postCommitState.messageError}).
                  </p>
                </div>
              </div>
            )}

            {postCommitState.refreshError && (
              <div className="auth-alert auth-alert--warning" role="alert">
                <AlertTriangle size={18} />
                <div>
                  <strong>Dashboard refresh issue</strong>
                  <p>
                    Your reschedule is saved{postCommitState.messageSent ? ' and your message was sent' : ''},
                    but refreshing the workspace view failed ({postCommitState.refreshError}).
                  </p>
                </div>
              </div>
            )}

            <div className="ws-form__actions">
              <button
                type="button"
                className="btn btn--secondary"
                disabled={submitting}
                onClick={handleClosePostCommit}
              >
                {postCommitState.messageSent ? 'Close' : 'Continue Without Message'}
              </button>

              {!postCommitState.messageSent && (
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={submitting}
                  onClick={handleRetryMessage}
                >
                  <RefreshCw size={15} />
                  <span>{submitting ? 'Retrying...' : 'Retry Sending Message'}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <h3 className="sb-modal__title">Reschedule Session</h3>
            <p className="sb-modal__subtitle">
              <strong>{requestItem.listingTitle}</strong> with {requestItem.providerName}. Current:{' '}
              {requestItem.requestedDate} at {requestItem.requestedTime} ({requestItem.status}).
              {requestItem.status === 'Accepted' &&
                ' Rescheduling will release the current slot and require provider confirmation.'}
            </p>

            {error && (
              <div className="auth-alert auth-alert--error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {loadingAvail ? (
              <div className="workspace__empty">
                <Loader2 size={22} className="spin" />
                <p>Loading provider availability...</p>
              </div>
            ) : (
              <form className="detail-modal__form" onSubmit={handleSubmit}>
                {upcomingDates.length > 0 && (
                  <div className="detail-modal__quick-dates">
                    <span>Next Available Dates:</span>
                    <div className="detail-modal__slot-pills">
                      {upcomingDates.map((d) => (
                        <button
                          key={d.date}
                          type="button"
                          className={`slot-pill ${newDate === d.date ? 'is-selected' : ''}`}
                          onClick={() => {
                            setNewDate(d.date);
                            setNewTime('');
                            setError('');
                          }}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="detail-modal__form-row">
                  <label>
                    <span>
                      <Calendar size={14} /> New Date
                    </span>
                    <input
                      type="date"
                      min={getTodayDateString()}
                      value={newDate}
                      onChange={(e) => {
                        setNewDate(e.target.value);
                        setNewTime('');
                      }}
                      required
                    />
                  </label>

                  <div className="detail-modal__slots-col">
                    <span>
                      <Clock size={14} style={{ display: 'inline', marginRight: 4 }} />
                      Available Times ({selectedDayLabel})
                    </span>
                    {availableTimesForDate.length === 0 ? (
                      <p className="detail-modal__muted">
                        No slots on {selectedDayLabel}. Available days:{' '}
                        {uniqueAvailableDays.join(', ') || 'none set'}.
                      </p>
                    ) : (
                      <div className="detail-modal__slot-pills">
                        {availableTimesForDate.map((time) => {
                          const slotKey = buildSlotKey(requestItem.providerUid, newDate, time);
                          const isBooked = bookedKeySet.has(slotKey);
                          const isCurrent =
                            requestItem.requestedDate === newDate &&
                            requestItem.requestedTime === time;
                          const isSelected = newTime === time;

                          return (
                            <button
                              key={time}
                              type="button"
                              disabled={isBooked || isCurrent}
                              className={`slot-pill ${isSelected ? 'is-selected' : ''} ${
                                isBooked || isCurrent ? 'is-booked' : ''
                              }`}
                              onClick={() => setNewTime(time)}
                            >
                              {time} {isBooked ? '(Booked)' : isCurrent ? '(Current)' : ''}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <label>
                  Optional Note (added to conversation)
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Let the provider know why you need a new time..."
                  />
                </label>

                <div className="ws-form__actions">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={onClose}
                    disabled={submitting}
                  >
                    Keep Current Time
                  </button>
                  <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={submitting || availableTimesForDate.length === 0}
                  >
                    {submitting ? 'Rescheduling...' : 'Confirm New Date & Time'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

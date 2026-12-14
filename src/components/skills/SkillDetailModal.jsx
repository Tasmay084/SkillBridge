import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeftRight,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Star,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import {
  getDayCodeFromDate,
  getDayLabel,
  getProviderAvailability,
  getProviderBookedSlots,
  getTodayDateString,
  getUpcomingAvailableDates,
} from '../../services/availabilityService';
import { buildSlotKey, createSessionRequest } from '../../services/requestService';
import { getProviderReviews } from '../../services/reviewService';
import { getPublicProviderProfile } from '../../services/userService';
import { SKILL_CATEGORIES } from '../../utils/homepageData';
import './SkillDetailModal.css';

const CATEGORY_MAP = Object.fromEntries(SKILL_CATEGORIES.map((c) => [c.id, c.name]));

export default function SkillDetailModal({ listing, onClose, onRequestSubmitted }) {
  const { user, profile, isAuthenticated } = useAuth();

  const [availability, setAvailability] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [providerProfile, setProviderProfile] = useState(null);
  const [reviewSummary, setReviewSummary] = useState({ averageRating: 0, totalReviews: 0, reviews: [] });
  const [loadingAvail, setLoadingAvail] = useState(true);

  const [requestedDate, setRequestedDate] = useState(getTodayDateString());
  const [requestedTime, setRequestedTime] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isOwnListing = user?.uid === listing.providerUid;

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    async function loadSchedule() {
      setLoadingAvail(true);
      let avail = { sessionDurationMinutes: 60, slots: [] };
      try {
        avail = await getProviderAvailability(listing.providerUid);
      } catch {
        avail = { sessionDurationMinutes: 60, slots: [] };
      }

      let booked = [];
      if (isAuthenticated) {
        try {
          booked = await getProviderBookedSlots(listing.providerUid);
        } catch {
          booked = [];
        }
      }

      const [publicProfile, reviewsData] = await Promise.all([
        getPublicProviderProfile(listing.providerUid),
        getProviderReviews(listing.providerUid).catch(() => ({
          averageRating: 0,
          totalReviews: 0,
          reviews: [],
        })),
      ]);

      if (!active) return;
      setAvailability(avail);
      setBookedSlots(booked);
      setProviderProfile(publicProfile);
      setReviewSummary(reviewsData);

      // Default to the nearest upcoming available date if today has no slots
      const upcoming = getUpcomingAvailableDates(avail.slots || [], 6);
      const todayCode = getDayCodeFromDate(getTodayDateString());
      const todayHasSlots = (avail.slots || []).some((s) => s.day === todayCode);
      if (!todayHasSlots && upcoming.length > 0) {
        setRequestedDate(upcoming[0].date);
        setRequestedTime('');
      }

      setLoadingAvail(false);
    }
    loadSchedule();
    return () => {
      active = false;
    };
  }, [listing.providerUid, isAuthenticated]);

  const resolvedProviderName =
    providerProfile?.fullName?.trim() || listing.providerName || 'Community Provider';

  const bookedKeySet = useMemo(
    () => new Set(bookedSlots.map((b) => b.slotKey)),
    [bookedSlots]
  );

  const upcomingDates = useMemo(
    () => getUpcomingAvailableDates(availability?.slots || [], 6),
    [availability]
  );

  const selectedDayCode = getDayCodeFromDate(requestedDate);
  const selectedDayLabel = getDayLabel(selectedDayCode);

  const availableTimesForDate = useMemo(() => {
    const allSlots = availability?.slots || [];
    return allSlots.filter((s) => s.day === selectedDayCode).map((s) => s.time);
  }, [availability, selectedDayCode]);

  const uniqueAvailableDayLabels = useMemo(() => {
    const set = new Set((availability?.slots || []).map((s) => getDayLabel(s.day)));
    return Array.from(set);
  }, [availability]);

  const handleSubmitRequest = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError('');

    if (!requestedDate) {
      setError('Please select a session date.');
      return;
    }
    if (!requestedTime) {
      setError('Please select an available time slot.');
      return;
    }
    if (!message.trim() || message.trim().length < 3) {
      setError('Please enter a short personal message for the provider.');
      return;
    }

    setSubmitting(true);
    try {
      await createSessionRequest({
        learnerUid: user.uid,
        learnerName: profile?.fullName || user.displayName || 'Community Learner',
        listing,
        requestedDate,
        requestedTime,
        sessionDurationMinutes: availability?.sessionDurationMinutes || 60,
        message,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Unable to submit learning request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="sb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={listing.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sb-modal sb-modal--detail">
        <button type="button" className="sb-modal__close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <div className="detail-modal__header">
          <span className="listing-card__category">
            {CATEGORY_MAP[listing.category] || listing.category}
          </span>
          <h2>{listing.title}</h2>
          <div className="detail-modal__provider">
            <User size={15} />
            <strong>{resolvedProviderName}</strong>
            <span>• {listing.experienceLevel}</span>
            <span>•</span>
            <MapPin size={14} />
            <span>
              {listing.teachingMode === 'online'
                ? 'Online'
                : listing.teachingMode === 'both'
                  ? `${listing.location} & Online`
                  : listing.location}
            </span>
            {reviewSummary.totalReviews > 0 && (
              <span className="listing-card__rating">
                <Star size={13} fill="currentColor" />
                {reviewSummary.averageRating} ({reviewSummary.totalReviews}{' '}
                {reviewSummary.totalReviews === 1 ? 'review' : 'reviews'})
              </span>
            )}
          </div>
        </div>

        <div className="detail-modal__body">
          <p className="detail-modal__desc">{listing.description}</p>

          <div className="detail-modal__grid">
            <div className="detail-modal__box">
              <span>What You Will Learn</span>
              <strong>{listing.teachTopics || listing.title}</strong>
            </div>
            <div className="detail-modal__box">
              <span>
                <ArrowLeftRight size={13} /> Open to Learn in Exchange
              </span>
              <strong>{listing.exchangeTopics || 'Open to general skill exchange'}</strong>
            </div>
          </div>

          <div className="detail-modal__availability">
            <div className="detail-modal__avail-title">
              <Clock size={16} />
              <strong>
                Provider Availability ({availability?.sessionDurationMinutes || 60} min sessions)
              </strong>
            </div>
            {loadingAvail ? (
              <p className="detail-modal__muted">
                <Loader2 size={14} className="spin" /> Loading schedule...
              </p>
            ) : uniqueAvailableDayLabels.length === 0 ? (
              <p className="detail-modal__muted">
                This provider has not added weekly availability slots yet.
              </p>
            ) : (
              <p className="detail-modal__muted">
                Available days: <strong>{uniqueAvailableDayLabels.join(', ')}</strong>
              </p>
            )}
          </div>

          <div className="detail-modal__reviews">
            <div className="detail-modal__reviews-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Star size={16} fill="currentColor" />
                <strong>
                  Provider Reviews{' '}
                  {reviewSummary.totalReviews > 0
                    ? `(${reviewSummary.averageRating} ★ • ${reviewSummary.totalReviews})`
                    : '(No reviews yet)'}
                </strong>
              </div>
            </div>
            {reviewSummary.reviews.length > 0 && (
              <div className="detail-modal__reviews-list">
                {reviewSummary.reviews.slice(0, 5).map((rev) => (
                  <div key={rev.id} className="detail-modal__review-item">
                    <div className="detail-modal__review-top">
                      <strong>{rev.learnerName}</strong>
                      <span>
                        {rev.rating} ★
                      </span>
                    </div>
                    {rev.comment && <p>{rev.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {success ? (
            <div className="sb-modal__success">
              <CheckCircle2 size={42} />
              <h3>Learning Request Sent!</h3>
              <p>
                Your {availability?.sessionDurationMinutes || 60}-minute session request for{' '}
                <strong>{requestedDate}</strong> at <strong>{requestedTime}</strong> is now{' '}
                <strong>Pending</strong>. Track its status and message {resolvedProviderName} from
                your Dashboard.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  if (onRequestSubmitted) onRequestSubmitted();
                  else onClose();
                }}
              >
                Done
              </button>
            </div>
          ) : !isAuthenticated ? (
            <div className="detail-modal__cta-box">
              <p>
                Log in or create a free SkillBridge account to request a session and message this
                provider.
              </p>
              <div className="detail-modal__cta-btns">
                <Link to="/login" className="btn btn--primary" onClick={onClose}>
                  Log In to Request Session
                </Link>
                <Link to="/register" className="btn btn--secondary" onClick={onClose}>
                  Create Account
                </Link>
              </div>
            </div>
          ) : isOwnListing ? (
            <div className="detail-modal__cta-box">
              <p>
                This is your own skill listing. Manage availability and incoming requests from
                Provider Mode in your Dashboard.
              </p>
            </div>
          ) : (
            <form className="detail-modal__form" onSubmit={handleSubmitRequest}>
              <h4>Request a Learning Session</h4>

              {error && (
                <div className="auth-alert auth-alert--error" role="alert">
                  <AlertCircle size={17} />
                  <span>{error}</span>
                </div>
              )}

              {upcomingDates.length > 0 && (
                <div className="detail-modal__quick-dates">
                  <span>Next Available Dates:</span>
                  <div className="detail-modal__slot-pills">
                    {upcomingDates.map((d) => (
                      <button
                        key={d.date}
                        type="button"
                        className={`slot-pill ${requestedDate === d.date ? 'is-selected' : ''}`}
                        onClick={() => {
                          setRequestedDate(d.date);
                          setRequestedTime('');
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
                    <Calendar size={14} /> Choose Date
                  </span>
                  <input
                    type="date"
                    min={getTodayDateString()}
                    value={requestedDate}
                    onChange={(e) => {
                      setRequestedDate(e.target.value);
                      setRequestedTime('');
                      setError('');
                    }}
                    required
                  />
                </label>

                <div className="detail-modal__slots-col">
                  <span>Available Times ({selectedDayLabel})</span>
                  {availableTimesForDate.length === 0 ? (
                    <p className="detail-modal__muted">
                      No slots on {selectedDayLabel}. Pick one of the available days:{' '}
                      {uniqueAvailableDayLabels.join(', ') || 'none set'}.
                    </p>
                  ) : (
                    <div className="detail-modal__slot-pills">
                      {availableTimesForDate.map((time) => {
                        const slotKey = buildSlotKey(listing.providerUid, requestedDate, time);
                        const isBooked = bookedKeySet.has(slotKey);
                        const isSelected = requestedTime === time;

                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={isBooked}
                            className={`slot-pill ${isSelected ? 'is-selected' : ''} ${
                              isBooked ? 'is-booked' : ''
                            }`}
                            onClick={() => {
                              setRequestedTime(time);
                              setError('');
                            }}
                          >
                            {time} {isBooked ? '(Booked)' : ''}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <label>
                Personal Message
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Introduce yourself and share what you'd like to focus on..."
                />
              </label>

              <button
                type="submit"
                className="btn btn--primary auth-submit"
                disabled={submitting || availableTimesForDate.length === 0}
              >
                {submitting ? 'Submitting Request...' : 'Submit Learning Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

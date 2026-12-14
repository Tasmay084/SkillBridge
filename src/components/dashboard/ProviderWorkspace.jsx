import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Loader2,
  MessageSquare,
  Plus,
  Power,
  Trash2,
  X,
} from 'lucide-react';
import {
  DAYS_OF_WEEK,
  getProviderAvailability,
  saveProviderAvailability,
} from '../../services/availabilityService';
import {
  createSkillListing,
  deleteSkillListing,
  getProviderListings,
  toggleSkillListingStatus,
  updateSkillListing,
} from '../../services/listingService';
import {
  acceptSessionRequest,
  approveSessionReschedule,
  rejectSessionRequest,
  rejectSessionReschedule,
  subscribeToProviderRequests,
  updateSessionRequestStatus,
} from '../../services/requestService';
import { SKILL_CATEGORIES, getSkillsByCategory } from '../../utils/skillMasterList';
import CancelSessionModal from './CancelSessionModal';
import ConversationPanel from './ConversationPanel';
import './Workspace.css';

const EMPTY_FORM = {
  title: '',
  category: 'education',
  description: '',
  experienceLevel: 'Beginner-Friendly',
  teachTopics: '',
  exchangeTopics: '',
  teachingMode: 'in-person',
  location: '',
  pricingType: 'free-exchange',
  price: '0',
};

const CATEGORY_MAP = Object.fromEntries(SKILL_CATEGORIES.map((c) => [c.id, c.name]));

export default function ProviderWorkspace({ user, profile }) {
  const [activeTab, setActiveTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [availability, setAvailability] = useState({ sessionDurationMinutes: 60, slots: [] });

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Delete & Cancel Confirmation State
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedMasterSkill, setSelectedMasterSkill] = useState('__custom__');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  // Availability Form State
  const [newDay, setNewDay] = useState('Sat');
  const [newTime, setNewTime] = useState('10:00');

  // Messaging State
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  const loadAll = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const [myListings, myAvail] = await Promise.all([
        getProviderListings(user.uid),
        getProviderAvailability(user.uid),
      ]);
      setListings(myListings);
      setAvailability(myAvail);
    } catch (err) {
      setError(err.message || 'Failed to load provider workspace.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsubscribe = subscribeToProviderRequests(
      user.uid,
      (myRequests) => {
        setRequests(myRequests);
        if (myRequests.length > 0) {
          setSelectedRequestId((prev) => prev || myRequests[0].id);
        }
      },
      (err) => {
        setError(err.message || 'Failed to subscribe to incoming requests.');
      }
    );
    return () => unsubscribe();
  }, [user?.uid]);

  const handleListingSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setFeedback('');

    if (form.title.trim().length < 3) {
      setError('Skill title must be at least 3 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Please provide a detailed description (at least 10 characters).');
      return;
    }
    if (form.teachingMode !== 'online' && !form.location.trim()) {
      setError('Please enter a neighbourhood or location for in-person sessions.');
      return;
    }

    setBusyId('listing-form');
    try {
      if (editingId) {
        await updateSkillListing(editingId, form);
        setFeedback('Skill listing updated successfully.');
      } else {
        await createSkillListing(user.uid, profile, form);
        setFeedback('New skill listing published!');
      }
      setForm({ ...EMPTY_FORM, location: profile?.location || '' });
      setSelectedMasterSkill('__custom__');
      setEditingId(null);
      setActiveTab('listings');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not save skill listing.');
    } finally {
      setBusyId('');
    }
  };

  const startEditListing = (item) => {
    const categoryId = item.category || 'education';
    const matchingSkill = getSkillsByCategory(categoryId).find(
      (s) => s.name.toLowerCase() === (item.title || '').trim().toLowerCase()
    );
    setEditingId(item.id);
    setSelectedMasterSkill(matchingSkill ? matchingSkill.name : '__custom__');
    setForm({
      title: item.title || '',
      category: categoryId,
      description: item.description || '',
      experienceLevel: item.experienceLevel || 'Beginner-Friendly',
      teachTopics: item.teachTopics || '',
      exchangeTopics: item.exchangeTopics || '',
      teachingMode: item.teachingMode || 'in-person',
      location: item.location === 'Online' ? '' : item.location || '',
      pricingType: item.pricingType || 'free-exchange',
      price: String(item.price || 0),
    });
    setActiveTab('create');
  };

  const handleToggleListing = async (item) => {
    setBusyId(item.id);
    setError('');
    try {
      await toggleSkillListingStatus(item.id, !item.isActive);
      setFeedback(`Listing "${item.title}" ${!item.isActive ? 'activated' : 'deactivated'}.`);
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not update listing status.');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteListing = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await deleteSkillListing(id);
      setConfirmDeleteId(null);
      setFeedback('Skill listing deleted.');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not delete listing.');
    } finally {
      setBusyId('');
    }
  };

  const handleAddSlot = () => {
    const id = `${newDay}_${newTime}`;
    const exists = (availability.slots || []).some((s) => s.id === id);
    if (exists) {
      setError(`${newDay} at ${newTime} is already in your availability.`);
      return;
    }
    setError('');
    setAvailability((prev) => ({
      ...prev,
      slots: [...(prev.slots || []), { id, day: newDay, time: newTime }],
    }));
  };

  const handleRemoveSlot = (slotId) => {
    setAvailability((prev) => ({
      ...prev,
      slots: (prev.slots || []).filter((s) => s.id !== slotId),
    }));
  };

  const handleSaveAvailability = async () => {
    setBusyId('availability');
    setError('');
    setFeedback('');
    try {
      await saveProviderAvailability(user.uid, availability);
      setFeedback('Availability schedule saved to Firestore.');
    } catch (err) {
      setError(err.message || 'Could not save availability.');
    } finally {
      setBusyId('');
    }
  };

  const handleAcceptRequest = async (reqItem) => {
    setBusyId(reqItem.id);
    setError('');
    setFeedback('');
    try {
      await acceptSessionRequest(reqItem);
      setFeedback(`Accepted session with ${reqItem.learnerName} on ${reqItem.requestedDate}.`);
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not accept request.');
    } finally {
      setBusyId('');
    }
  };

  const handleStatusChange = async (reqItem, nextStatus) => {
    setBusyId(reqItem.id);
    setError('');
    setFeedback('');
    try {
      if (nextStatus === 'Rejected') {
        await rejectSessionRequest(reqItem);
        setFeedback('Request rejected and reserved time slot released.');
      } else {
        await updateSessionRequestStatus(reqItem.id, nextStatus);
        setFeedback(`Session marked as ${nextStatus}.`);
      }
    } catch (err) {
      setError(err.message || 'Could not update request status.');
    } finally {
      setBusyId('');
    }
  };

  const handleApproveReschedule = async (reqItem) => {
    setBusyId(reqItem.id);
    setError('');
    setFeedback('');
    try {
      await approveSessionReschedule(reqItem);
      setFeedback(
        `Approved reschedule for ${reqItem.learnerName} to ${reqItem.rescheduleRequest.requestedDate} at ${reqItem.rescheduleRequest.requestedTime}.`
      );
    } catch (err) {
      setError(err.message || 'Could not approve reschedule.');
    } finally {
      setBusyId('');
    }
  };

  const handleRejectReschedule = async (reqItem) => {
    setBusyId(reqItem.id);
    setError('');
    setFeedback('');
    try {
      await rejectSessionReschedule(reqItem);
      setFeedback('Reschedule request declined. Original session time preserved.');
    } catch (err) {
      setError(err.message || 'Could not decline reschedule.');
    } finally {
      setBusyId('');
    }
  };

  const upcomingSessions = requests.filter((r) => r.status === 'Accepted');
  const selectedConversation = requests.find((r) => r.id === selectedRequestId) || requests[0];

  return (
    <div className="workspace">
      <div className="workspace__tabs" role="tablist" aria-label="Provider Workspace">
        <button
          type="button"
          className={activeTab === 'listings' ? 'is-active' : ''}
          onClick={() => setActiveTab('listings')}
        >
          My Skill Listings ({listings.length})
        </button>
        <button
          type="button"
          className={activeTab === 'create' ? 'is-active' : ''}
          onClick={() => {
            setEditingId(null);
            setForm({ ...EMPTY_FORM, location: profile?.location || '' });
            setActiveTab('create');
          }}
        >
          {editingId ? 'Edit Listing' : 'Create Skill Listing'}
        </button>
        <button
          type="button"
          className={activeTab === 'requests' ? 'is-active' : ''}
          onClick={() => setActiveTab('requests')}
        >
          Incoming Requests ({requests.filter((r) => r.status === 'Pending').length})
        </button>
        <button
          type="button"
          className={activeTab === 'availability' ? 'is-active' : ''}
          onClick={() => setActiveTab('availability')}
        >
          Availability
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

      {loading ? (
        <div className="workspace__empty">
          <Loader2 size={24} className="spin" />
          <p>Loading your Provider workspace...</p>
        </div>
      ) : (
        <>
          {activeTab === 'listings' && (
            <div className="workspace__panel">
              {listings.length === 0 ? (
                <div className="workspace__empty">
                  <p>You haven&apos;t created any skill listings yet.</p>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => setActiveTab('create')}
                  >
                    <Plus size={16} />
                    <span>Create Your First Skill Listing</span>
                  </button>
                </div>
              ) : (
                <div className="workspace__cards">
                  {listings.map((item) => (
                    <article key={item.id} className="ws-card">
                      <div className="ws-card__top">
                        <span className="listing-card__category">
                          {CATEGORY_MAP[item.category] || item.category}
                        </span>
                        <span
                          className={`status-pill ${
                            item.isActive ? 'status-pill--accepted' : 'status-pill--cancelled'
                          }`}
                        >
                          {item.isActive ? 'Active' : 'Paused'}
                        </span>
                      </div>

                      <h3>{item.title}</h3>
                      <p className="ws-card__desc">{item.description}</p>
                      <p className="ws-card__meta">
                        {item.experienceLevel} •{' '}
                        {item.teachingMode === 'online' ? 'Online' : item.location} •{' '}
                        {item.pricingType === 'paid' && item.price > 0
                          ? `$${item.price}/session`
                          : item.pricingType === 'free'
                            ? 'Free'
                            : 'Skill Exchange'}
                      </p>

                      {confirmDeleteId === item.id ? (
                        <div className="ws-card__confirm">
                          <span>Delete this listing permanently?</span>
                          <div>
                            <button
                              type="button"
                              className="btn btn--secondary"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              className="btn btn--danger"
                              disabled={busyId === item.id}
                              onClick={() => handleDeleteListing(item.id)}
                            >
                              Confirm Delete
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="ws-card__actions">
                          <button
                            type="button"
                            className="btn btn--secondary"
                            onClick={() => startEditListing(item)}
                          >
                            <Edit3 size={14} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn--secondary"
                            disabled={busyId === item.id}
                            onClick={() => handleToggleListing(item)}
                          >
                            <Power size={14} />
                            <span>{item.isActive ? 'Deactivate' : 'Activate'}</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn--secondary"
                            onClick={() => setConfirmDeleteId(item.id)}
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'create' && (
            <form className="ws-form" onSubmit={handleListingSubmit}>
              <h3>{editingId ? 'Edit Skill Listing' : 'Create a New Skill Listing'}</h3>

              <div className="ws-form__grid">
                <label>
                  Category *
                  <select
                    value={form.category}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setForm({ ...form, category: nextCat });
                      setSelectedMasterSkill('__custom__');
                    }}
                  >
                    {SKILL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Select Skill from Master List
                  <select
                    value={selectedMasterSkill}
                    onChange={(e) => {
                      const chosen = e.target.value;
                      setSelectedMasterSkill(chosen);
                      if (chosen !== '__custom__') {
                        const skillMeta = getSkillsByCategory(form.category).find(
                          (s) => s.name === chosen
                        );
                        setForm((prev) => ({
                          ...prev,
                          title: chosen,
                          experienceLevel: skillMeta?.level || prev.experienceLevel,
                        }));
                      }
                    }}
                  >
                    <option value="__custom__">Custom / Enter my own skill title</option>
                    {getSkillsByCategory(form.category).map((skill) => (
                      <option key={skill.name} value={skill.name}>
                        {skill.name} ({skill.level})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label>
                Skill Title *
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => {
                    setForm({ ...form, title: e.target.value });
                    const matchesMaster = getSkillsByCategory(form.category).some(
                      (s) => s.name === e.target.value
                    );
                    if (!matchesMaster) setSelectedMasterSkill('__custom__');
                  }}
                  placeholder="Choose from the master list above or enter a custom skill title"
                />
              </label>

              <label>
                Detailed Description *
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what learners will gain, session format, and who this is best for..."
                />
              </label>

              <div className="ws-form__grid">
                <label>
                  Experience Level
                  <select
                    value={form.experienceLevel}
                    onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                  >
                    <option value="Beginner-Friendly">Beginner-Friendly</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Certified / Veteran">Certified / Veteran</option>
                  </select>
                </label>

                <label>
                  Teaching Format
                  <select
                    value={form.teachingMode}
                    onChange={(e) => setForm({ ...form, teachingMode: e.target.value })}
                  >
                    <option value="in-person">In-Person (Local)</option>
                    <option value="online">Online</option>
                    <option value="both">Both Online & In-Person</option>
                  </select>
                </label>
              </div>

              <div className="ws-form__grid">
                <label>
                  What You Can Teach
                  <input
                    type="text"
                    value={form.teachTopics}
                    onChange={(e) => setForm({ ...form, teachTopics: e.target.value })}
                    placeholder="e.g. Sewing machine basics, blouse cutting"
                  />
                </label>

                <label>
                  What You Want to Learn in Exchange
                  <input
                    type="text"
                    value={form.exchangeTopics}
                    onChange={(e) => setForm({ ...form, exchangeTopics: e.target.value })}
                    placeholder="e.g. Basic computer skills, spoken English"
                  />
                </label>
              </div>

              <div className="ws-form__grid">
                {form.teachingMode !== 'online' && (
                  <label>
                    Neighbourhood / Location *
                    <input
                      type="text"
                      required
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="e.g. Greenwood Neighbourhood"
                    />
                  </label>
                )}

                <label>
                  Pricing / Exchange Type
                  <select
                    value={form.pricingType}
                    onChange={(e) => setForm({ ...form, pricingType: e.target.value })}
                  >
                    <option value="free-exchange">Free Skill Exchange</option>
                    <option value="free">Completely Free</option>
                    <option value="paid">Affordable Paid Session</option>
                  </select>
                </label>

                {form.pricingType === 'paid' && (
                  <label>
                    Price per Session ($)
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </label>
                )}
              </div>

              <div className="ws-form__actions">
                {editingId && (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      setEditingId(null);
                      setActiveTab('listings');
                    }}
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={busyId === 'listing-form'}
                >
                  {busyId === 'listing-form'
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Publish Skill Listing'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'requests' && (
            <div className="workspace__panel">
              {requests.length === 0 ? (
                <div className="workspace__empty">
                  <p>No incoming learning requests yet.</p>
                </div>
              ) : (
                <div className="workspace__list">
                  {requests.map((reqItem) => (
                    <article key={reqItem.id} className="ws-request-row">
                      <div>
                        <div className="ws-request-row__top">
                          <strong>{reqItem.listingTitle}</strong>
                          <span className={`status-pill status-pill--${reqItem.status.toLowerCase()}`}>
                            {reqItem.status}
                          </span>
                        </div>
                        <p className="ws-card__meta">
                          Learner: <strong>{reqItem.learnerName}</strong> • {reqItem.requestedDate} at{' '}
                          {reqItem.requestedTime}
                        </p>
                        <p className="ws-card__desc">“{reqItem.message}”</p>
                        {reqItem.rescheduleRequest?.status === 'Pending' && (
                          <div className="ws-card__confirm" style={{ marginTop: 8, backgroundColor: 'var(--color-forest-50)', borderColor: 'var(--color-forest-100)', color: 'var(--color-forest-900)' }}>
                            <span>
                              <strong>Reschedule Requested:</strong>{' '}
                              {reqItem.rescheduleRequest.requestedDate} at{' '}
                              {reqItem.rescheduleRequest.requestedTime} (Current:{' '}
                              {reqItem.requestedDate} at {reqItem.requestedTime})
                            </span>
                            <div>
                              <button
                                type="button"
                                className="btn btn--primary"
                                disabled={busyId === reqItem.id}
                                onClick={() => handleApproveReschedule(reqItem)}
                              >
                                Approve Reschedule
                              </button>
                              <button
                                type="button"
                                className="btn btn--secondary"
                                disabled={busyId === reqItem.id}
                                onClick={() => handleRejectReschedule(reqItem)}
                              >
                                Decline Reschedule
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="ws-request-row__actions">
                        {reqItem.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              className="btn btn--primary"
                              disabled={busyId === reqItem.id}
                              onClick={() => handleAcceptRequest(reqItem)}
                            >
                              <Check size={15} />
                              <span>Accept</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn--secondary"
                              disabled={busyId === reqItem.id}
                              onClick={() => handleStatusChange(reqItem, 'Rejected')}
                            >
                              <X size={15} />
                              <span>Reject</span>
                            </button>
                          </>
                        )}
                        {reqItem.status === 'Accepted' && (
                          <>
                            <button
                              type="button"
                              className="btn btn--secondary"
                              disabled={busyId === reqItem.id}
                              onClick={() => handleStatusChange(reqItem, 'Completed')}
                            >
                              Mark Completed
                            </button>
                            <button
                              type="button"
                              className="btn btn--secondary"
                              disabled={busyId === reqItem.id}
                              onClick={() => setCancelTarget(reqItem)}
                            >
                              Cancel Session
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="btn btn--secondary"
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

          {activeTab === 'availability' && (
            <div className="ws-form">
              <h3>Manage Weekly Availability</h3>
              <p className="ws-card__meta">
                Set your session duration and add weekly time slots learners can request.
              </p>

              <div className="ws-form__grid">
                <label>
                  Session Duration (minutes)
                  <select
                    value={availability.sessionDurationMinutes || 60}
                    onChange={(e) =>
                      setAvailability((prev) => ({
                        ...prev,
                        sessionDurationMinutes: Number(e.target.value),
                      }))
                    }
                  >
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                  </select>
                </label>

                <label>
                  Day of Week
                  <select value={newDay} onChange={(e) => setNewDay(e.target.value)}>
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Start Time
                  <input
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                  />
                </label>
              </div>

              <button type="button" className="btn btn--secondary" onClick={handleAddSlot}>
                <Plus size={15} />
                <span>Add Time Slot</span>
              </button>

              <div className="avail-slots">
                {(availability.slots || []).length === 0 ? (
                  <p className="ws-card__meta">No availability slots added yet.</p>
                ) : (
                  (availability.slots || []).map((slot) => (
                    <span key={slot.id} className="avail-slot-chip">
                      <Clock size={13} />
                      <span>
                        {slot.day} • {slot.time}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(slot.id)}
                        aria-label={`Remove ${slot.day} ${slot.time}`}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))
                )}
              </div>

              <button
                type="button"
                className="btn btn--primary"
                disabled={busyId === 'availability'}
                onClick={handleSaveAvailability}
              >
                {busyId === 'availability' ? 'Saving Schedule...' : 'Save Availability'}
              </button>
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
                      <div>
                        <strong>{session.listingTitle}</strong>
                        <p className="ws-card__meta">
                          With {session.learnerName} • {session.requestedDate} at{' '}
                          {session.requestedTime}
                        </p>
                        {session.rescheduleRequest?.status === 'Pending' && (
                          <p className="ws-card__meta" style={{ color: 'var(--color-forest-900)', fontWeight: 600 }}>
                            Reschedule requested: {session.rescheduleRequest.requestedDate} at{' '}
                            {session.rescheduleRequest.requestedTime} (approve/decline in Incoming Requests)
                          </p>
                        )}
                      </div>
                      <div className="ws-request-row__actions">
                        <button
                          type="button"
                          className="btn btn--secondary"
                          disabled={busyId === session.id}
                          onClick={() => handleStatusChange(session, 'Completed')}
                        >
                          Mark Completed
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary"
                          disabled={busyId === session.id}
                          onClick={() => setCancelTarget(session)}
                        >
                          Cancel Session
                        </button>
                        <button
                          type="button"
                          className="btn btn--primary"
                          onClick={() => {
                            setSelectedRequestId(session.id);
                            setActiveTab('messages');
                          }}
                        >
                          Message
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
                      <strong>{reqItem.learnerName}</strong>
                      <span>{reqItem.listingTitle}</span>
                      <small>{reqItem.status}</small>
                    </button>
                  ))
                )}
              </div>
              <ConversationPanel
                requestItem={selectedConversation}
                currentUserId={user.uid}
                currentUserName={profile?.fullName || user.displayName || 'Provider'}
              />
            </div>
          )}
        </>
      )}

      {cancelTarget && (
        <CancelSessionModal
          requestItem={cancelTarget}
          counterpartLabel="Learner"
          counterpartName={cancelTarget.learnerName}
          onClose={() => setCancelTarget(null)}
          onCancelled={(cancelledItem) => {
            setCancelTarget(null);
            setFeedback(
              `Session "${cancelledItem.listingTitle}" cancelled and time slot released.`
            );
          }}
        />
      )}
    </div>
  );
}


import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import { getDayCodeFromDate, getProviderAvailability } from './availabilityService';
import { createNotificationSafely } from './notificationService';
import { getPublicProviderProfile, getUserProfile } from './userService';

const COLLECTION = 'sessionRequests';

function assertDbReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Check your .env.local settings.');
  }
}

export function buildSlotKey(providerUid, requestedDate, requestedTime) {
  return `${providerUid}_${requestedDate}_${requestedTime}`;
}

async function assertSlotInProviderAvailability(providerUid, requestedDate, requestedTime) {
  const avail = await getProviderAvailability(providerUid);
  const dayCode = getDayCodeFromDate(requestedDate);
  const slots = Array.isArray(avail?.slots) ? avail.slots : [];

  const matchesSlot = slots.some((s) => s.day === dayCode && s.time === requestedTime);
  if (!matchesSlot) {
    throw new Error(
      `The selected date (${dayCode}) and time (${requestedTime}) is not in the provider's saved availability.`
    );
  }
}

/**
 * Atomically creates a Pending sessionRequest AND reserves /bookedSlots/{slotKey}
 * inside a single Firestore transaction so two learners cannot reserve the same slot.
 */
export async function createSessionRequest({
  learnerUid,
  learnerName,
  listing,
  requestedDate,
  requestedTime,
  sessionDurationMinutes = 60,
  message,
}) {
  assertDbReady();
  if (!auth?.currentUser || auth.currentUser.uid !== learnerUid) {
    throw new Error('Unauthorized: Learner UID must match the authenticated account.');
  }

  const listingSnap = await getDoc(doc(db, 'skillListings', listing.id));
  if (!listingSnap.exists()) {
    throw new Error('This skill listing is no longer available.');
  }
  const listingData = listingSnap.data();
  if (!listingData.isActive) {
    throw new Error('This skill listing is currently paused by the provider.');
  }
  if (listing.providerUid && listingData.providerUid !== listing.providerUid) {
    throw new Error('Listing provider mismatch detected. Please refresh and try again.');
  }

  const verifiedProviderUid = listingData.providerUid;
  if (auth.currentUser.uid === verifiedProviderUid) {
    throw new Error('You cannot request a session for your own skill listing.');
  }

  await assertSlotInProviderAvailability(verifiedProviderUid, requestedDate, requestedTime);

  const [learnerProfile, providerPublicProfile] = await Promise.all([
    getUserProfile(auth.currentUser.uid),
    getPublicProviderProfile(verifiedProviderUid),
  ]);

  const resolvedLearnerName =
    learnerProfile?.fullName?.trim() ||
    auth.currentUser.displayName?.trim() ||
    learnerName?.trim() ||
    'Community Learner';

  const resolvedProviderName =
    providerPublicProfile?.fullName?.trim() ||
    listingData.providerName?.trim() ||
    'Skill Provider';

  const slotKey = buildSlotKey(verifiedProviderUid, requestedDate, requestedTime);
  const reqRef = doc(collection(db, COLLECTION));
  const slotRef = doc(db, 'bookedSlots', slotKey);

  await runTransaction(db, async (transaction) => {
    const slotSnap = await transaction.get(slotRef);
    if (slotSnap.exists()) {
      throw new Error('That date and time slot is already reserved. Please choose another slot.');
    }

    transaction.set(reqRef, {
      learnerUid: auth.currentUser.uid,
      learnerName: resolvedLearnerName,
      providerUid: verifiedProviderUid,
      providerName: resolvedProviderName,
      listingId: listing.id,
      listingTitle: listingData.title || listing.title,
      requestedDate,
      requestedTime,
      sessionDurationMinutes: Number(sessionDurationMinutes) || 60,
      slotKey,
      message: message.trim(),
      status: 'Pending',
      sessionHistory: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    transaction.set(slotRef, {
      slotKey,
      providerUid: verifiedProviderUid,
      learnerUid: auth.currentUser.uid,
      requestId: reqRef.id,
      requestedDate,
      requestedTime,
      createdAt: serverTimestamp(),
    });
  });

  await createNotificationSafely({
    notificationId: `session_request_${reqRef.id}`,
    recipientUid: verifiedProviderUid,
    senderUid: auth.currentUser.uid,
    title: 'New Session Request',
    message: `${resolvedLearnerName} requested "${listingData.title || listing.title}" on ${requestedDate} at ${requestedTime}.`,
    type: 'session_request',
    relatedRequestId: reqRef.id,
    targetPath: '/dashboard',
    targetRole: 'provider',
  });

  return reqRef.id;
}

export async function getLearnerRequests(learnerUid) {
  assertDbReady();
  const q = query(collection(db, COLLECTION), where('learnerUid', '==', learnerUid));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export async function getProviderRequests(providerUid) {
  assertDbReady();
  const q = query(collection(db, COLLECTION), where('providerUid', '==', providerUid));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export function subscribeToLearnerRequests(learnerUid, onUpdate, onError) {
  assertDbReady();
  const q = query(collection(db, COLLECTION), where('learnerUid', '==', learnerUid));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      onUpdate(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeToProviderRequests(providerUid, onUpdate, onError) {
  assertDbReady();
  const q = query(collection(db, COLLECTION), where('providerUid', '==', providerUid));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      onUpdate(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

/**
 * Atomically accepts a Pending request and ensures /bookedSlots/{slotKey}
 * is locked to this exact requestId.
 */
export async function acceptSessionRequest(requestItem) {
  assertDbReady();
  const reqRef = doc(db, COLLECTION, requestItem.id);
  const slotKey =
    requestItem.slotKey ||
    buildSlotKey(requestItem.providerUid, requestItem.requestedDate, requestItem.requestedTime);
  const slotRef = doc(db, 'bookedSlots', slotKey);

  const acceptedReq = await runTransaction(db, async (transaction) => {
    const reqSnap = await transaction.get(reqRef);
    if (!reqSnap.exists()) {
      throw new Error('Session request no longer exists.');
    }
    const currentReq = reqSnap.data();
    if (currentReq.status !== 'Pending') {
      throw new Error(`Request is already ${currentReq.status}.`);
    }

    const slotSnap = await transaction.get(slotRef);
    if (slotSnap.exists() && slotSnap.data().requestId !== requestItem.id) {
      throw new Error(
        'This time slot is already booked by another learner. Please reject this request or ask the learner to reschedule.'
      );
    }

    if (!slotSnap.exists()) {
      transaction.set(slotRef, {
        slotKey,
        providerUid: currentReq.providerUid,
        learnerUid: currentReq.learnerUid,
        requestId: requestItem.id,
        requestedDate: currentReq.requestedDate,
        requestedTime: currentReq.requestedTime,
        createdAt: serverTimestamp(),
      });
    }

    transaction.update(reqRef, {
      status: 'Accepted',
      updatedAt: serverTimestamp(),
    });
    return currentReq;
  });

  await createNotificationSafely({
    notificationId: `session_accepted_${requestItem.id}`,
    recipientUid: acceptedReq.learnerUid,
    senderUid: auth?.currentUser?.uid || acceptedReq.providerUid,
    title: 'Session Request Accepted',
    message: `${acceptedReq.providerName || 'Your provider'} accepted your "${acceptedReq.listingTitle}" session for ${acceptedReq.requestedDate} at ${acceptedReq.requestedTime}.`,
    type: 'session_accepted',
    relatedRequestId: requestItem.id,
    targetPath: '/dashboard',
    targetRole: 'learner',
  });
}

/**
 * Atomically rejects a Pending request and releases its booked slot lock if owned by this request.
 */
export async function rejectSessionRequest(requestItem) {
  assertDbReady();
  const reqRef = doc(db, COLLECTION, requestItem.id);

  const rejectedReq = await runTransaction(db, async (transaction) => {
    const reqSnap = await transaction.get(reqRef);
    if (!reqSnap.exists()) {
      throw new Error('Session request no longer exists.');
    }
    const currentReq = reqSnap.data();
    if (currentReq.status !== 'Pending') {
      throw new Error(`Cannot reject a request that is already ${currentReq.status}.`);
    }

    const slotKey =
      currentReq.slotKey ||
      buildSlotKey(currentReq.providerUid, currentReq.requestedDate, currentReq.requestedTime);
    const slotRef = doc(db, 'bookedSlots', slotKey);
    const slotSnap = await transaction.get(slotRef);
    if (slotSnap.exists() && slotSnap.data().requestId === requestItem.id) {
      transaction.delete(slotRef);
    }

    transaction.update(reqRef, {
      status: 'Rejected',
      updatedAt: serverTimestamp(),
    });
    return currentReq;
  });

  await createNotificationSafely({
    notificationId: `session_rejected_${requestItem.id}`,
    recipientUid: rejectedReq.learnerUid,
    senderUid: auth?.currentUser?.uid || rejectedReq.providerUid,
    title: 'Session Request Declined',
    message: `${rejectedReq.providerName || 'Your provider'} declined your "${rejectedReq.listingTitle}" request for ${rejectedReq.requestedDate} at ${rejectedReq.requestedTime}.`,
    type: 'session_rejected',
    relatedRequestId: requestItem.id,
    targetPath: '/dashboard',
    targetRole: 'learner',
  });
}

/**
 * Atomically cancels a Pending or Accepted session request and releases its booked slot lock.
 */
export async function cancelSessionRequest(requestItem) {
  assertDbReady();
  const reqRef = doc(db, COLLECTION, requestItem.id);

  const cancelledReq = await runTransaction(db, async (transaction) => {
    const reqSnap = await transaction.get(reqRef);
    if (!reqSnap.exists()) {
      throw new Error('Session request no longer exists.');
    }
    const currentReq = reqSnap.data();

    if (currentReq.status !== 'Pending' && currentReq.status !== 'Accepted') {
      throw new Error(`Cannot cancel a session that is already ${currentReq.status}.`);
    }

    const slotKey =
      currentReq.slotKey ||
      buildSlotKey(currentReq.providerUid, currentReq.requestedDate, currentReq.requestedTime);
    const slotRef = doc(db, 'bookedSlots', slotKey);
    const slotSnap = await transaction.get(slotRef);
    if (slotSnap.exists() && slotSnap.data().requestId === requestItem.id) {
      transaction.delete(slotRef);
    }

    const history = Array.isArray(currentReq.sessionHistory) ? currentReq.sessionHistory : [];
    const nextHistory = [
      ...history,
      {
        action: 'Cancelled',
        previousDate: currentReq.requestedDate,
        previousTime: currentReq.requestedTime,
        previousStatus: currentReq.status,
        recordedAt: new Date().toISOString(),
      },
    ];

    transaction.update(reqRef, {
      status: 'Cancelled',
      sessionHistory: nextHistory,
      updatedAt: serverTimestamp(),
    });
    return currentReq;
  });

  const actorUid = auth?.currentUser?.uid || cancelledReq.learnerUid;
  const cancelledByLearner = actorUid === cancelledReq.learnerUid;
  const actorLabel = cancelledByLearner
    ? cancelledReq.learnerName || 'The learner'
    : cancelledReq.providerName || 'The provider';

  await Promise.all([
    createNotificationSafely({
      notificationId: `session_cancelled_${requestItem.id}_${cancelledReq.learnerUid}`,
      recipientUid: cancelledReq.learnerUid,
      senderUid: actorUid,
      title: 'Session Cancelled',
      message: cancelledByLearner
        ? `You cancelled your "${cancelledReq.listingTitle}" session scheduled for ${cancelledReq.requestedDate} at ${cancelledReq.requestedTime}.`
        : `${actorLabel} cancelled the "${cancelledReq.listingTitle}" session for ${cancelledReq.requestedDate} at ${cancelledReq.requestedTime}.`,
      type: 'session_cancelled',
      relatedRequestId: requestItem.id,
      targetPath: '/dashboard',
      targetRole: 'learner',
    }),
    createNotificationSafely({
      notificationId: `session_cancelled_${requestItem.id}_${cancelledReq.providerUid}`,
      recipientUid: cancelledReq.providerUid,
      senderUid: actorUid,
      title: 'Session Cancelled',
      message: cancelledByLearner
        ? `${actorLabel} cancelled the "${cancelledReq.listingTitle}" session for ${cancelledReq.requestedDate} at ${cancelledReq.requestedTime}.`
        : `You cancelled the "${cancelledReq.listingTitle}" session for ${cancelledReq.requestedDate} at ${cancelledReq.requestedTime}.`,
      type: 'session_cancelled',
      relatedRequestId: requestItem.id,
      targetPath: '/dashboard',
      targetRole: 'provider',
    }),
  ]);
}

/**
 * Learner requests a reschedule without overwriting the current confirmed date/time/status.
 * Validates the new date & time against the provider's saved availability and checks
 * that the new slot is not already booked.
 */
export async function requestSessionReschedule(requestItem, newDate, newTime) {
  assertDbReady();
  const reqRef = doc(db, COLLECTION, requestItem.id);

  await assertSlotInProviderAvailability(requestItem.providerUid, newDate, newTime);

  const rescheduledReq = await runTransaction(db, async (transaction) => {
    const reqSnap = await transaction.get(reqRef);
    if (!reqSnap.exists()) {
      throw new Error('Session request no longer exists.');
    }
    const currentReq = reqSnap.data();

    if (currentReq.status !== 'Pending' && currentReq.status !== 'Accepted') {
      throw new Error(`Cannot reschedule a session that is already ${currentReq.status}.`);
    }

    const oldSlotKey =
      currentReq.slotKey ||
      buildSlotKey(currentReq.providerUid, currentReq.requestedDate, currentReq.requestedTime);
    const newSlotKey = buildSlotKey(currentReq.providerUid, newDate, newTime);

    if (oldSlotKey === newSlotKey) {
      throw new Error('Please choose a different date or time slot.');
    }

    const newSlotRef = doc(db, 'bookedSlots', newSlotKey);
    const newSlotSnap = await transaction.get(newSlotRef);
    if (newSlotSnap.exists()) {
      throw new Error('The selected time slot is already booked. Please choose another slot.');
    }

    transaction.update(reqRef, {
      rescheduleRequest: {
        requestedDate: newDate,
        requestedTime: newTime,
        slotKey: newSlotKey,
        status: 'Pending',
        previousDate: currentReq.requestedDate,
        previousTime: currentReq.requestedTime,
        previousStatus: currentReq.status,
        requestedAt: new Date().toISOString(),
      },
      updatedAt: serverTimestamp(),
    });
    return currentReq;
  });

  const actorUid = auth?.currentUser?.uid || rescheduledReq.learnerUid;
  await Promise.all([
    createNotificationSafely({
      recipientUid: rescheduledReq.providerUid,
      senderUid: actorUid,
      title: 'Reschedule Requested',
      message: `${rescheduledReq.learnerName || 'A learner'} requested to move "${rescheduledReq.listingTitle}" to ${newDate} at ${newTime}.`,
      type: 'reschedule_requested',
      relatedRequestId: requestItem.id,
      targetPath: '/dashboard',
      targetRole: 'provider',
    }),
    createNotificationSafely({
      recipientUid: rescheduledReq.learnerUid,
      senderUid: actorUid,
      title: 'Reschedule Request Sent',
      message: `Your reschedule request for "${rescheduledReq.listingTitle}" (${newDate} at ${newTime}) is awaiting provider approval.`,
      type: 'reschedule_requested',
      relatedRequestId: requestItem.id,
      targetPath: '/dashboard',
      targetRole: 'learner',
    }),
  ]);
}

/**
 * Provider approves a pending reschedule inside a Firestore transaction:
 * verifies the new slot is free, transfers the booking lock from oldSlotKey -> newSlotKey,
 * records the previous date/time/status in sessionHistory, and sets status to Accepted.
 */
export async function approveSessionReschedule(requestItem) {
  assertDbReady();
  const reqRef = doc(db, COLLECTION, requestItem.id);

  const { currentReq, pendingReschedule } = await runTransaction(db, async (transaction) => {
    const reqSnap = await transaction.get(reqRef);
    if (!reqSnap.exists()) {
      throw new Error('Session request no longer exists.');
    }
    const currentReq = reqSnap.data();

    if (currentReq.status !== 'Pending' && currentReq.status !== 'Accepted') {
      throw new Error(`Cannot approve reschedule for a ${currentReq.status} session.`);
    }

    const pendingReschedule = currentReq.rescheduleRequest;
    if (!pendingReschedule || pendingReschedule.status !== 'Pending') {
      throw new Error('No pending reschedule request was found.');
    }

    const oldSlotKey =
      currentReq.slotKey ||
      buildSlotKey(currentReq.providerUid, currentReq.requestedDate, currentReq.requestedTime);
    const newSlotKey =
      pendingReschedule.slotKey ||
      buildSlotKey(
        currentReq.providerUid,
        pendingReschedule.requestedDate,
        pendingReschedule.requestedTime
      );

    const newSlotRef = doc(db, 'bookedSlots', newSlotKey);
    const newSlotSnap = await transaction.get(newSlotRef);
    if (newSlotSnap.exists() && newSlotSnap.data().requestId !== requestItem.id) {
      throw new Error(
        'Cannot approve reschedule: the requested new time slot was just booked by another learner.'
      );
    }

    const oldSlotRef = doc(db, 'bookedSlots', oldSlotKey);
    const oldSlotSnap = await transaction.get(oldSlotRef);
    if (oldSlotSnap.exists() && oldSlotSnap.data().requestId === requestItem.id && oldSlotKey !== newSlotKey) {
      transaction.delete(oldSlotRef);
    }

    if (!newSlotSnap.exists()) {
      transaction.set(newSlotRef, {
        slotKey: newSlotKey,
        providerUid: currentReq.providerUid,
        learnerUid: currentReq.learnerUid,
        requestId: requestItem.id,
        requestedDate: pendingReschedule.requestedDate,
        requestedTime: pendingReschedule.requestedTime,
        createdAt: serverTimestamp(),
      });
    }

    const history = Array.isArray(currentReq.sessionHistory) ? currentReq.sessionHistory : [];
    const nextHistory = [
      ...history,
      {
        action: 'Rescheduled',
        previousDate: currentReq.requestedDate,
        previousTime: currentReq.requestedTime,
        previousStatus: currentReq.status,
        newDate: pendingReschedule.requestedDate,
        newTime: pendingReschedule.requestedTime,
        recordedAt: new Date().toISOString(),
      },
    ];

    transaction.update(reqRef, {
      requestedDate: pendingReschedule.requestedDate,
      requestedTime: pendingReschedule.requestedTime,
      slotKey: newSlotKey,
      status: 'Accepted',
      rescheduleRequest: {
        ...pendingReschedule,
        status: 'Approved',
        resolvedAt: new Date().toISOString(),
      },
      sessionHistory: nextHistory,
      updatedAt: serverTimestamp(),
    });
    return { currentReq, pendingReschedule };
  });

  const actorUid = auth?.currentUser?.uid || currentReq.providerUid;
  await Promise.all([
    createNotificationSafely({
      recipientUid: currentReq.learnerUid,
      senderUid: actorUid,
      title: 'Reschedule Approved',
      message: `${currentReq.providerName || 'Your provider'} approved your new time for "${currentReq.listingTitle}": ${pendingReschedule.requestedDate} at ${pendingReschedule.requestedTime}.`,
      type: 'reschedule_approved',
      relatedRequestId: requestItem.id,
      targetPath: '/dashboard',
      targetRole: 'learner',
    }),
    createNotificationSafely({
      recipientUid: currentReq.providerUid,
      senderUid: actorUid,
      title: 'Reschedule Confirmed',
      message: `Session "${currentReq.listingTitle}" with ${currentReq.learnerName || 'learner'} is now confirmed for ${pendingReschedule.requestedDate} at ${pendingReschedule.requestedTime}.`,
      type: 'reschedule_approved',
      relatedRequestId: requestItem.id,
      targetPath: '/dashboard',
      targetRole: 'provider',
    }),
  ]);
}

/**
 * Provider declines a pending reschedule, preserving the original session date/time and lock.
 */
export async function rejectSessionReschedule(requestItem) {
  assertDbReady();
  const reqRef = doc(db, COLLECTION, requestItem.id);

  const { currentReq, pendingReschedule } = await runTransaction(db, async (transaction) => {
    const reqSnap = await transaction.get(reqRef);
    if (!reqSnap.exists()) {
      throw new Error('Session request no longer exists.');
    }
    const currentReq = reqSnap.data();
    const pendingReschedule = currentReq.rescheduleRequest;
    if (!pendingReschedule || pendingReschedule.status !== 'Pending') {
      throw new Error('No pending reschedule request was found.');
    }

    transaction.update(reqRef, {
      rescheduleRequest: {
        ...pendingReschedule,
        status: 'Rejected',
        resolvedAt: new Date().toISOString(),
      },
      updatedAt: serverTimestamp(),
    });
    return { currentReq, pendingReschedule };
  });

  const actorUid = auth?.currentUser?.uid || currentReq.providerUid;
  await Promise.all([
    createNotificationSafely({
      recipientUid: currentReq.learnerUid,
      senderUid: actorUid,
      title: 'Reschedule Declined',
      message: `${currentReq.providerName || 'Your provider'} could not accept ${pendingReschedule.requestedDate} at ${pendingReschedule.requestedTime} for "${currentReq.listingTitle}". Original time (${currentReq.requestedDate} at ${currentReq.requestedTime}) remains.`,
      type: 'reschedule_rejected',
      relatedRequestId: requestItem.id,
      targetPath: '/dashboard',
      targetRole: 'learner',
    }),
    createNotificationSafely({
      recipientUid: currentReq.providerUid,
      senderUid: actorUid,
      title: 'Reschedule Declined',
      message: `You declined the reschedule to ${pendingReschedule.requestedDate} at ${pendingReschedule.requestedTime} for "${currentReq.listingTitle}".`,
      type: 'reschedule_rejected',
      relatedRequestId: requestItem.id,
      targetPath: '/dashboard',
      targetRole: 'provider',
    }),
  ]);
}

export async function updateSessionRequestStatus(requestId, nextStatus) {
  assertDbReady();
  const ref = doc(db, COLLECTION, requestId);
  await updateDoc(ref, {
    status: nextStatus,
    updatedAt: serverTimestamp(),
  });
}

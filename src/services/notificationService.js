import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';

const COLLECTION = 'notifications';

function assertDbReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Check your .env.local settings.');
  }
}

export async function createNotification({
  notificationId,
  recipientUid,
  senderUid,
  title,
  message,
  type,
  relatedRequestId,
  targetPath = '/dashboard',
  targetRole = '',
}) {
  assertDbReady();
  const activeUid = auth?.currentUser?.uid || senderUid;
  if (!activeUid || !recipientUid || !relatedRequestId) return;

  const payload = {
    recipientUid,
    senderUid: activeUid,
    title: String(title || 'SkillBridge Update').trim().slice(0, 140),
    message: String(message || '').trim().slice(0, 400),
    type,
    relatedRequestId,
    targetPath,
    targetRole,
    isRead: false,
    createdAt: serverTimestamp(),
  };

  if (notificationId) {
    const notifRef = doc(db, COLLECTION, notificationId);
    await setDoc(notifRef, payload);
    return;
  }

  await addDoc(collection(db, COLLECTION), payload);
}

/**
 * Best-effort notification dispatch so secondary notification errors never
 * roll back or mask a successfully committed booking, message, or review.
 */
export async function createNotificationSafely(params) {
  try {
    await createNotification(params);
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn('Notification dispatch skipped:', err?.message || err);
    }
  }
}

export function subscribeToNotifications(recipientUid, onUpdate, onError) {
  assertDbReady();
  const q = query(collection(db, COLLECTION), where('recipientUid', '==', recipientUid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      onUpdate(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function markNotificationAsRead(notificationId) {
  assertDbReady();
  if (!notificationId) return;
  const notifRef = doc(db, COLLECTION, notificationId);
  await updateDoc(notifRef, {
    isRead: true,
    readAt: serverTimestamp(),
  });
}

export async function markAllNotificationsAsRead(notifications = []) {
  assertDbReady();
  const unread = notifications.filter((item) => item?.id && !item.isRead);
  if (unread.length === 0) return;

  const chunkSize = 400;
  for (let i = 0; i < unread.length; i += chunkSize) {
    const chunk = unread.slice(i, i + chunkSize);
    const batch = writeBatch(db);
    chunk.forEach((item) => {
      batch.update(doc(db, COLLECTION, item.id), {
        isRead: true,
        readAt: serverTimestamp(),
      });
    });
    await batch.commit();
  }
}


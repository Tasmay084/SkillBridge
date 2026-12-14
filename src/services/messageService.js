import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { createNotificationSafely } from './notificationService';

function assertDbReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Check your .env.local settings.');
  }
}

export function subscribeToRequestMessages(requestId, onUpdate, onError) {
  assertDbReady();
  const messagesRef = collection(db, 'sessionRequests', requestId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'asc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onUpdate(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function sendRequestMessage(requestId, { senderUid, senderName, text, messageId }) {
  assertDbReady();
  const cleanText = text.trim();
  if (!cleanText) {
    throw new Error('Message cannot be empty.');
  }

  const payload = {
    senderUid,
    senderName: senderName || 'SkillBridge Member',
    text: cleanText,
    createdAt: serverTimestamp(),
  };

  let savedMessageId = messageId;

  if (messageId) {
    const messageRef = doc(db, 'sessionRequests', requestId, 'messages', messageId);
    const existing = await getDoc(messageRef);
    if (existing.exists()) {
      return;
    }
    await setDoc(messageRef, payload);
  } else {
    const messagesRef = collection(db, 'sessionRequests', requestId, 'messages');
    const createdDoc = await addDoc(messagesRef, payload);
    savedMessageId = createdDoc.id;
  }

  try {
    const reqSnap = await getDoc(doc(db, 'sessionRequests', requestId));
    if (reqSnap.exists()) {
      const reqData = reqSnap.data();
      const recipientUid =
        reqData.learnerUid === senderUid ? reqData.providerUid : reqData.learnerUid;
      if (recipientUid && recipientUid !== senderUid) {
        const preview = cleanText.length > 90 ? `${cleanText.slice(0, 87)}...` : cleanText;
        await createNotificationSafely({
          notificationId: `new_message_${savedMessageId}`,
          recipientUid,
          senderUid,
          title: `New Message from ${senderName || 'SkillBridge Member'}`,
          message: `"${preview}"`,
          type: 'new_message',
          relatedRequestId: requestId,
          targetPath: '/dashboard',
          targetRole: reqData.learnerUid === recipientUid ? 'learner' : 'provider',
        });
      }
    }
  } catch {
    // Best-effort notification: ignore lookup failures
  }
}

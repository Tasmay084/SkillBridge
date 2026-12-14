import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import { createNotificationSafely } from './notificationService';

const COLLECTION = 'reviews';

function assertDbReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Check your .env.local settings.');
  }
}

export async function submitSessionReview({
  requestItem,
  learnerUid,
  learnerName,
  rating,
  comment = '',
}) {
  assertDbReady();

  if (!auth?.currentUser || auth.currentUser.uid !== learnerUid) {
    throw new Error('Unauthorized: You can only submit a review from your own account.');
  }
  if (!requestItem?.id) {
    throw new Error('Invalid session reference.');
  }
  if (requestItem.status !== 'Completed') {
    throw new Error('You can only review a session after it has been marked Completed.');
  }
  if (requestItem.learnerUid !== learnerUid) {
    throw new Error('Only the learner who attended this session can leave a review.');
  }
  if (requestItem.providerUid === learnerUid) {
    throw new Error('You cannot review yourself.');
  }

  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new Error('Rating must be a whole number between 1 and 5.');
  }

  const cleanComment = (comment || '').trim();
  if (cleanComment.length > 500) {
    throw new Error('Written review must be 500 characters or fewer.');
  }

  const reviewRef = doc(db, COLLECTION, requestItem.id);
  const existing = await getDoc(reviewRef);
  if (existing.exists()) {
    throw new Error('You have already submitted a review for this session.');
  }

  await setDoc(reviewRef, {
    requestId: requestItem.id,
    listingId: requestItem.listingId,
    listingTitle: requestItem.listingTitle || '',
    providerUid: requestItem.providerUid,
    learnerUid,
    learnerName: learnerName?.trim() || 'SkillBridge Learner',
    rating: numericRating,
    comment: cleanComment,
    createdAt: serverTimestamp(),
  });

  await createNotificationSafely({
    notificationId: `review_submitted_${requestItem.id}`,
    recipientUid: requestItem.providerUid,
    senderUid: learnerUid,
    title: `New ${numericRating}-Star Review Received`,
    message: `${learnerName?.trim() || 'A learner'} rated your "${requestItem.listingTitle || 'skill'}" session ${numericRating}/5${cleanComment ? `: "${cleanComment.slice(0, 120)}${cleanComment.length > 120 ? '...' : ''}"` : '.'}`,
    type: 'review_submitted',
    relatedRequestId: requestItem.id,
    targetPath: '/dashboard',
    targetRole: 'provider',
  });
}

export async function getProviderReviews(providerUid) {
  if (!providerUid || !isFirebaseConfigured || !db) {
    return { averageRating: 0, totalReviews: 0, reviews: [] };
  }

  const q = query(collection(db, COLLECTION), where('providerUid', '==', providerUid));
  const snap = await getDocs(q);
  const reviews = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? Number(
          (reviews.reduce((sum, item) => sum + (Number(item.rating) || 0), 0) / totalReviews).toFixed(1)
        )
      : 0;

  return { averageRating, totalReviews, reviews };
}

export async function getProviderRatingSummaryMap(providerUids = []) {
  const uniqueUids = Array.from(new Set((providerUids || []).filter(Boolean)));
  if (uniqueUids.length === 0 || !isFirebaseConfigured || !db) return {};

  const entries = await Promise.all(
    uniqueUids.map(async (uid) => {
      try {
        const { averageRating, totalReviews } = await getProviderReviews(uid);
        return [uid, { averageRating, totalReviews }];
      } catch {
        return [uid, { averageRating: 0, totalReviews: 0 }];
      }
    })
  );

  return Object.fromEntries(entries);
}

export async function getLearnerReviewedRequestIds(learnerUid) {
  if (!learnerUid || !isFirebaseConfigured || !db) return new Set();
  const q = query(collection(db, COLLECTION), where('learnerUid', '==', learnerUid));
  const snap = await getDocs(q);
  return new Set(snap.docs.map((d) => d.data().requestId || d.id));
}


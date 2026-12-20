import { updateProfile } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';

const VALID_ROLES = ['learner', 'provider'];

function normalizeSelectedSkills(selectedSkills = []) {
  if (!Array.isArray(selectedSkills)) return [];
  const seen = new Set();
  const clean = [];
  for (const item of selectedSkills) {
    const skillId = String(item?.skillId || '').trim();
    const skillName = String(item?.skillName || '').trim();
    if (!skillId || !skillName || seen.has(skillId)) continue;
    seen.add(skillId);
    clean.push({
      skillId,
      skillName,
      categoryId: String(item?.categoryId || '').trim(),
      categoryName: String(item?.categoryName || '').trim(),
      subcategoryId: String(item?.subcategoryId || '').trim(),
      subcategoryName: String(item?.subcategoryName || '').trim(),
      level: String(item?.level || 'Beginner-Friendly').trim(),
    });
  }
  return clean;
}

function assertFirestoreReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase is not configured yet. Add your Firebase credentials to .env.local to enable user profiles.'
    );
  }
}

export async function createUserProfile({
  uid,
  fullName,
  email,
  phoneNumber,
  location,
  roles,
  selectedSkills = [],
  emailVerified = false,
}) {
  assertFirestoreReady();

  const normalizedRoles = Array.from(
    new Set((roles || ['learner']).filter((role) => VALID_ROLES.includes(role)))
  );
  const safeRoles = normalizedRoles.length > 0 ? normalizedRoles : ['learner'];
  const activeRole = safeRoles[0];
  const safeSelectedSkills = safeRoles.includes('provider')
    ? normalizeSelectedSkills(selectedSkills)
    : [];

  const userRef = doc(db, 'users', uid);
  const profilePayload = {
    uid,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    phoneNumber: phoneNumber.trim(),
    location: location.trim(),
    roles: safeRoles,
    activeRole,
    selectedSkills: safeSelectedSkills,
    photoURL: '',
    emailVerified: Boolean(emailVerified),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userRef, profilePayload);

  if (safeRoles.includes('provider')) {
    await syncPublicProviderProfile({
      uid,
      fullName: profilePayload.fullName,
      location: profilePayload.location,
      roles: safeRoles,
      selectedSkills: safeSelectedSkills,
      photoURL: '',
    });
  }

  return profilePayload;
}

export async function syncPublicProviderProfile({
  uid,
  fullName,
  location,
  bio = '',
  roles,
  selectedSkills,
  photoURL = '',
}) {
  assertFirestoreReady();
  if (!roles.includes('provider')) return;

  const publicRef = doc(db, 'publicProfiles', uid);
  const payload = {
    uid,
    fullName,
    location,
    bio,
    roles,
    photoURL,
    updatedAt: serverTimestamp(),
  };
  if (Array.isArray(selectedSkills)) {
    payload.selectedSkills = normalizeSelectedSkills(selectedSkills);
  }
  await setDoc(publicRef, payload, { merge: true });
}

export async function updateUserProfile(uid, updates, currentProfile) {
  assertFirestoreReady();

  if (!auth?.currentUser || auth.currentUser.uid !== uid) {
    throw new Error('Unauthorized: You can only edit your own profile.');
  }

  const fullName = updates.fullName.trim();
  const phoneNumber = updates.phoneNumber.trim();
  const location = updates.location.trim();
  const bio = (updates.bio || '').trim();

  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    fullName,
    phoneNumber,
    location,
    bio,
    updatedAt: serverTimestamp(),
  });

  if (auth.currentUser.displayName !== fullName) {
    await updateProfile(auth.currentUser, { displayName: fullName });
  }

  const roles = Array.isArray(currentProfile?.roles) ? currentProfile.roles : [];
  if (roles.includes('provider')) {
    await syncPublicProviderProfile({
      uid,
      fullName,
      location,
      bio,
      roles,
      photoURL: currentProfile?.photoURL || '',
    });

    // Keep the provider's own skill listings synchronized with their updated profile name/location
    const listingsQuery = query(collection(db, 'skillListings'), where('providerUid', '==', uid));
    const listingsSnap = await getDocs(listingsQuery);
    await Promise.all(
      listingsSnap.docs.map((listingDoc) =>
        updateDoc(listingDoc.ref, {
          providerName: fullName,
          providerLocation: location,
          updatedAt: serverTimestamp(),
        })
      )
    );
  }
}

export async function getPublicProviderProfile(uid) {
  if (!uid || !isFirebaseConfigured || !db) return null;
  try {
    const snap = await getDoc(doc(db, 'publicProfiles', uid));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}

export async function getPublicProfilesMap(uids = []) {
  const uniqueUids = Array.from(new Set((uids || []).filter(Boolean)));
  if (uniqueUids.length === 0 || !isFirebaseConfigured || !db) return {};

  const entries = await Promise.all(
    uniqueUids.map(async (uid) => [uid, await getPublicProviderProfile(uid)])
  );
  return Object.fromEntries(entries.filter(([, data]) => Boolean(data)));
}

export async function getUserProfile(uid) {
  assertFirestoreReady();
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  return snap.exists() ? snap.data() : null;
}

export async function updateEmailVerifiedFlag(uid, emailVerified, fallbackUser = null) {
  assertFirestoreReady();
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    await updateDoc(userRef, {
      emailVerified: Boolean(emailVerified),
      updatedAt: serverTimestamp(),
    });
    return;
  }

  // Fallback for Auth accounts created before Firestore rules were published
  if (fallbackUser?.email) {
    const safeName =
      fallbackUser.displayName && fallbackUser.displayName.trim().length >= 2
        ? fallbackUser.displayName.trim()
        : 'SkillBridge User';

    await setDoc(userRef, {
      uid,
      fullName: safeName,
      email: fallbackUser.email.trim().toLowerCase(),
      phoneNumber: '',
      location: '',
      roles: ['learner'],
      activeRole: 'learner',
      photoURL: fallbackUser.photoURL || '',
      emailVerified: Boolean(emailVerified),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

export async function switchActiveRole(uid, nextRole, currentRoles = []) {
  assertFirestoreReady();
  if (!VALID_ROLES.includes(nextRole)) {
    throw new Error('Invalid role selected.');
  }
  if (!currentRoles.includes(nextRole)) {
    throw new Error(`You do not have the "${nextRole}" role on this account yet.`);
  }

  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    activeRole: nextRole,
    updatedAt: serverTimestamp(),
  });

  return nextRole;
}

export async function addRoleToAccount(uid, newRole, currentProfile) {
  assertFirestoreReady();
  if (!VALID_ROLES.includes(newRole)) {
    throw new Error('Invalid role.');
  }

  const existingRoles = Array.isArray(currentProfile?.roles) ? currentProfile.roles : [];
  if (existingRoles.includes(newRole)) {
    return existingRoles;
  }

  const updatedRoles = [...existingRoles, newRole];
  const userRef = doc(db, 'users', uid);

  await updateDoc(userRef, {
    roles: updatedRoles,
    activeRole: newRole,
    updatedAt: serverTimestamp(),
  });

  if (newRole === 'provider') {
    await syncPublicProviderProfile({
      uid,
      fullName: currentProfile.fullName,
      location: currentProfile.location,
      roles: updatedRoles,
      photoURL: currentProfile.photoURL || '',
    });
  }

  return updatedRoles;
}

export async function checkIsAdmin(uid, profile = null) {
  if (!uid || !isFirebaseConfigured || !db) return false;
  if (profile?.isAdmin === true) return true;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    return adminSnap.exists() && adminSnap.data()?.isActive === true;
  } catch {
    return false;
  }
}



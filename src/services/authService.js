import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/config';
import {
  createUserProfile,
  getUserProfile,
  updateEmailVerifiedFlag,
} from './userService';

function assertAuthReady() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(
      'Firebase is not configured yet. Please add your Firebase Web App credentials to .env.local.'
    );
  }
}

export async function registerWithEmail({
  fullName,
  email,
  phoneNumber,
  password,
  location,
  roles,
  selectedSkills = [],
}) {
  assertAuthReady();

  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );

  await updateProfile(credential.user, {
    displayName: fullName.trim(),
  });

  await sendEmailVerification(credential.user);

  const profile = await createUserProfile({
    uid: credential.user.uid,
    fullName,
    email,
    phoneNumber,
    location,
    roles,
    selectedSkills,
    emailVerified: credential.user.emailVerified,
  });

  return { user: credential.user, profile };
}

export async function loginWithEmail({ email, password, rememberMe = true }) {
  assertAuthReady();

  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );

  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );

  let profile = await getUserProfile(credential.user.uid);

  if (!profile || profile.emailVerified !== credential.user.emailVerified) {
    await updateEmailVerifiedFlag(
      credential.user.uid,
      credential.user.emailVerified,
      credential.user
    );
    profile = await getUserProfile(credential.user.uid);
  }

  return { user: credential.user, profile };
}

export async function logoutUser() {
  assertAuthReady();
  await signOut(auth);
}

export async function sendPasswordReset(email) {
  assertAuthReady();
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function resendVerificationEmail() {
  assertAuthReady();
  if (!auth.currentUser) {
    throw new Error('Please log in first to resend the verification email.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function refreshVerificationStatus() {
  assertAuthReady();
  if (!auth.currentUser) {
    throw new Error('No active user session found.');
  }
  await reload(auth.currentUser);
  const verified = Boolean(auth.currentUser.emailVerified);

  if (verified) {
    // Force-refresh ID token so Firestore Rules receive email_verified: true
    await auth.currentUser.getIdToken(true);
    await updateEmailVerifiedFlag(auth.currentUser.uid, true, auth.currentUser);
  }

  return verified;
}


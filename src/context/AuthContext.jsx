import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/config';
import { logoutUser } from '../services/authService';
import { getUserProfile, updateEmailVerifiedFlag } from '../services/userService';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  const loadUserProfile = useCallback(async (firebaseUser) => {
    if (!firebaseUser) {
      setProfile(null);
      return null;
    }

    try {
      let data = await getUserProfile(firebaseUser.uid);
      if (data && data.emailVerified !== firebaseUser.emailVerified) {
        if (firebaseUser.emailVerified) {
          await firebaseUser.getIdToken(true);
        }
        await updateEmailVerifiedFlag(
          firebaseUser.uid,
          firebaseUser.emailVerified,
          firebaseUser
        );
        data = await getUserProfile(firebaseUser.uid);
      }
      setProfile(data);
      return data;
    } catch {
      setProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      await loadUserProfile(firebaseUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadUserProfile]);

  const refreshProfile = useCallback(async () => {
    if (!auth?.currentUser) return null;
    setUser({ ...auth.currentUser });
    return loadUserProfile(auth.currentUser);
  }, [loadUserProfile]);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setProfile(null);
  }, []);

  const value = {
    user,
    profile,
    loading,
    isAuthenticated: Boolean(user),
    isEmailVerified: Boolean(user?.emailVerified),
    isFirebaseConfigured,
    refreshProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


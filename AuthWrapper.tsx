import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from './firebase';
import {
  onAuthStateChanged,
  User,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  signOut,
} from 'firebase/auth';
import { setActiveAuthUid } from './services/apiKeyService';

interface AuthContextType {
  user: User | null;
  guestMode: boolean;
  isSigningIn: boolean;
  authError: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  setGuestMode: (val: boolean) => void;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  guestMode: true,
  isSigningIn: false,
  authError: null,
  login: async () => {},
  logout: async () => {},
  setGuestMode: () => {},
  clearAuthError: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [guestMode, setGuestMode] = useState<boolean>(true);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    getRedirectResult(auth)
      .then((cred) => {
        if (cred?.user) {
          setActiveAuthUid(cred.user.uid);
          setGuestMode(false);
        }
      })
      .catch((err: any) => {
        if (err?.code && err.code !== 'auth/null-user') {
          setAuthError('Google Sign-In redirect failed. Please try again.');
        }
      });

    try {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        setGuestMode(!currentUser);
        setActiveAuthUid(currentUser?.uid || null);
      });
      return () => unsubscribe();
    } catch (err) {
      console.warn('Auth initialization skipped:', err);
    }
  }, []);

  const login = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const cred = await signInWithPopup(auth, provider);
      setActiveAuthUid(cred.user?.uid || null);
      setGuestMode(false);
    } catch (error: any) {
      const code = error?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(null);
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('This domain is not authorized in Firebase Console yet. You can still add your Gemini API key below.');
      } else if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch {
          setAuthError('Google Sign-In blocked by browser. Open in Chrome or continue as Guest.');
        }
      } else {
        setAuthError('Google Sign-In could not be completed. You can continue as Guest with your own API key.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setGuestMode(true);
      setActiveAuthUid(null);
    } catch (error) {
      console.error('Signout error:', error);
    }
  };

  const isAndroidAuthBridge =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('androidAuth') === '1';

  return (
    <AuthContext.Provider
      value={{
        user,
        guestMode,
        isSigningIn,
        authError,
        login,
        logout,
        setGuestMode,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {isAndroidAuthBridge ? (
        <div className="min-h-screen bg-[#F6F6FE] text-[#0B0E2B] flex items-center justify-center p-6">
          <div className="w-full max-w-sm rounded-3xl bg-white border border-[#E6E9F2] shadow-lg p-6 text-center space-y-4">
            <img
              src="/logo-tile.png"
              alt="Raoprime Talk"
              width={58}
              height={58}
              className="mx-auto w-[58px] h-[58px] object-contain"
            />
            <h1 className="text-xl font-bold text-[#0B0E2B]">Secure Sign-In Notice</h1>
            <p className="text-sm text-[#4B5568] leading-relaxed">
              URL and clipboard credential transfer is disabled for your protection. Sign in independently on each device and enter API keys directly inside Settings &rarr; AI connections.
            </p>
            {user && (
              <p className="text-xs text-[#4B5568]">
                Web session active as {user.email || user.displayName || 'Google User'}
              </p>
            )}
            <a
              href="/"
              className="block w-full py-3 rounded-full bg-[#0255FB] text-white font-semibold text-sm"
            >
              Continue to Raoprime Talk Web
            </a>
            {user && (
              <button
                type="button"
                onClick={logout}
                className="text-xs text-[#4B5568] underline"
              >
                Sign out of Web session
              </button>
            )}
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

export default AuthWrapper;

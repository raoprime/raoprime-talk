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
import { getUserGeminiApiKey, setActiveAuthUid } from './services/apiKeyService';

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
  const [androidIdToken, setAndroidIdToken] = useState<string>('');
  const [copiedSyncLink, setCopiedSyncLink] = useState<boolean>(false);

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

  useEffect(() => {
    if (!user) {
      setAndroidIdToken('');
      return;
    }
    let cancelled = false;
    user.getIdToken().then((tok) => {
      if (!cancelled) setAndroidIdToken(tok || '');
    }).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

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

  const buildAndroidQuery = (currentUser: User) => {
    const params = new URLSearchParams();
    params.set('uid', currentUser.uid);
    if (currentUser.email) params.set('email', currentUser.email);
    if (currentUser.displayName) params.set('name', currentUser.displayName);
    if (currentUser.refreshToken) params.set('refreshToken', currentUser.refreshToken);
    if (androidIdToken) params.set('idToken', androidIdToken);
    const savedKey = getUserGeminiApiKey(currentUser.uid);
    if (savedKey) params.set('apiKey', savedKey);
    return params.toString();
  };

  const buildAndroidReturnUrl = (currentUser: User) =>
    `raoprimetalk://auth?${buildAndroidQuery(currentUser)}`;

  const buildAndroidIntentUrl = (currentUser: User) =>
    `intent://auth?${buildAndroidQuery(currentUser)}#Intent;scheme=raoprimetalk;package=com.raoprime.talk;end`;

  const copySyncCode = async (currentUser: User) => {
    const link = buildAndroidReturnUrl(currentUser);
    try {
      await navigator.clipboard.writeText(link);
      setCopiedSyncLink(true);
      window.setTimeout(() => setCopiedSyncLink(false), 3000);
    } catch {
      window.prompt('Copy this Sync Link and paste it inside Raoprime App Settings:', link);
    }
  };

  useEffect(() => {
    if (!isAndroidAuthBridge || !user) return;
    const url = buildAndroidReturnUrl(user);
    const timer = window.setTimeout(() => {
      window.location.href = url;
    }, 500);
    return () => window.clearTimeout(timer);
  }, [isAndroidAuthBridge, user, androidIdToken]);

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
        <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
          <div className="w-full max-w-sm rounded-3xl bg-[#141417] border border-[#1F1F23] p-6 text-center space-y-4">
            <img
              src="/logo-tile.png"
              alt="Raoprime Talk"
              width={58}
              height={58}
              className="mx-auto w-[58px] h-[58px] object-contain drop-shadow-[0_4px_14px_rgba(37,99,235,0.32)]"
            />
            <h1 className="text-xl font-bold">Connect Raoprime Android</h1>
            {user ? (
              <>
                <p className="text-sm text-zinc-400">
                  Signed in as {user.email || user.displayName || 'Google User'}
                </p>
                <a
                  href={buildAndroidIntentUrl(user)}
                  className="block w-full py-3 rounded-full bg-white text-black font-semibold text-sm"
                >
                  Open Raoprime App
                </a>
                <button
                  type="button"
                  onClick={() => copySyncCode(user)}
                  className="block w-full py-2.5 rounded-full bg-zinc-900 border border-zinc-700 text-white font-medium text-xs"
                >
                  {copiedSyncLink ? 'Copied! Paste inside App Settings' : 'Copy Sync Link (Manual Fallback)'}
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="text-xs text-zinc-400 underline"
                >
                  Use another Google account
                </button>
              </>
            ) : (
              <>
                <p className="text-sm text-zinc-400">
                  Sign in with Google to sync your account and Gemini API key to the Android app.
                </p>
                <button
                  type="button"
                  onClick={login}
                  disabled={isSigningIn}
                  className="w-full py-3 rounded-full bg-white text-black font-semibold text-sm disabled:opacity-60"
                >
                  {isSigningIn ? 'Connecting...' : 'Continue with Google'}
                </button>
                {authError && <p className="text-xs text-red-400">{authError}</p>}
              </>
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

import { usePathname, useRouter } from "expo-router";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ApiError,
  AuthUser,
  getAuthToken,
  getMe,
  login,
  logout,
  subscribeToUnauthorized,
  register,
  removeAuthToken,
  saveAuthToken,
  updateMe,
} from "@/services/api";
import {
  clearActiveAccount,
  clearSavedSignedInUser,
  initDatabase,
  getSignedInUser,
  saveSignedInUser,
  setActiveAccount,
  onReconnect,
  syncNow,
} from "@/db/account";
import type { PropsWithChildren } from "react";

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  restoreError: string | null;
  signInWithCredentials: (
    identifier: string,
    password: string,
  ) => Promise<AuthUser>;
  registerAccount: (
    username: string,
    email: string,
    password: string,
  ) => Promise<AuthUser>;
  refreshUser: () => Promise<AuthUser | null>;
  updateProfile: (username: string, email: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const establishLocalAccount = async (nextUser: AuthUser) => {
    await setActiveAccount(nextUser.id);
  };

  const finishSignIn = async (token: string, nextUser: AuthUser) => {
    await saveAuthToken(token);
    await saveSignedInUser(nextUser);
    await establishLocalAccount(nextUser);
    setUser(nextUser);
    setRestoreError(null);

    // Sync only rows already owned by this account; legacy unowned rows are
    // never assigned to whichever user happens to sign in next.
    await syncNow();
  };

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        await initDatabase();

        const token = await getAuthToken();
        const cachedUser = await getSignedInUser();

        if (!token) {
          if (!cancelled) setUser(null);
          return;
        }

        try {
          const response = await getMe();
          if (cancelled) return;

          await saveSignedInUser(response.user);
          await establishLocalAccount(response.user);
          setUser(response.user);
          await syncNow();
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            await removeAuthToken();
            await clearActiveAccount();
            await clearSavedSignedInUser();
            if (!cancelled) setUser(null);
          } else if (cachedUser && !cancelled) {
            // Offline startup: retain the existing authenticated session and
            // use the local cache until the API is reachable again.
            await establishLocalAccount(cachedUser);
            setUser(cachedUser);
          } else if (!cancelled) {
            setRestoreError("Could not restore your session. Refresh to retry, or log in.");
            setUser(null);
          }
        }
      } catch {
        if (!cancelled) {
          setRestoreError("Could not restore your session. Refresh to retry, or log in.");
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    return onReconnect(() => { void syncNow(); });
  }, [user?.id]);

  useEffect(() => subscribeToUnauthorized(() => {
    setUser(null);
    void Promise.all([clearActiveAccount(), clearSavedSignedInUser()]).catch(() => {
      console.error("Could not clear the cached account");
    });
  }), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      restoreError,

      async signInWithCredentials(identifier, password) {
        const response = await login(identifier, password);
        await finishSignIn(response.token, response.user);
        return response.user;
      },

      async registerAccount(username, email, password) {
        const response = await register(username, email, password);
        await finishSignIn(response.token, response.user);
        return response.user;
      },

      async refreshUser() {
        try {
          const response = await getMe();
          await saveSignedInUser(response.user);
          await establishLocalAccount(response.user);
          setUser(response.user);
          return response.user;
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            await removeAuthToken();
            await clearActiveAccount();
            await clearSavedSignedInUser();
            setUser(null);
          }
          return null;
        }
      },

      async updateProfile(username, email) {
        const response = await updateMe(username, email);
        await saveSignedInUser(response.user);
        await establishLocalAccount(response.user);
        setUser(response.user);
        return response.user;
      },

      async signOut() {
        try { await logout(); }
        catch (error) { if (!(error instanceof ApiError && error.status === 401)) throw error; }
        await removeAuthToken();
        await clearActiveAccount();
        await clearSavedSignedInUser();
        setUser(null);

        if (pathname !== "/login" && pathname !== "/signup") {
          router.replace("/login");
        }
      },
    }),
    [loading, pathname, restoreError, router, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return value;
}

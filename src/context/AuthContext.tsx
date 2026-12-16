import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { Session, User } from "@supabase/supabase-js";
import { router } from "expo-router";
import { supabase } from "../lib/supabase";
import {
  getUserProfile,
  logoutUser,
  UserProfile,
} from "../services/authService";
import { getErrorMessage } from "../utils/getErrorMessage";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  profile: null,
  loading: true,
  profileError: null,
  refreshProfile: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const loadProfileForUser = useCallback(async (userId: string) => {
    try {
      setProfileError(null);
      const userProfile = await getUserProfile(userId);
      setProfile(userProfile);
    } catch (err) {
      setProfile(null);
      setProfileError(getErrorMessage(err, "Unable to load user profile."));
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) {
      await loadProfileForUser(session.user.id);
    }
  }, [session?.user?.id, loadProfileForUser]);

  useEffect(() => {
    let isMounted = true;

    const initSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!isMounted) return;

        setSession(data.session);
        if (data.session?.user?.id) {
          await loadProfileForUser(data.session.user.id);
        } else {
          setProfile(null);
          setProfileError(null);
        }
      } catch {
        if (isMounted) {
          setSession(null);
          setProfile(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (!isMounted) return;

        // Avoid duplicate profile fetch on initial mount
        if (event === "INITIAL_SESSION") return;

        setSession(newSession);
        if (newSession?.user?.id) {
          await loadProfileForUser(newSession.user.id);
        } else {
          setProfile(null);
          setProfileError(null);
        }
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [loadProfileForUser]);

  const signOut = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore signOut network errors and clear local state
    } finally {
      setSession(null);
      setProfile(null);
      setProfileError(null);
      router.replace("/login");
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        loading,
        profileError,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

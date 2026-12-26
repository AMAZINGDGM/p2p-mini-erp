"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { UserRole } from "@/types/database";
import { ROLE_META } from "@/lib/rbac";
import { createClient } from "@/lib/supabase/client";

const STORAGE_KEY = "aurap2p_demo_session";

export interface ActiveSession {
  userId?: string;
  email: string;
  fullName: string;
  role: UserRole;
  isDemo: boolean;
}

interface AuthContextValue {
  session: ActiveSession | null;
  isHydrated: boolean;
  loginAsDemo: (role: UserRole) => void;
  syncSupabaseSession: () => Promise<ActiveSession | null>;
  switchRole: (role: UserRole) => void;
  logout: () => Promise<void>;
}

const DEFAULT_SESSION: ActiveSession = {
  email: ROLE_META.manager.demoEmail,
  fullName: ROLE_META.manager.demoName,
  role: "manager",
  isDemo: true,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function hasSupabaseEnv(): boolean {
  return (
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

function clearDemoStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function fetchProfileSession(userId: string, email: string): Promise<ActiveSession> {
  const supabase = createClient();
  const { data } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", userId)
    .maybeSingle();

  const role: UserRole =
    data?.role && data.role in ROLE_META ? (data.role as UserRole) : "staff";
  const fallbackName = email.split("@")[0] || "AuraP2P User";

  return {
    userId,
    email,
    fullName: data?.full_name || fallbackName,
    role,
    isDemo: false,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<ActiveSession | null>(DEFAULT_SESSION);
  const [isHydrated, setIsHydrated] = useState(false);

  const persistDemo = useCallback((next: ActiveSession | null) => {
    setSession(next);
    try {
      if (next && next.isDemo) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const syncSupabaseSession = useCallback(async (): Promise<ActiveSession | null> => {
    if (!hasSupabaseEnv()) return null;

    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user?.email) return null;

    const realSession = await fetchProfileSession(user.id, user.email);
    clearDemoStorage();
    setSession(realSession);
    return realSession;
  }, []);

  useEffect(() => {
    let active = true;
    const supabaseEnvReady = hasSupabaseEnv();

    const init = async () => {
      try {
        if (supabaseEnvReady) {
          const supabase = createClient();
          const { data } = await supabase.auth.getSession();
          const user = data.session?.user;
          if (user?.email) {
            const realSession = await fetchProfileSession(user.id, user.email);
            if (active) {
              clearDemoStorage();
              setSession(realSession);
            }
            return;
          }
        }

        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as ActiveSession;
          if (parsed && parsed.role in ROLE_META && active) {
            setSession({ ...parsed, isDemo: true });
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        if (active) setIsHydrated(true);
      }
    };

    void init();

    if (!supabaseEnvReady) return;
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!active) return;

      if (event === "SIGNED_OUT" || !nextSession?.user?.email) {
        clearDemoStorage();
        setSession(null);
        return;
      }

      const realSession = await fetchProfileSession(
        nextSession.user.id,
        nextSession.user.email
      );
      if (active) {
        clearDemoStorage();
        setSession(realSession);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOutSupabaseQuietly = useCallback(async () => {
    if (!hasSupabaseEnv()) return;
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out errors when switching to demo
    }
  }, []);

  const loginAsDemo = useCallback(
    (role: UserRole) => {
      void signOutSupabaseQuietly();
      const meta = ROLE_META[role];
      persistDemo({
        email: meta.demoEmail,
        fullName: meta.demoName,
        role,
        isDemo: true,
      });
    },
    [persistDemo, signOutSupabaseQuietly]
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      if (session && !session.isDemo) {
        return;
      }
      void signOutSupabaseQuietly();
      const meta = ROLE_META[role];
      persistDemo({
        email: meta.demoEmail,
        fullName: meta.demoName,
        role,
        isDemo: true,
      });
    },
    [persistDemo, session, signOutSupabaseQuietly]
  );

  const logout = useCallback(async () => {
    await signOutSupabaseQuietly();
    persistDemo(null);
  }, [persistDemo, signOutSupabaseQuietly]);

  return (
    <AuthContext.Provider
      value={{
        session,
        isHydrated,
        loginAsDemo,
        syncSupabaseSession,
        switchRole,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { UserRole } from "@/types/database";
import { ROLE_META } from "@/lib/rbac";

const STORAGE_KEY = "aurap2p_demo_session";

export interface ActiveSession {
  email: string;
  fullName: string;
  role: UserRole;
  isDemo: boolean;
}

interface AuthContextValue {
  session: ActiveSession | null;
  isHydrated: boolean;
  loginAsDemo: (role: UserRole) => void;
  loginWithEmail: (email: string, role?: UserRole) => void;
  switchRole: (role: UserRole) => void;
  logout: () => void;
}

const DEFAULT_SESSION: ActiveSession = {
  email: ROLE_META.manager.demoEmail,
  fullName: ROLE_META.manager.demoName,
  role: "manager",
  isDemo: true,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<ActiveSession | null>(DEFAULT_SESSION);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ActiveSession;
        if (parsed && parsed.role in ROLE_META) {
          setSession(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const persist = useCallback((next: ActiveSession | null) => {
    setSession(next);
    try {
      if (next) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const loginAsDemo = useCallback(
    (role: UserRole) => {
      const meta = ROLE_META[role];
      persist({
        email: meta.demoEmail,
        fullName: meta.demoName,
        role,
        isDemo: true,
      });
    },
    [persist]
  );

  const loginWithEmail = useCallback(
    (email: string, role: UserRole = "staff") => {
      const namePart = email.split("@")[0]?.replace(/[._-]/g, " ") || "AuraP2P User";
      const formattedName = namePart
        .split(" ")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

      persist({
        email,
        fullName: formattedName,
        role,
        isDemo: false,
      });
    },
    [persist]
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      const meta = ROLE_META[role];
      persist({
        email: meta.demoEmail,
        fullName: meta.demoName,
        role,
        isDemo: true,
      });
    },
    [persist]
  );

  const logout = useCallback(() => {
    persist(null);
  }, [persist]);

  return (
    <AuthContext.Provider
      value={{
        session,
        isHydrated,
        loginAsDemo,
        loginWithEmail,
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

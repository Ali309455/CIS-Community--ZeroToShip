"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import authService from "@/app/appwrite/auth";
import { apiClient, withTimeout } from "@/lib/api-client";
import { clearToken } from "@/lib/auth-token";
import type { UserProfile } from "@/lib/models";

interface AuthContextValue {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  /** Call after sign-in, sign-up or saving the profile. Returns null, or why there is no profile. */
  refreshProfile: () => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const refreshProfile = useCallback(async () => {
    try {
      setError(null);
      clearToken();
      const account = await withTimeout(authService.getCurrentUser(), 15_000, "Signing in is taking too long. Check your connection and try again.");
      if (!account) {
        setProfile(null);
        return "Your browser did not keep the sign-in session. Allow cookies and check that localhost is added as a Web platform in Appwrite.";
      }
      setProfile(await withTimeout(apiClient<UserProfile>("/api/users/me"), 20_000, "Loading your profile is taking too long. Check your connection and try again."));
      await queryClient.invalidateQueries();
      return null;
    } catch (e) {
      console.error("Auth refresh error:", e);
      const message = e instanceof Error && /too long/.test(e.message) ? e.message : `Signed in, but your profile could not be loaded: ${e instanceof Error ? e.message : "unknown error"}`;
      setError(message);
      return message;
    } finally {
      setLoading(false);
    }
  }, [queryClient]);

  const logout = useCallback(async () => {
    await authService.logout();
    clearToken();
    setProfile(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the session once on mount
    void refreshProfile();
  }, [refreshProfile]);

  return (
    <AuthContext.Provider value={{ profile, loading, error, refreshProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

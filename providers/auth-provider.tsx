"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import authService from "@/app/appwrite/auth";
import { apiClient } from "@/lib/api-client";
import { clearToken } from "@/lib/auth-token";
import type { UserProfile } from "@/lib/models";

interface AuthContextValue {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  /** Call after sign-in, sign-up or saving the profile. */
  refreshProfile: () => Promise<void>;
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
      const account = await authService.getCurrentUser();
      setProfile(account ? await apiClient<UserProfile>("/api/users/me") : null);
      await queryClient.invalidateQueries();
    } catch (e) {
      console.error("Auth refresh error:", e);
      setError("Failed to load your profile");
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

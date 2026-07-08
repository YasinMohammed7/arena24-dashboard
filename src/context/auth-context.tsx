import React, { useEffect, useState, useCallback } from "react";
import { tokenStorage } from "../utils/auth";
import { refreshToken as refreshTokenApi } from "@/api/services/auth";
import { AuthContext, type AuthContextType, type User } from "@/hooks/use-auth";
import { getUserById } from "@/api/services/users";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const updateUserData = useCallback(async (currentUser: User) => {
    try {
      const freshUser = await getUserById(currentUser.id);
      const mappedUser: User = {
        id: freshUser.id,
        email: freshUser.email,
        name: freshUser.name,
        phone: freshUser.phone,
        createdAt: freshUser.createdAt,
        updatedAt: freshUser.updatedAt,
      };
      tokenStorage.setUserData(mappedUser);
      setUser(mappedUser);
    } catch {
      // Silent fail - stale data is acceptable
    }
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = tokenStorage.getUserData();
        const accessToken = tokenStorage.getAccessToken();

        if (userData && accessToken) {
          setUser(userData);
          // Fetch fresh user data in background
          try {
            const freshUser = await getUserById(userData.id);
            const mappedUser: User = {
              id: freshUser.id,
              email: freshUser.email,
              name: freshUser.name,
              phone: freshUser.phone,
              createdAt: freshUser.createdAt,
              updatedAt: freshUser.updatedAt,
            };
            tokenStorage.setUserData(mappedUser);
            setUser(mappedUser);
          } catch {
            // Stale data is acceptable
          }
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
        tokenStorage.clearAuth();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const safeRefresh = useCallback(async () => {
    if (refreshing) return;
    const currentRefreshToken = tokenStorage.getRefreshToken();
    if (!currentRefreshToken) return;
    try {
      setRefreshing(true);
      const tokens = await refreshTokenApi(currentRefreshToken);
      tokenStorage.setTokens(tokens.access_token, tokens.refresh_token);

      // Refresh user data after token refresh
      const storedUser = tokenStorage.getUserData();
      if (storedUser) {
        await updateUserData(storedUser);
      }
    } catch {
      tokenStorage.clearAuth();
      setUser(null);
    } finally {
      setRefreshing(false);
    }
  }, [refreshing, updateUserData]);

  useEffect(() => {
    // Set up auto refresh when authenticated
    if (!user) return;
    const FOURTEEN_MINUTES = 14 * 60 * 1000; // refresh slightly before 15m

    const intervalId = window.setInterval(() => {
      void safeRefresh();
    }, FOURTEEN_MINUTES);

    // Refresh on window focus (user returns to tab)
    const onFocus = () => {
      void safeRefresh();
    };
    window.addEventListener("focus", onFocus);

    // Refresh when network reconnects
    const onOnline = () => {
      void safeRefresh();
    };
    window.addEventListener("online", onOnline);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onOnline);
    };
  }, [user, safeRefresh]);

  const login = (userData: User, accessToken: string, refreshToken: string) => {
    tokenStorage.setTokens(accessToken, refreshToken);
    tokenStorage.setUserData(userData);
    setUser(userData);
  };

  const logout = () => {
    tokenStorage.clearAuth();
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

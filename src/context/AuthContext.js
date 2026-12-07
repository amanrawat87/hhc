"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";

const AuthContext = createContext({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
  hasPermission: () => false,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [resolvedSession, setResolvedSession] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const shouldCheckSession =
    pathname?.startsWith("/dashboard") || pathname === "/login";

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setResolvedSession(true);
    }
  }, []);

  useEffect(() => {
    if (!shouldCheckSession) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        if (cancelled) return;
        if (res.ok) {
          const data = await res.json();
          setUser(data.user || null);
        } else {
          setUser(null);
        }
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setResolvedSession(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [shouldCheckSession]);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setUser(null);
      router.push("/login");
      router.refresh();
    }
  }, [router]);

  const hasPermission = useCallback(
    (moduleKey) => {
      if (!user) return false;
      if (user.role === "super_admin") return true;
      if (!moduleKey || moduleKey === "dashboard") return true;
      return Boolean(user.permissions?.[moduleKey]);
    },
    [user]
  );

  const loading = shouldCheckSession ? !resolvedSession : false;

  return (
    <AuthContext.Provider
      value={{ user, loading, refreshUser, logout, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

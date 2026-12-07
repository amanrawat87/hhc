"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "hhc_dashboard_theme";
const THEME_EVENT = "hhc-dashboard-theme-change";

const DashboardThemeContext = createContext({
  theme: "light",
  setTheme: () => {},
});

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function subscribeTheme(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e.key || e.key === STORAGE_KEY || e.key === "theme") {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
    const legacy = window.localStorage.getItem("theme");
    if (legacy === "dark" || legacy === "light") return legacy;
  } catch {}
  return "light";
}

function getServerThemeSnapshot() {
  return "light";
}

export function ThemeProvider({ children }) {
  const pathname = usePathname();
  const isDashboardRoute = Boolean(pathname?.startsWith("/dashboard"));
  const storedTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  // Migrate and remove any legacy next-themes key so public pages never read it
  useEffect(() => {
    try {
      const legacy = window.localStorage.getItem("theme");
      if (legacy) {
        if (!window.localStorage.getItem(STORAGE_KEY)) {
          window.localStorage.setItem(
            STORAGE_KEY,
            legacy === "dark" ? "dark" : "light"
          );
        }
        window.localStorage.removeItem("theme");
        window.dispatchEvent(new Event(THEME_EVENT));
      }
    } catch {}
  }, []);

  // Only apply .dark class when inside /dashboard/**; keep public site light always
  useIsomorphicLayoutEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle(
      "dark",
      isDashboardRoute && storedTheme === "dark"
    );
  }, [isDashboardRoute, storedTheme]);

  const setTheme = useCallback((nextTheme) => {
    const resolved = nextTheme === "dark" ? "dark" : "light";
    try {
      window.localStorage.setItem(STORAGE_KEY, resolved);
      window.localStorage.removeItem("theme");
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {}
  }, []);

  return (
    <DashboardThemeContext.Provider
      value={{
        theme: isDashboardRoute ? storedTheme : "light",
        setTheme,
      }}
    >
      {children}
    </DashboardThemeContext.Provider>
  );
}

export function useDashboardTheme() {
  return useContext(DashboardThemeContext);
}

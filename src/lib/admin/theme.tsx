"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export const ADMIN_THEME_STORAGE_KEY = "admin-theme";

export type AdminThemeChoice = "light" | "dark" | "system";
export type AdminThemeResolved = "light" | "dark";

type AdminThemeContextValue = {
  theme: AdminThemeChoice;
  setTheme: (theme: AdminThemeChoice) => void;
  resolvedTheme: AdminThemeResolved;
  mounted: boolean;
};

const AdminThemeContext = createContext<AdminThemeContextValue | null>(null);

function readStoredTheme(): AdminThemeChoice {
  try {
    const stored = localStorage.getItem(ADMIN_THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") {
      return stored;
    }
  } catch {
    /* localStorage indisponibil */
  }
  return "system";
}

function resolveTheme(choice: AdminThemeChoice): AdminThemeResolved {
  if (choice === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return choice;
}

function applyResolvedTheme(resolved: AdminThemeResolved) {
  const html = document.documentElement;
  html.classList.remove("light", "dark");
  html.classList.add(resolved);
  html.style.colorScheme = resolved;
}

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<AdminThemeChoice>("system");
  const [resolvedTheme, setResolvedTheme] = useState<AdminThemeResolved>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const initial = readStoredTheme();
    const resolved = resolveTheme(initial);
    setThemeState(initial);
    setResolvedTheme(resolved);
    applyResolvedTheme(resolved);
    setMounted(true);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (readStoredTheme() !== "system") return;
      const next = resolveTheme("system");
      setResolvedTheme(next);
      applyResolvedTheme(next);
    };
    media.addEventListener("change", onSystemChange);

    return () => {
      media.removeEventListener("change", onSystemChange);
      const html = document.documentElement;
      html.classList.remove("dark", "light");
      html.style.removeProperty("color-scheme");
    };
  }, []);

  const setTheme = useCallback((next: AdminThemeChoice) => {
    try {
      localStorage.setItem(ADMIN_THEME_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    const resolved = resolveTheme(next);
    setThemeState(next);
    setResolvedTheme(resolved);
    applyResolvedTheme(resolved);
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, resolvedTheme, mounted }),
    [theme, setTheme, resolvedTheme, mounted],
  );

  return (
    <AdminThemeContext.Provider value={value}>{children}</AdminThemeContext.Provider>
  );
}

export function useAdminTheme(): AdminThemeContextValue {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) {
    throw new Error("useAdminTheme must be used within AdminThemeProvider");
  }
  return ctx;
}

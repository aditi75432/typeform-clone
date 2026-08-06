'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export type ColorMode = 'light' | 'dark';

export interface FormTheme {
  colorMode: ColorMode;
  backgroundColor: string;
  fontFamily: string;
  buttonColor: string;
  questionColor: string;
}

export const DEFAULT_THEME: FormTheme = {
  colorMode: 'light',
  backgroundColor: '#ffffff',
  fontFamily: 'Inter',
  buttonColor: '#2563eb',
  questionColor: '#111827',
};

// ─── App-wide dark mode ───────────────────────────────────────────────────────

interface AppThemeCtx {
  isDark: boolean;
  toggle: () => void;
}

const AppThemeContext = createContext<AppThemeCtx>({ isDark: false, toggle: () => {} });

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  // Read saved preference on mount
  useEffect(() => {
    const saved = localStorage.getItem('tf_dark_mode');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = saved !== null ? saved === 'true' : prefersDark;
    setIsDark(dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, []);

  const toggle = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
      localStorage.setItem('tf_dark_mode', String(next));
      return next;
    });
  }, []);

  return (
    <AppThemeContext.Provider value={{ isDark, toggle }}>
      {children}
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(AppThemeContext);
}

// ─── Per-form theme (builder / respondent flow) ───────────────────────────────

interface FormThemeCtx {
  theme: FormTheme;
  setTheme: (t: Partial<FormTheme>) => void;
}

const FormThemeContext = createContext<FormThemeCtx>({
  theme: DEFAULT_THEME,
  setTheme: () => {},
});

export function FormThemeProvider({
  children,
  initialTheme,
}: {
  children: React.ReactNode;
  initialTheme?: Partial<FormTheme>;
}) {
  const [theme, setThemeState] = useState<FormTheme>({
    ...DEFAULT_THEME,
    ...initialTheme,
  });

  const setTheme = useCallback((updates: Partial<FormTheme>) => {
    setThemeState((prev) => ({ ...prev, ...updates }));
  }, []);

  return (
    <FormThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </FormThemeContext.Provider>
  );
}

export function useFormTheme() {
  return useContext(FormThemeContext);
}

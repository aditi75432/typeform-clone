// frontend/src/components/ThemeToggle.tsx
'use client';

import { Moon, Sun } from 'lucide-react';
import { useDarkMode } from '@/hooks/useDarkMode';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { isDark, toggle } = useDarkMode();

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`p-2 rounded-md transition-colors hover:bg-[var(--bg-muted)] text-[var(--text-muted)] hover:text-[var(--text)] ${className}`}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

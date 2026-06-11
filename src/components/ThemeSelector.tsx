import React from 'react';
import { Check, Moon, Sun } from 'lucide-react';
import { useAppTheme } from '../store/ThemeContext';
import type { AppTheme } from '../store/ThemeContext';

const THEMES: { id: AppTheme; name: string; description: string; icon: React.ReactNode }[] = [
  {
    id: 'dark',
    name: 'Dark',
    description: 'Deep slate surfaces with soft contrast.',
    icon: <Moon size={18} />,
  },
  {
    id: 'light',
    name: 'Light',
    description: 'Clean canvas with crisp readable cards.',
    icon: <Sun size={18} />,
  },
];

export const ThemeSelector: React.FC = () => {
  const { theme, setTheme } = useAppTheme();

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {THEMES.map((item) => {
        const isActive = theme === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setTheme(item.id)}
            className={`surface-card flex items-center justify-between rounded-2xl p-4 text-left transition-colors ${
              isActive ? 'border-[var(--brand)] bg-[var(--brand-muted)]' : 'hover:border-[var(--border-strong)]'
            }`}
          >
            <span className="flex items-center gap-3">
              <span className={`rounded-xl border p-2 ${isActive ? 'border-[var(--brand)] text-[var(--brand)]' : 'border-[var(--border-color)] text-[var(--text-secondary)]'}`}>
                {item.icon}
              </span>
              <span>
                <span className="block text-sm font-semibold text-[var(--text-primary)]">{item.name}</span>
                <span className="block text-xs text-[var(--text-secondary)]">{item.description}</span>
              </span>
            </span>
            {isActive ? <Check size={18} className="text-[var(--brand)]" /> : null}
          </button>
        );
      })}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Menu,
  Moon,
  Receipt,
  RefreshCw,
  Scissors,
  Settings,
  Sun,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppTheme } from '../store/ThemeContext';

export type Page =
  | 'dash'
  | 'expenses'
  | 'budgets'
  | 'settings'
  | 'coach'
  | 'goals'
  | 'subscriptions'
  | 'splitter'
  | 'timeline';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: Page;
  onPageChange: (page: Page) => void;
}

const navItems = [
  { id: 'dash', label: 'Overview', icon: <LayoutDashboard size={20} /> },
  { id: 'expenses', label: 'Transactions', icon: <Receipt size={20} /> },
  { id: 'budgets', label: 'Budgets', icon: <Wallet size={20} /> },
  { id: 'goals', label: 'Goals', icon: <Target size={20} /> },
  { id: 'subscriptions', label: 'Subscriptions', icon: <RefreshCw size={20} /> },
  { id: 'splitter', label: 'Bill Splitter', icon: <Scissors size={20} /> },
  { id: 'coach', label: 'Coach', icon: <Bot size={20} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
] satisfies { id: Page; label: string; icon: React.ReactNode }[];

export const Layout: React.FC<LayoutProps> = ({ children, currentPage, onPageChange }) => {
  const { theme, toggleTheme } = useAppTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    return localStorage.getItem('expenso-sidebar-collapsed') !== 'true';
  });

  const toggleSidebar = () => {
    const nextOpen = !isSidebarOpen;
    setIsSidebarOpen(nextOpen);
    localStorage.setItem('expenso-sidebar-collapsed', String(!nextOpen));
  };

  const navigate = (page: Page) => {
    onPageChange(page);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg-color)] text-[var(--text-primary)] md:flex-row">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,var(--brand-glow),transparent_30rem)]" />

      <div className="sticky top-0 z-50 flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--surface)] px-4 py-3 backdrop-blur-xl md:hidden">
        <BrandMark compact />
        <button
          type="button"
          onClick={() => setIsSidebarOpen((value) => !value)}
          className="rounded-xl border border-[var(--border-color)] p-2 text-[var(--text-secondary)]"
          aria-label="Toggle navigation"
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {!isSidebarOpen ? (
        <button
          type="button"
          onClick={toggleSidebar}
          className="fixed left-0 top-1/2 z-[60] hidden -translate-y-1/2 rounded-r-xl border border-l-0 border-[var(--border-color)] bg-[var(--surface)] p-2 text-[var(--text-secondary)] shadow-lg md:flex"
          aria-label="Expand sidebar"
        >
          <ChevronRight size={18} />
        </button>
      ) : null}

      <nav
        className={`fixed inset-y-0 left-0 z-40 flex border-r border-[var(--border-color)] bg-[var(--surface)] backdrop-blur-xl transition-[width,transform] duration-200 ease-out md:sticky md:top-0 md:h-screen ${
          isSidebarOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full md:w-[76px] md:translate-x-0'
        }`}
      >
        <div className={`flex h-full min-w-[76px] flex-1 flex-col overflow-hidden px-3 py-5 ${isSidebarOpen ? 'w-72' : 'w-[76px]'}`}>
          <div className={`mb-8 hidden items-center md:flex ${isSidebarOpen ? 'justify-between px-2' : 'justify-center'}`}>
            {isSidebarOpen ? <BrandMark /> : <BrandIcon />}
            <button
              type="button"
              onClick={toggleSidebar}
              className="rounded-xl p-2 text-[var(--text-muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text-primary)]"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft size={18} />
            </button>
          </div>

          <div className="mt-16 flex-1 space-y-1 overflow-y-auto pr-1 md:mt-0">
            {navItems.map((item) => (
              <NavItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                active={currentPage === item.id || (item.id === 'expenses' && currentPage === 'timeline')}
                expanded={isSidebarOpen}
                onClick={() => navigate(item.id)}
              />
            ))}
          </div>

          <div className="border-t border-[var(--border-color)] pt-3">
            <button
              type="button"
              onClick={toggleTheme}
              className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-soft)] hover:text-[var(--text-primary)] ${
                isSidebarOpen ? '' : 'justify-center'
              }`}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              {isSidebarOpen ? <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span> : null}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isSidebarOpen ? (
          <motion.button
            type="button"
            className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm md:hidden"
            onClick={() => setIsSidebarOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close navigation"
          />
        ) : null}
      </AnimatePresence>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 md:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

const BrandIcon: React.FC = () => (
  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand-muted)] text-[var(--brand)]">
    <Wallet size={21} />
  </div>
);

const BrandMark: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-3">
    <BrandIcon />
    {!compact ? (
      <div>
        <div className="text-base font-semibold tracking-tight">Expenso</div>
        <div className="text-xs text-[var(--text-muted)]">Private finance tracker</div>
      </div>
    ) : (
      <span className="text-base font-semibold tracking-tight">Expenso</span>
    )}
  </div>
);

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  expanded: boolean;
}> = ({ icon, label, active, onClick, expanded }) => (
  <button
    type="button"
    onClick={onClick}
    className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition-colors ${
      expanded ? '' : 'justify-center'
    } ${
      active
        ? 'border border-[var(--border-strong)] bg-[var(--surface-soft)] text-[var(--text-primary)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-soft)] hover:text-[var(--text-primary)]'
    }`}
  >
    <span className={active ? 'text-[var(--brand)]' : 'text-current'}>{icon}</span>
    {expanded ? <span className="whitespace-nowrap">{label}</span> : null}
  </button>
);

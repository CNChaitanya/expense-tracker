import React, { useState, useEffect, useRef } from 'react';
import type { Page } from './Layout';

interface Props {
  onClose: () => void;
  onNavigate: (page: Page) => void;
  onOpenAdd: () => void;
}

const ACTIONS: { id: string; label: string; shortcut: string; action: (props: Props) => void }[] = [
  { id: 'add', label: 'Add transaction', shortcut: '⌘ E', action: (p) => { p.onOpenAdd(); p.onClose(); } },
  { id: 'transactions', label: 'Open transactions', shortcut: '⌘ T', action: (p) => { p.onNavigate('expenses'); p.onClose(); } },
  { id: 'reports', label: 'Review budgets', shortcut: '⌘ R', action: (p) => { p.onNavigate('budgets'); p.onClose(); } },
  { id: 'coach', label: 'Ask AI coach', shortcut: '⌘ J', action: (p) => { p.onNavigate('coach'); p.onClose(); } },
  { id: 'budgets', label: 'View budgets', shortcut: '', action: (p) => { p.onNavigate('budgets'); p.onClose(); } },
  { id: 'goals', label: 'Check goals', shortcut: '', action: (p) => { p.onNavigate('goals'); p.onClose(); } },
  { id: 'overview', label: 'Go to overview', shortcut: '', action: (p) => { p.onNavigate('dash'); p.onClose(); } },
  { id: 'settings', label: 'Open settings', shortcut: '', action: (p) => { p.onNavigate('settings'); p.onClose(); } },
];

export const CommandPalette: React.FC<Props> = (props) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = ACTIONS.filter(a =>
    a.label.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      filtered[selectedIndex].action(props);
    } else if (e.key === 'Escape') {
      props.onClose();
    }
  };

  return (
    <>
      <div className="command-overlay" onClick={props.onClose} />
      <div className="command-box" onKeyDown={handleKeyDown}>
        <input
          ref={inputRef}
          placeholder="Search transactions or run an action..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {filtered.map((item, i) => (
          <div
            key={item.id}
            className={`command-item ${i === selectedIndex ? 'selected' : ''}`}
            onClick={() => item.action(props)}
            onMouseEnter={() => setSelectedIndex(i)}
          >
            {item.label}
            {item.shortcut && <span>{item.shortcut}</span>}
          </div>
        ))}
      </div>

      <style>{`
        .command-overlay {
          position: fixed; inset: 0; z-index: 110;
          display: grid; place-items: start center; padding-top: 12vh;
          background: rgba(23,21,28,.28);
          backdrop-filter: blur(13px);
          -webkit-backdrop-filter: blur(13px);
        }
        .command-box {
          position: fixed; top: 12vh; left: 50%; transform: translateX(-50%);
          z-index: 111;
          width: min(720px, calc(100% - 30px));
          border-radius: 30px; overflow: hidden;
          background: rgba(255,255,255,.92);
          border: 1px solid rgba(255,255,255,.96);
          box-shadow: 0 44px 110px rgba(38,31,58,.22);
        }
        [data-theme='dark'] .command-box {
          background: rgba(30,27,40,.92);
          border: 1px solid rgba(255,255,255,.10);
        }
        .command-box input {
          border: 0; background: white;
          border-bottom: 1px solid rgba(23,21,28,.07);
          border-radius: 0; padding: 24px;
          font-size: 20px; width: 100%; outline: 0;
          color: var(--ink);
        }
        [data-theme='dark'] .command-box input {
          background: rgba(30,27,40,.80);
          border-bottom: 1px solid rgba(255,255,255,.07);
        }
        .command-item {
          display: flex; justify-content: space-between;
          padding: 18px 22px;
          border-bottom: 1px solid rgba(23,21,28,.06);
          font-weight: 900; cursor: pointer;
        }
        .command-item:hover, .command-item.selected { background: #f8f3eb; }
        [data-theme='dark'] .command-item:hover, [data-theme='dark'] .command-item.selected {
          background: rgba(255,255,255,.06);
        }
        .command-item span { color: var(--muted); }
      `}</style>
    </>
  );
};

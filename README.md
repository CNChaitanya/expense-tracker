# Expenso

Expenso is a local-first expense tracker for private, polished financial
management. It keeps transaction data on the user's device with browser SQLite,
then presents spending, budgets, goals, and recurring costs in a calm SaaS-style
interface.

![Version](https://img.shields.io/badge/version-1.1.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Tech Stack](https://img.shields.io/badge/stack-React%20%7C%20Vite%20%7C%20SQLite-slate.svg)

## Features

- Local SQLite database in the browser through `sql.js`.
- IndexedDB persistence through `localforage`.
- Expense and income transaction tracking.
- Budget monitoring, category charts, trend charts, and heatmaps.
- CSV/JSON export plus CSV and bank-text import flows.
- Savings goals, subscriptions, bill splitting, and global search.
- Light and dark themes with stable, minimal transitions.

## Tech Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- SQLite WASM + Drizzle ORM
- Recharts
- Framer Motion for restrained transitions
- GitLab CI/CD and GitLab Pages deployment

## Getting Started

```bash
npm install
npm run dev
```

Build and verify:

```bash
npm run lint
npm run typecheck
npm run build
```

## Project Structure

```text
src/
├── components/      # UI components, charts, forms, settings
├── db/              # SQLite schema and client setup
├── hooks/           # Database, expenses, budgets, shortcuts
├── lib/             # Currency, import/export, animations, sounds
├── pages/           # Goals, subscriptions, timeline, login
├── store/           # Theme context
└── App.tsx          # Main shell and page routing
```

## Keyboard Shortcuts

- `1` / `2` / `3` / `4`: Navigate primary pages
- `N` or `+`: Open the transaction drawer
- `Ctrl + K`: Open global search
- `Esc`: Close open overlays

## License

MIT

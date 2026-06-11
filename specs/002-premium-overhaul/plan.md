# Implementation Plan: Expenso Premium Simplification

## Scope

The refactor focuses on visual architecture and interaction quality. It does
not change the SQLite schema or core transaction persistence.

## File Areas

- `src/store/ThemeContext.tsx`: reduce theme state to `dark | light`.
- `src/index.css`: replace theme tokens and remove looping visual effects.
- `src/components/Layout.tsx`: rebuild the shell with stable navigation.
- `src/components/ExpenseForm.tsx`: replace center modal with drawer/sheet.
- `src/components/Settings.tsx`: simplify appearance settings.
- `src/pages/Login.tsx`: apply the Expenso brand and static background.
- `index.html`, `README.md`, exports, and AI prompt copy: update branding.

## Verification

```bash
npm run lint
npm run typecheck
npm run build
```

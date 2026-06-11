# Feature Specification: Expenso Premium Simplification

## Goal

Reframe the app as **Expenso**: a clean, premium, local-first expense tracker
with stable layouts, restrained transitions, and a two-theme system.

## Requirements

- Rebrand visible application text from Expenso's previous identity to Expenso.
- Support exactly two themes: `dark` as default and `light` as alternate.
- Remove decorative background effects, cursor glow effects, looping letter
  animations, and theme-specific gimmicks.
- Use neutral slate surfaces, low-opacity borders, soft shadows, and readable
  typography.
- Replace the transaction modal with a desktop right-side drawer and mobile
  bottom sheet.
- Use a segmented transaction type control for Expense/Income.
- Use icon-based category and payment controls instead of emoji-heavy controls.
- Keep local-first storage and existing financial data model intact.

## Success Criteria

- The application loads with a calm dark theme by default.
- Light/dark state stays consistent across the shell, settings, forms, and login.
- The transaction form opens as a drawer/sheet and keeps the save action anchored.
- Existing transaction CRUD continues to work.
- `npm run lint`, `npm run typecheck`, and `npm run build` pass.

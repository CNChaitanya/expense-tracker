# Research: Expenso Premium Simplification

## Decisions

- Use a two-theme model to reduce visual drift and testing surface area.
- Keep colors in CSS variables so Tailwind utilities can reference stable
  product tokens.
- Prefer static depth, borders, and typography over decorative motion.
- Use Framer Motion only for short overlay and page transitions.
- Keep SQLite/IndexedDB persistence unchanged and migrate old storage keys
  where needed.

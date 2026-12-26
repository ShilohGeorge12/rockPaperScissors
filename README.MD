# Rock Paper Scissors - Frontend

React + TypeScript + Vite client for the Rock Paper Scissors game. It talks to the
Express/Socket.IO backend in `../backend`.

See the [project README](../README.md) for the full overview, features, and how the
two packages fit together.

## Tech

- React 18, React Router 7
- Vite 7 + `@vitejs/plugin-react-swc`
- Tailwind CSS (CSS-variable driven theming; blue glassmorphic dark/light themes)
- framer-motion (animations, honoring `prefers-reduced-motion`)
- socket.io-client (multiplayer), react-toastify (notifications)

## Getting started

```bash
npm install
cp .env.example .env   # VITE_API_URL defaults to http://localhost:5000/api
npm run dev            # http://localhost:8078
```

## Scripts

- `npm run dev` - start the dev server
- `npm run build` - typecheck then build for production
- `npm run lint` - ESLint (enforced in CI with `--max-warnings 0`)
- `npm run preview` - preview the production build

## Structure

- `src/pages/` - route screens (landing, game, time-attack, multiplayer, tournament, achievements, auth)
- `src/components/` - UI building blocks (round, result, settings, gameMenu, save/load, etc.)
- `src/context/` - game state (reducer); side-effects live in `src/hooks/`
- `src/service/` - typed API clients over a shared `apiClient`
- `src/engine/aiEngine.ts` - the CPU opponent logic
- `src/types/` - shared domain + API types

## Credits

Original game by Shiloh George. Built with React, TypeScript and Tailwind CSS.

# End-to-end tests (Playwright)

These specs drive the real app in a real browser against a **real backend**
wired to an **isolated local MongoDB**. No live database or credentials are
ever used.

## What the harness does

`e2e/global-setup.ts` runs once before the suite:

1. Boots a throwaway local MongoDB (`mongodb-memory-server`, a real `mongod`
   process, separate from any Atlas database).
2. Starts the Express backend (`backend/`) on port **5055**, pointed at that
   database via `DATABASE_URL`, with a test `JWT_SECRET` and `NODE_ENV=test`.
3. Starts the Vite frontend on port **8079**, pointed at the backend via
   `VITE_API_URL`.
4. Waits for both to be reachable, then returns a teardown that stops all three.

Ports 5055/8079 are used so the suite does not collide with the normal dev
servers (5000/8078). You can run `npm run dev` in both packages at the same time.

## Running

```bash
cd frontend
npm run test:e2e           # headless run
npm run test:e2e:ui        # interactive UI mode
npm run test:e2e:report    # open the last HTML report
```

First run only, install the browser binary:

```bash
npx playwright install chromium
```

## Coverage

| Spec | What it checks |
| --- | --- |
| `guest-game.spec.ts` | Guest plays a round, difficulty picker, rules modal, settings drawer |
| `time-attack.spec.ts` | Start a run, a move registers, back to menu |
| `navigation.spec.ts` | Every route mounts with its landmark and no uncaught errors |
| `responsive.spec.ts` | No horizontal page overflow at 375px on every route |
| `auth.spec.ts` | Register, login, and wrong-password rejection against the real backend |

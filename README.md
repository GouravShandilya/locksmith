# locksmith

Smart locker rental dashboard. It is a frontend-only project, there is no server: all data is
generated in the browser and kept in `localStorage`, so you can break things and reset them.

There are three roles, each with its own workspace:

- **Customer**: browse buildings, pick a plan, check out, open a locker, generate a one-time code, see invoices
- **Manager**: subscribers and door activity for their building
- **Admin**: dashboard with charts, buildings, managers, locker banks, users and payments

The login page has "Continue as ..." buttons so you don't need an account.

## Stack

React 19, TypeScript (strict), Vite, Tailwind CSS 4, React Router 7, TanStack Query, Zustand,
react-hook-form + Zod, Recharts.

## Running it

```bash
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run lint`, `npm run format`.

## How it is put together

```
src/
  api/          fake backend: seed data, "database", request functions, lock simulator
  app/          router, route guards, nav config, query client
  components/   ui primitives (button, table, modal...) and shared pieces
  features/     one folder per area: landing, auth, customer, billing, admin, manager
  hooks/        small hooks
  layouts/      app shell with the role based sidebar
  stores/       auth, theme and toast state
  types/        domain types and form schemas
```

The `api` folder has the same shape a real client would have (async functions with latency and
errors), so swapping it for real HTTP calls would only touch that folder. Locker doors are driven by
`api/lockSimulator.ts`, which stands in for the socket connection to the hardware: a request goes
`opening` and then `open` (or times out now and then), and the door locks itself again after a few seconds.

If you deploy it as a static site, configure an SPA fallback so deep links resolve to `index.html`.

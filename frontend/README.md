# DentFlow — clinic dashboard (frontend)

Next.js (App Router) + TypeScript strict + Tailwind v4. It talks to the Express backend in `../backend`.

## Run it

```bash
cd frontend
cp .env.example .env.local      # BACKEND_URL=http://localhost:3000
npm install
npm run dev                     # http://localhost:3001  (backend on :3000)
```

Other scripts: `npm test` (Vitest), `npm run typecheck`, `npm run lint`, `npm run build`.

The browser only talks to this app. `next.config.ts` rewrites `/api/*` to `BACKEND_URL`, so there is
**no CORS** to configure and the backend URL lives in one place.

## Architecture

Feature-based, with the layers inside each feature. Dependencies point inward:
`presentation -> application -> domain <- infrastructure`.

```
src/
├── app/                      routing only: thin pages, layouts, route groups
│   ├── (marketing)/          landing + pricing
│   ├── (auth)/               login, signup
│   └── (app)/                the clinic dashboard (behind <RequireAuth>)
├── features/<feature>/
│   ├── domain/               types, Zod schemas, business rules. No React, no fetch.
│   ├── application/          use cases (only where there is real logic)
│   ├── infrastructure/       repositories: the ONLY code that knows URLs
│   └── presentation/         React hooks (TanStack Query) and components
├── shared/                   ui kit, shell, format helpers (no business knowledge)
└── lib/http/                 fetch client, error mapping, token store
```

Features: `auth`, `patients`, `doctors`, `appointments`, `clinical` (medical record, teeth),
`treatment-plans`, `billing` (invoices, payments), `clinic` (settings).

Principles actually applied (not decorative):
- **Dependency inversion**: use cases and hooks depend on `XRepository` interfaces. `bookAppointment`
  and `SessionService` are tested with fakes and never touch the network.
- **Server state** lives in TanStack Query; auth/session in one provider. No Redux: there is no
  client-global state that justifies it (YAGNI).
- **Validation**: Zod schemas mirror backend rules (3-char initials, 72-byte passwords, reference
  required for card payments...). The backend stays the authority and its `{message}` is shown.
- **Client boundary**: marketing and auth pages are server components with small client islands. The
  dashboard pages are client components on purpose: the access token lives in memory, so the server
  cannot render them for a logged-in user.
- **Permissions in the UI are UX, not security**: `can(role, permission)` hides buttons; the server
  answers 403 regardless.

## Things worth knowing

- **Auth**: access token in memory (15 min), refresh token in `localStorage`. Refresh tokens rotate
  and reuse kills the session, so refreshes are **single-flight** per tab and serialized across tabs
  with the Web Locks API (`lib/http/client.ts`, covered by tests).
- **Money**: invoices/payments are integer cents; treatment plans use decimal units. Formatting and
  parsing live in `shared/utils/format.ts`. Derived values (status, balance) are never recalculated.
- **Dates**: date-only fields are shown from their first 10 characters (no timezone drift); "today"
  is computed in `Asia/Beirut`.
- **402**: when the trial/subscription is over `me.writable` is false: a banner explains it and write
  buttons are hidden.

## Known backend gaps this frontend works around (tell the backend owner)

1. **CORS** allows only `Content-Type, Authorization` headers; `x-clinic-id` is not allowed. Irrelevant
   here thanks to the `/api` rewrite, but any other browser client would be blocked.
2. **No clinic-wide appointments endpoint.** The dashboard and day view merge every doctor's list.
3. **No way to list or invite staff**, so a doctor profile can only be created for yourself.
4. `TreatmentPlan.paidAmount` and `Patient.balance` are not computed yet; the UI does not show them.

## Not built yet

Online payments (Whish), patient-facing link/PDF, password reset, staff invites, Arabic/RTL (open
decision F1 in `DentFlowGuideLine/FRONTEND_PLAN.md`; physical `left/right` utilities are used today),
Playwright suite in CI.

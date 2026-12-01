# DentFlow frontend — mocked endpoints & schema gaps

All mocks are implemented as Next.js Route Handlers under `src/app/api/*` backed by `src/lib/mock/store.ts`. Swap each handler to proxy the real API by changing the typed client only when the backend is ready.

## Mocked REST endpoints

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/auth/signup` | Returns demo owner session; does not persist signup payload |
| POST | `/api/auth/login` | Cookie session `df_session` |
| POST | `/api/auth/logout` | Clears session cookie |
| GET | `/api/me` | User + memberships |
| POST | `/api/me/clinic` | Active clinic switcher |
| GET | `/api/dashboard/summary` | Dashboard tiles + schedule |
| GET/POST/PATCH/DELETE | `/api/patients`, `/api/patients/:id` | List pagination, soft delete |
| GET/PUT | `/api/patients/:id/medical-record` | Medical record upsert |
| GET | `/api/patients/:id/teeth`, PUT `.../teeth/:num` | Odontogram |
| GET | `/api/patients/:id/invoices`, `/api/patients/:id/treatment-plans` | Patient-scoped lists |
| GET/POST/PATCH/DELETE | `/api/appointments`, `/api/appointments/:id` | 409 on doctor conflict |
| POST | `/api/appointments/conflict` | Client-side conflict check |
| GET/POST | `/api/appointments/:id/notes` | Visit log |
| GET/POST/PATCH | `/api/treatment-plans`, stages PATCH | One active plan rule (409) |
| GET/POST | `/api/invoices`, POST `.../payments` | Derived invoice status |
| GET | `/api/invoices` | Clinic-wide filterable list |
| GET/POST | `/api/team` | POST returns 501 (invite not implemented) |
| GET/PATCH | `/api/clinic` | No logo multipart upload |
| GET/POST | `/api/locations` | DELETE location route not added (mock gap) |
| GET | `/api/plans` | Catalog |
| GET/PATCH | `/api/subscription` | Plan change |

## Not implemented in mock (UI placeholder only)

- `POST /api/auth/forgot-password`
- `PATCH /api/invoices/:id/void` (void status in UI only partially wired)
- Full `POST /api/team` doctor/staff create flows
- `DELETE /api/locations/:id`
- Real signup persistence (multi-step wizard posts to mock signup)

## Schema / product gaps spotted

- No `whish` payment method enum value (per spec, intentionally omitted).
- No doctor availability / working hours table (conflict uses confirmed appointments only).
- No patient accounts or public booking API.
- Logo stored as URL only; upload pipeline missing.
- `balance`, `last_visit`, `total_visits`, invoice `status` are mock-derived — must stay read-only in forms when wired to API.

## Wiring real backend

1. Point `src/lib/api/http.ts` at `process.env.NEXT_PUBLIC_API_URL` when set.
2. Replace Route Handler bodies with `fetch` to the backend or delete handlers and call external API directly from the client (preferred: BFF handlers for cookies).
3. Remove `src/lib/mock/store.ts` usage from handlers one domain at a time.
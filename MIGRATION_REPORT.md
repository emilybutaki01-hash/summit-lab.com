# Frontend architecture migration report

## Backend endpoint integration audit — 2026-12-04

### Already integrated and retained
- Auth: CSRF, login, refresh, logout, logout-all, current profile, change-password.
- Public consulting, training, blog, gallery, and public survey catalogue/detail flows.
- Admin blog, consulting, training, survey, and visitor analytics screens and existing permission guards.
- Public website routes remain login-free; admin routes remain wrapped in `RequireAuth` and relevant `RequirePermission` guards.

### Corrected or added
- Survey administration now uses `/api/v1/admin/surveys` for list/get/create/update/publish/close/delete/submissions/analytics/calendar/template operations instead of nonexistent `/api/v1/surveys` routes.
- Public surveys now use `/api/v1/public/surveys/{slug}` and `/api/v1/public/surveys/{slug}/submissions`, with public request authentication refresh/session handling disabled.
- Visitor tracking now uses the actual public `POST /api/v1/public/visitors/events` contract. Admin visitor analytics now uses `GET /admin/visitors/summary` and `GET /admin/visitors/events`.
- User administration status, unlock, role assignment, and role removal methods now use backend methods/body contracts.
- Role activation/deactivation and permission add/remove operations now use backend methods.
- Auth service now exposes session status, active sessions, session revoke, forgot-password, and reset-password endpoints.
- Consulting service methods now use request bodies for enquiry updates and milestone/deliverable/note operations, and expose the backend category CRUD endpoints.
- Training service now exposes public categories, programmes, upcoming sessions, registrations, enquiries, and the corresponding admin session/enrolment/enquiry operations.
- Public survey catalog now reads the backend page envelope and builds public links from published survey slugs.

### Remaining API exposure gaps
- The supplied backend exposes no eligibility endpoint for public surveys. The frontend no longer calls a nonexistent eligibility route.
- The supplied backend exposes no questionnaire-version, questionnaire-edit, or survey scheduling/distribution-link endpoints in `AdminSurveyController`. Those legacy UI actions are not claimed as integrations.
- The backend has no dedicated milestone-completion endpoint; milestone completion must use the existing milestone update operation with a completed request body.
- No live backend process was available during this workspace pass, so HTTP integration was verified by contract tests and build/type-check rather than a running Spring Boot instance.

### Verification
- `npm run typecheck`: passed.
- `npm test`: 20 test files passed, 61 tests passed.
- `npm run build`: passed. Vite emitted only its existing large-chunk warning.

## Outcome

Restructured the existing Vite + React + TypeScript frontend into a single `src/` application with separately composed public website and admin-console routes. Existing auth, survey, user, and role API service contracts remain in place. No Spring Boot/backend files or schemas were changed.

## Source moves

| Previous location | New location / treatment |
| --- | --- |
| `src/main.tsx`, `src/App.tsx` | `src/app/main.tsx`, `src/app/App.tsx` |
| `components/providers.tsx` | `src/app/providers/AppProviders.tsx` |
| Root `app/globals.css` | `src/styles/globals.css`, with token/base styles in `variables.css` and `theme.css` |
| `components/layout/` | `src/admin/layouts/`; added `AdminLayout.tsx` |
| `components/ui/`, `components/shared/` | `src/shared/components/` |
| `features/auth/` | `src/features/auth/` |
| Follow-up: dashboard home page | `src/admin/pages/DashboardPage.tsx` |
| Follow-up: dashboard presentation components and sample data | `src/admin/components/dashboard/` |
| `features/survey/` | `src/features/surveys/`; screens moved to `pages/` |
| `features/admin/api/admin-service.ts` | Split into `src/features/users/api/users-service.ts` and `src/features/roles/api/roles-service.ts`, preserving each existing request |
| `lib/api/` | `src/services/api/` |
| `lib/config.ts` | Split into `src/config/env.ts`, `app.config.ts`, and `api.config.ts` |
| `lib/format.ts`, `lib/utils.ts`, `hooks/use-mobile.ts` | `src/shared/utils/` and `src/shared/hooks/` |
| No prior website pages | Added a concise corporate homepage and public survey catalog under `src/website/`; the catalog calls the pre-existing public-list service |
| Follow-up: admin header/sidebar | `src/admin/layouts/AdminHeader.tsx` and `AdminSidebar.tsx` |
| Follow-up: shared brand mark, form primitives, table primitive | `src/shared/components/branding/`, `forms/`, and `tables/`; remaining primitives stay in `ui/` |
| Follow-up: corporate homepage sections | `src/website/sections/HeroSection.tsx` and `ServicesSection.tsx`, composed by `CorporateHomePage.tsx`; reusable capability card is in `website/components/` |

## Removed or retained

- Removed the stale `pnpm-lock.yaml` and `pnpm-workspace.yaml`; retained `package-lock.json` and standardized the package metadata on npm.
- Removed the vacuous `src/example.test.ts` placeholder and generated `.next/` output. Empty legacy source directories were removed after their files were moved.
- Removed no package dependencies: every declared dependency remains in `package.json`; the stale pnpm lockfile had unrelated Next-related records, but Next was not a declared dependency.
- Kept `components.json` and updated its aliases/CSS path for the Vite source tree. No public assets were removed; favicon assets remain in `public/`.

## Architecture and behavior decisions

- One Vite entry point remains: `index.html` loads `src/app/main.tsx`.
- Website and admin route tables and layouts are separate; both use shared UI and the existing app-wide auth provider.
- `/` now opens the requested public corporate homepage. Admin access stays at `/login` and `/dashboard`; all existing admin and public-survey paths remain defined.
- The admin dashboard page and its existing presentation/data files now live under `src/admin/`; no dashboard components or data files were removed.
- The corporate homepage is composed from two focused sections and one reusable capability card; no additional pages or duplicate survey flow were introduced.
- Shared primitives are grouped into `ui/`, `forms/`, `tables/`, `feedback/`, and `branding/`; their imports were updated.
- Route pages are lazy-loaded. Vite and TypeScript resolve `@/` to `src/`.
- Permission identifiers are centralized without changing their values or bypass behavior. `SUPER_ADMIN` and the existing `ADMIN` UI bypass remain intact.
- The frontend permission hook uses the existing current-user `roles`/`permissions`; there is no backend authorization source in this workspace to verify exact parity. The existing bypass logic was not changed.
- The single API client still applies the existing `/api/v1` prefix, credentials, CSRF behavior, refresh flow, response envelope handling, and auth error handling. Survey and auth request contracts were not changed.
- Existing survey-answer state was given an explicit local TypeScript shape to resolve baseline `tsc` errors; the submitted object shape is unchanged. Fixed a pre-existing `.toLower()` typo in survey detail formatting.

## Backend contract inventory

Paths below are relative to `/api/v1`.

| Service | Methods and paths |
| --- | --- |
| Auth | `GET /auth/csrf`; `POST /auth/login`; `GET /auth/me`; `POST /auth/change-password`; `POST /auth/refresh`; `POST /auth/logout`; `POST /auth/logout-all` |
| Users | `GET /admin/users`; `GET /admin/users/{id}`; `POST /admin/users`; `PUT /admin/users/{id}`; `PATCH /admin/users/{id}/status` with `enabled` query; `PATCH /admin/users/{id}/unlock`; `PUT /admin/users/{id}/roles` |
| Roles/permissions | `GET /admin/roles`; `GET /admin/roles/{id}`; `POST /admin/roles`; `PUT /admin/roles/{id}`; `DELETE /admin/roles/{id}`; `PUT /admin/roles/{id}/permissions`; `GET /admin/permissions` |
| Surveys | `GET /surveys/dashboard`; `GET /surveys`; `GET /surveys/{surveyId}`; `POST /surveys`; `PUT /surveys/{surveyId}`; `POST /surveys/{surveyId}/workflow/{action}`; `PUT /surveys/{surveyId}/schedule`; `GET /surveys/{surveyId}/distribution-links`; `GET /surveys/{surveyId}/monitoring` |
| Public surveys | `GET /public/surveys`; `GET /public/surveys/{publicToken}`; `GET /public/surveys/{publicToken}/eligibility`; `POST /public/surveys/{publicToken}/responses` |

Auth and module service tests assert the existing paths, methods, query parameters, and payload pass-through. The API client test verifies credential inclusion and the CSRF response header behavior.

## Verification

- Initial migration checks: `npm test` passed (6 test files / 9 tests), `npm run typecheck` passed, and `npm run build` passed with a >500 kB chunk warning.
- `npm ls --depth=0`: passed with the retained npm dependency tree.
- Headless Chrome smoke check: public homepage and login form rendered; opening `/dashboard` unauthenticated redirected to the login form.
- **Connectivity diagnosis:** `.env.development` points Vite's `/api/v1` proxy to `http://localhost:8080`. Direct unauthenticated curl requests to `127.0.0.1:8080` for `/api/v1/auth/csrf`, `/api/v1/auth/me`, and `/api/v1/public/surveys` failed immediately with connection refused. `ss -ltnp` showed Vite listening on `5173` and no listener on `8080`. Vite logs show `connect ECONNREFUSED 127.0.0.1:8080` for the same paths; its HTTP 500 responses are proxy errors because the target backend is unavailable, not evidence of an incorrect frontend route or a Spring Boot handler error. No Spring Boot source or live backend process is present in this workspace, so an application-level backend failure cannot be assessed.
- No lint command is configured. Live successful login, forced-password-change, refresh/logout, protected API permissions, survey management, public survey load, and response submission could not be verified because the backend target is not running. Contract tests verify service paths, methods, query parameters, cookie credentials, CSRF header, and payload pass-through.
- This workspace was not a Git repository, so Git status/diff could not be collected. The user approved proceeding cautiously; this report lists the deliberate cleanup and retained assets.

- Follow-up verification: `npm test` passed (6 test files / 9 tests); `npm run typecheck` passed; `npm run build` passed with a 472.39 kB largest entry chunk and no chunk-size warning.
- Follow-up headless Chrome check: homepage hero and services section rendered; login form rendered; opening `/dashboard` without a session redirected to login.

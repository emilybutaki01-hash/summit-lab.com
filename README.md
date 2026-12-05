# Summit Lab Training & Consultancy

The frontend is a Vite + React + TypeScript application with separate public website and admin-console route domains. Both domains share reusable UI and one centralized API client; business modules own their API services, pages, and types.

## Development

Requirements: Node.js 20.19+ and npm 10.8.2 (or a compatible later npm 10 release).

```sh
npm ci
npm run dev
```

Useful checks:

```sh
npm test
npm run typecheck
npm run build
```

There is no lint script configured yet. Tests use Vitest. `npm run build` creates the production site in `dist/`; `npm run preview` serves that output locally. The build also generates route-specific SEO HTML entry points and `sitemap.xml` from `src/website/seo/seo-pages.json`; `public/robots.txt` advertises the sitemap. Deploy the complete `dist/` output and ensure the production host serves these generated route files while retaining the SPA fallback for other application routes.

## Environment configuration

Configure values in a local `.env.development` or `.env.production` file. Do not commit credentials or secrets.

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Optional API origin; leave empty to use the current origin. API requests use the backend's `/api/v1` routes. | Same origin |
| `BACKEND_URL` | Optional Vite development proxy target for `/api/v1` and `/api`. | No proxy |
| `VITE_IDLE_TIMEOUT_SECONDS` | Admin idle sign-out timeout in seconds; `0` disables the timeout. | `180` |
| `VITE_ACCESS_TOKEN_TTL_SECONDS` | Fallback access-token lifetime used to schedule refresh. | `900` |

`src/config/env.ts` reads environment values. `app.config.ts` holds application settings, and `api.config.ts` holds the API prefix and authentication cookie/header identifiers.

## Application structure

```text
src/
  app/         Bootstrap, shared providers, and route composition
  admin/       Admin layout, navigation, dashboard page, and dashboard UI
  website/     Public layout, navigation, corporate sections, and site components
  features/    Business modules (auth, blog, gallery, trainings, surveys, visitors, users, roles)
  services/    Shared HTTP client, errors, and API response types
  config/      Environment, app, API, route, and permission configuration
  shared/      Reusable UI, forms, tables, feedback, branding, hooks, and utilities
  styles/      Global Tailwind setup, design tokens, and base theme
```

Feature-specific UI and service code belongs in `src/features/<feature>/`. Add only the subdirectories a feature actually needs. Put UI used across domains in `src/shared/`; domain layouts and navigation remain independent.

The admin home dashboard is owned by `src/admin/`, with its page in `pages/` and presentation components in `components/dashboard/`. Shared primitives are grouped by purpose under `src/shared/components/`. The public homepage composes sections from `src/website/sections/` and reusable site components from `src/website/components/`.

`@/` resolves to `src/` in Vite and TypeScript. `components.json` uses the same aliases and points the UI generator at `src/styles/globals.css`.

## Routing

Routes are defined in `src/config/routes.config.ts` and composed separately:

- Public website: `/`, `/trainings`, `/gallery`, `/blog`, `/blog/:slug`, `/consultancy`, `/public/surveys`, and `/public/surveys/:publicToken`
- Admin console: `/login`, `/change-password`, `/dashboard`, `/admin/surveys`, `/surveys`, `/surveys/new`, `/surveys/:surveyId`, and `/admin/visitors`

Public website pages use `src/website/layouts/WebsiteLayout.tsx`; admin pages use `src/admin/layouts/AdminLayout.tsx`. Route entries live in `src/app/router/website-routes.tsx` and `admin-routes.tsx`. Larger pages are loaded lazily.

Consultancy is available at `/consultancy` for public service discovery and enquiry submission. Admin management is at `/admin/consulting` and is permission-gated by `CONSULTING_VIEW`.

Visitor analytics is available in the public website tracker and the permission-gated admin page at `/admin/visitors`. The tracker records pseudonymous visitor/session identifiers and page paths without query strings or fragments. The admin API requires the backend `VISITOR_ANALYTICS_VIEW` permission; the backend remains the authorization boundary.

## Authentication and API integration

Use the shared `http` client from `src/services/api/client.ts` through feature service modules. It preserves existing error handling, CSRF token refresh, and `credentials: "include"` for API requests. Most modules use `/api/v1` and its response envelopes; the Trainings service explicitly targets `/api` and normalizes its raw DTO/list responses. Do not add page-level `fetch` calls or a second API client.

Authentication remains cookie-based:

- CSRF endpoint: `GET /api/v1/auth/csrf`; the server sets the `XSRF-TOKEN` cookie and returns a token used in the `X-XSRF-TOKEN` request header.
- Access and refresh cookies are HttpOnly: `summit_access_token` and `summit_refresh_token`.
- The frontend does not read or store JWTs in local or session storage and does not attach Bearer tokens.
- Login, current-user, refresh, logout, logout-all, and password-change requests remain in `src/features/auth/api/auth-service.ts`.
- `mustChangePassword` continues to redirect authenticated users to `/change-password`. Existing guards, idle timeout, and permission checks remain in place. `SUPER_ADMIN` and the existing `ADMIN` bypass behavior are retained.
- Frontend permission visibility is not an authorization boundary; the backend remains authoritative. No backend role/permission implementation exists in this workspace for a parity check, so exact parity cannot be verified. No roles, permission identifiers, or bypass logic were changed in the follow-up cleanup.

Survey backend calls are defined in `src/features/surveys/api/survey-service.ts`; user and role administration calls are in their respective feature `api/` folders. Preserve those method, path, query, payload, and response contracts when extending the frontend.

Public content uses the backend's public endpoints under `/api/v1/public/**`. Trainings read `/public/training/programmes` (paged programme DTOs); blog reads `/public/blog/posts`; and gallery reads `/public/gallery/albums` and `/public/gallery/images`. The training admin screen uses `/admin/training/programmes`; its editable fields match the existing `ProgrammeRequest` contract. Blog administration uses `/admin/blog/posts` and the shared `/admin/media` endpoints. Public clients also filter non-published records as defense in depth, while the backend enforces publication visibility and existing permission checks.

## Adding a business feature

1. Create `src/features/<feature>/` and add only the needed `api/`, `components/`, `hooks/`, `pages/`, `types/`, `utils/`, or `constants/` directories.
2. Put network calls in the feature's `api/` service and call the shared `http` client. Do not change backend paths or payloads without an approved backend contract.
3. Use shared UI and helpers from `src/shared/`; keep feature-specific controls and types inside the feature.
4. Add permissions to `src/config/permissions.config.ts` only when the backend already defines those identifiers.
5. Add route entries to the owning domain's route list and use `src/config/routes.config.ts` for navigation paths.
6. Add focused Vitest coverage, then run `npm test`, `npm run typecheck`, and `npm run build`.

## UI system

The palette is defined in `src/styles/variables.css`: green `#168447`, lime `#A5CE39`, charcoal `#292D2B`, and deep charcoal `#1D2220`. Shared component primitives are in `src/shared/components/ui/`; the UI generator configuration is retained in `components.json`.

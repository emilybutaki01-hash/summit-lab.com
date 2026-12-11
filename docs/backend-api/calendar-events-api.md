# Calendar Events API and Frontend Integration

This document describes the dedicated Events module and the additive Training
session response fields that support the public Calendar. Consultancy and Blog
contracts are unchanged.

## Shared response and security conventions

Successful responses use `ApiResponse<T>`:

```json
{
  "success": true,
  "message": "Event created",
  "data": {},
  "timestamp": "2026-07-14T12:00:00Z"
}
```

Paginated `data` uses `PageResponse<T>`:

```json
{
  "content": [],
  "page": 0,
  "size": 12,
  "totalElements": 0,
  "totalPages": 0,
  "first": true,
  "last": true
}
```

`page` is zero-based; `size` is the page length; `sort` accepts Spring's
`property,asc|desc` syntax and can be repeated. Event lists default to
`eventDate,asc` then `startTime,asc`.

Public event/category reads need no login. Admin routes require the
`SUMMIT_ACCESS_TOKEN` authentication cookie and the permission specified
below. Browser `POST`, `PUT`, `PATCH`, and `DELETE` requests also require the
CSRF cookie from `GET /api/v1/auth/csrf` and its token in the
`X-XSRF-TOKEN` header. Public reads do not require CSRF.

The common error shape is:

```json
{
  "success": false,
  "status": 400,
  "error": "Bad Request",
  "code": "INVALID_EVENT_TIME",
  "message": "Event endTime must be later than startTime on the same date",
  "path": "/api/v1/admin/events",
  "timestamp": "2026-07-14T12:00:00Z"
}
```

Relevant statuses: `400` invalid input/time, `401` missing authentication,
`403` missing permission or invalid CSRF, `404` missing or non-public event,
`409 EVENT_CATEGORY_EXISTS` duplicate category name (case-insensitive), and
`409 EVENT_CATEGORY_IN_USE` category still referenced by an event.

## Events APIs

All event responses use `EventDTO`:

```json
{
  "id": "ef8330f5-a9f2-4e1f-b261-f49cce800792",
  "title": "Annual Leadership Forum",
  "categoryId": "c2282319-d5d4-4412-b9b4-a0ac5634e857",
  "categoryName": "Conferences",
  "eventDate": "2026-08-10",
  "startTime": "09:00:00",
  "endTime": "10:30:00",
  "durationMinutes": 90,
  "venue": "Main Hall",
  "description": "A full description of the event.",
  "status": "PUBLISHED",
  "publishedAt": "2026-07-14T12:00:00Z",
  "createdAt": "2026-07-14T11:00:00Z",
  "updatedAt": "2026-07-14T12:00:00Z"
}
```

`durationMinutes` is calculated from `startTime` and `endTime`; it is not
stored or sent in write requests. Events are same-day: `endTime` must be later
than `startTime`. `publishedAt` is set on first publication and retained when
unpublished, republished, or archived.

The create and replace/update request body is `EventRequest`:

| Field | Type | Required | Validation |
|---|---|---:|---|
| `title` | string | Yes | Non-blank; max 220 |
| `categoryId` | UUID | Yes | Must identify an existing event category |
| `eventDate` | ISO date (`YYYY-MM-DD`) | Yes | Required |
| `startTime` | local time (`HH:mm:ss`) | Yes | Required |
| `endTime` | local time (`HH:mm:ss`) | Yes | Required; later than `startTime` |
| `venue` | string | Yes | Non-blank; max 255 |
| `description` | string | Yes | Non-blank; max 8000 |

| Method and path | Access / permission | Query or body | Success |
|---|---|---|---|
| `GET /api/v1/public/events` | Public | Optional `categoryId` (UUID), `search`; pageable `page`, `size`, `sort`; default size 12 | `200 ApiResponse<PageResponse<EventDTO>>`; only `PUBLISHED` events |
| `GET /api/v1/public/events/{id}` | Public | Path `id` (UUID) | `200 ApiResponse<EventDTO>`; draft/archived IDs return `404` |
| `GET /api/v1/public/events/categories` | Public | None | `200 ApiResponse<List<EventCategoryDTO>>` |
| `GET /api/v1/admin/events` | Authenticated, `EVENT_VIEW` | Optional `status` (`DRAFT`, `PUBLISHED`, `ARCHIVED`), `categoryId`, `search`; pageable; default size 20 | `200 ApiResponse<PageResponse<EventDTO>>` |
| `GET /api/v1/admin/events/{id}` | Authenticated, `EVENT_VIEW` | Path `id` (UUID) | `200 ApiResponse<EventDTO>` |
| `POST /api/v1/admin/events` | Authenticated, `EVENT_CREATE` | JSON `EventRequest` | `201 ApiResponse<EventDTO>`; starts as `DRAFT` |
| `PUT /api/v1/admin/events/{id}` | Authenticated, `EVENT_UPDATE` | Path `id`; JSON `EventRequest` | `200 ApiResponse<EventDTO>`; preserves publication status |
| `PATCH /api/v1/admin/events/{id}/publish` | Authenticated, `EVENT_PUBLISH` | Path `id`; no body | `200 ApiResponse<EventDTO>`; status becomes `PUBLISHED` |
| `PATCH /api/v1/admin/events/{id}/unpublish` | Authenticated, `EVENT_PUBLISH` | Path `id`; no body | `200 ApiResponse<EventDTO>`; status becomes `DRAFT` |
| `PATCH /api/v1/admin/events/{id}/archive` | Authenticated, `EVENT_UPDATE` | Path `id`; no body | `200 ApiResponse<EventDTO>`; status becomes `ARCHIVED` |
| `DELETE /api/v1/admin/events/{id}` | Authenticated, `EVENT_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/events/categories` | Authenticated, `EVENT_VIEW` | None | `200 ApiResponse<List<EventCategoryDTO>>` |
| `POST /api/v1/admin/events/categories` | Authenticated, `EVENT_CATEGORY_MANAGE` | JSON `{"name":"Conferences"}`; non-blank, max 120 | `201 ApiResponse<EventCategoryDTO>` |
| `PUT /api/v1/admin/events/categories/{id}` | Authenticated, `EVENT_CATEGORY_MANAGE` | Path `id`; same category JSON | `200 ApiResponse<EventCategoryDTO>` |
| `DELETE /api/v1/admin/events/categories/{id}` | Authenticated, `EVENT_CATEGORY_MANAGE` | Path `id`; no body | `200 ApiResponse<Void>`; `409 EVENT_CATEGORY_IN_USE` while an event references it |

Category responses have this structure:

```json
{"id":"c2282319-d5d4-4412-b9b4-a0ac5634e857","name":"Conferences"}
```

Permissions are seeded and granted to the existing `ADMIN` and `SUPER_ADMIN`
roles. `SUPER_ADMIN` also retains its standard permission-evaluator override.

## Training API changes

No Training route or request body was removed or renamed. Session responses
from the following existing routes now include Calendar context and a derived
duration:

- `GET /api/v1/public/training/sessions/upcoming` — public, returns a list.
- `GET /api/v1/admin/training/programmes/{programmeId}/sessions` — permission
  `TRAINING_VIEW`, returns a page.
- `POST /api/v1/admin/training/sessions` — permission `TRAINING_MANAGE`,
  existing `TrainingRequests.SessionRequest`, returns `201`.

The existing response DTO fields remain and these fields are added:

```json
{
  "id": "1ce31326-ece8-4111-96ae-5f26f6413438",
  "programmeId": "5c4842c1-3f53-4854-8e76-e8cb47b3be31",
  "programmeTitle": "Leadership Programme",
  "programmeCategoryId": "46f77587-9360-4459-a03e-5da5107e17f7",
  "programmeCategoryName": "Leadership",
  "programmeDescription": "Programme details.",
  "sessionCode": "SES-1234ABCD",
  "cohortTitle": "August Cohort",
  "facilitatorId": null,
  "facilitatorUsername": null,
  "deliveryMode": "PHYSICAL",
  "venue": "Main Hall",
  "meetingLink": null,
  "startsAt": "2026-08-10T09:00:00Z",
  "endsAt": "2026-08-10T12:30:00Z",
  "durationMinutes": 210,
  "maxCapacity": 30,
  "enrolledCount": 0,
  "status": "OPEN_FOR_REGISTRATION"
}
```

`durationMinutes` is calculated from the existing `startsAt` and `endsAt`
instants. Session creation now rejects `endsAt <= startsAt` with `400
INVALID_TRAINING_SESSION_TIME`. The upcoming public endpoint still returns
sessions only when `startsAt` is in the future, status is `SCHEDULED` or
`OPEN_FOR_REGISTRATION`, and the associated programme is published.
`GET /api/v1/public/training/programmes` and
`GET /api/v1/public/training/programmes/{slug}` already expose programme
category and description; their contracts are unchanged.

Existing public registration and enquiry routes remain unchanged:
`POST /api/v1/public/training/registrations` and
`POST /api/v1/public/training/enquiries`.

The existing session-create request remains:

```json
{
  "programmeId": "5c4842c1-3f53-4854-8e76-e8cb47b3be31",
  "cohortTitle": "August Cohort",
  "facilitatorId": null,
  "deliveryMode": "PHYSICAL",
  "venue": "Main Hall",
  "meetingLink": null,
  "startsAt": "2026-08-10T09:00:00Z",
  "endsAt": "2026-08-10T12:30:00Z",
  "maxCapacity": 30,
  "status": "OPEN_FOR_REGISTRATION"
}
```

`programmeId`, `cohortTitle`, `deliveryMode`, `startsAt`, and `endsAt` are
required; `cohortTitle` is non-blank and max 200, venue max 255, meetingLink
max 500, and maxCapacity when supplied must be at least 1. Delivery modes are
`ONLINE`, `PHYSICAL`, `HYBRID`; session statuses are `SCHEDULED`,
`OPEN_FOR_REGISTRATION`, `IN_PROGRESS`, `COMPLETED`, and `CANCELLED`. The
public upcoming response is not paginated; the admin programme session list
uses standard `PageResponse` pagination.

## Consultancy and Blog

No Consultancy or Blog endpoint, DTO, permission, or schema was changed.
Consultancy services remain undated offerings, and enquiries are not treated
as confirmed appointments. The current Calendar requirement does not require
date/time/venue on ordinary consultancy services; adding such fields or an
appointment workflow would be a separate contract and is not included.
Blog remains independent, and its existing public post/category and admin
publishing routes are unchanged.

## Persistence and implementation notes

Migration `V21__calendar_events_module.sql` adds `event_categories` and
`events`, status/time checks, category foreign key, list indexes, event audit
actions, and the six Event permissions. Event categories cannot be deleted
while referenced. Event duration is calculated in the DTO mapper and is not
persisted. Event lifecycle audit entries are recorded through the existing
audit service.

Implementation files are under `src/main/java/com/application/events/`.
Training response changes are in `TrainingDTOs.SessionDTO`,
`TrainingMapper`, and `TrainingServiceImpl`.

# API Reference

This inventory was assembled from the Spring MVC handler mappings under
`src/main/java` (214 mapped handler methods across 36 controller classes) and
the active Spring Security configuration. It documents implemented routes
only; it is not generated from a separate OpenAPI contract.

The full Calendar Events request/response contract and the additive Training
session response fields are documented in
[`docs/calendar-events-api.md`](docs/calendar-events-api.md).

## Conventions and security

- Unless noted otherwise, successful JSON responses use
  `ApiResponse<T>`: `{ "success": true, "message"?: "...", "data"?: T,
  "timestamp": "..." }`. `message` and `data` are omitted when null.
- A `PageResponse<T>` is `{ content, page, size, totalElements, totalPages,
  first, last }`. Spring `Pageable` query parameters are `page` (zero-based),
  `size`, and repeatable `sort` (for example `sort=createdAt,desc`). Defaults
  are listed per endpoint; where no sort is specified, the controller does not
  declare one.
- Unless otherwise indicated, successful reads/updates/deletes return HTTP
  `200`; creates return `201`. Error bodies use
  `{ success:false, status, error, code, message, path, fieldErrors?, timestamp }`.
  Implemented common errors include `400` validation/malformed request,
  `401`, `403`, application-specific statuses (including `404`, `409`, `429`),
  `413` upload too large, `405`, `415`, and `500`.
- “Public” means no login is required by the configured request-matcher rules.
  Public `POST` requests still pass through the configured CSRF protection.
  Other routes require a valid authenticated JWT cookie; mutating browser
  requests require the configured CSRF token/header.
- Permissions below are the exact `@PreAuthorize` expressions on handlers.
  `Authenticated` means any logged-in user, without a handler-level role or
  permission check. No role-only endpoint annotations were found.
- JSON request bodies are the named Java request DTOs and are validated where
  the handler uses `@Valid`. The DTO class name is the implemented payload
  contract; multipart parts/fields are called out explicitly.

## Authentication and profile

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `GET /api/v1/auth/csrf` | `AuthController#csrf` | Obtain CSRF header/parameter names and token | Public | None | `200 ApiResponse<Map<headerName,parameterName,token>>` |
| `POST /api/v1/auth/login` | `AuthController#login` | Authenticate and establish session cookies | Public | JSON `LoginRequest` (`identifier`, `password`) | `200 ApiResponse<AuthResponse>` |
| `POST /api/v1/auth/refresh` | `AuthController#refresh` | Refresh session/access credentials | Public | Optional JSON `RefreshTokenRequest` (`refreshToken`); may use refresh cookie | `200 ApiResponse<AuthResponse>` |
| `POST /api/v1/auth/logout` | `AuthController#logout` | Revoke current session and clear cookies | Authenticated | No body | `200 ApiResponse<Void>` message |
| `POST /api/v1/auth/logout-all` | `AuthController#logoutAll` | Revoke all active sessions | Authenticated | No body | `200 ApiResponse<Void>` message |
| `GET /api/v1/auth/me` | `AuthController#me` | Get current user's profile | Authenticated | None | `200 ApiResponse<UserProfileDTO>` |
| `GET /api/v1/auth/session-status` | `AuthController#sessionStatus` | Get current session status | Authenticated | None | `200 ApiResponse<SessionDTO>` |
| `GET /api/v1/auth/sessions` | `AuthController#listSessions` | List current user's active sessions | Authenticated | None | `200 ApiResponse<List<SessionDTO>>` |
| `POST /api/v1/auth/sessions/{sessionId}/revoke` | `AuthController#revokeSession` | Revoke one of the user's sessions | Authenticated | Path `sessionId` (UUID); no body | `200 ApiResponse<Void>` message |
| `POST /api/v1/auth/change-password` | `AuthController#changePassword` | Change current password | Authenticated | JSON `PasswordChangeRequest` (`currentPassword`, `newPassword`, `confirmPassword`) | `200 ApiResponse<Void>` message |
| `POST /api/v1/auth/forgot-password` | `AuthController#forgotPassword` | Request password-reset instructions | Public | JSON `ForgotPasswordRequest` (`email`) | `200 ApiResponse<Void>` message |
| `POST /api/v1/auth/reset-password` | `AuthController#resetPassword` | Complete password reset | Public | JSON `ResetPasswordRequest` (`token`, `newPassword`, `confirmPassword`) | `200 ApiResponse<Void>` message |
| `GET /api/v1/profile` | `ProfileController#getProfile` | Get own profile | Authenticated | None | `200 ApiResponse<UserProfileDTO>` |
| `PUT /api/v1/profile` | `ProfileController#updateProfile` | Update own profile | Authenticated | JSON `UserProfileDTO` | `200 ApiResponse<UserProfileDTO>` |

## Users, roles, departments, organizations, settings and audit

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `GET /api/v1/admin/users` | `AdminUserController#searchUsers` | Search/filter users | `USER_VIEW` | Query `search`, `status` (`AccountStatus`), `departmentId` (UUID); pageable size 20 | `200 ApiResponse<PageResponse<UserDTO>>` |
| `GET /api/v1/admin/users/{id}` | `AdminUserController#getUser` | Get user | `USER_VIEW` | Path `id` (UUID) | `200 ApiResponse<UserDTO>` |
| `POST /api/v1/admin/users` | `AdminUserController#createUser` | Create user | `USER_CREATE` | JSON `UserRequestDTO` | `201 ApiResponse<UserDTO>` |
| `PUT /api/v1/admin/users/{id}` | `AdminUserController#updateUser` | Replace/update user | `USER_UPDATE` | Path `id`; JSON `UserRequestDTO` | `200 ApiResponse<UserDTO>` |
| `PATCH /api/v1/admin/users/{id}/status` | `AdminUserController#updateStatus` | Change account status | `USER_STATUS` | Path `id`; JSON `UserStatusUpdateRequest` | `200 ApiResponse<UserDTO>` |
| `POST /api/v1/admin/users/{id}/unlock` | `AdminUserController#unlockUser` | Unlock account | `USER_STATUS` | Path `id`; no body | `200 ApiResponse<UserDTO>` |
| `POST /api/v1/admin/users/{id}/roles` | `AdminUserController#assignRoles` | Assign roles | `ROLE_ASSIGN` | Path `id`; JSON `UserRoleAssignmentRequest` (`roles`) | `200 ApiResponse<UserDTO>` |
| `DELETE /api/v1/admin/users/{id}/roles` | `AdminUserController#removeRoles` | Remove roles | `ROLE_ASSIGN` | Path `id`; JSON `UserRoleAssignmentRequest` (`roles`) | `200 ApiResponse<UserDTO>` |
| `DELETE /api/v1/admin/users/{id}` | `AdminUserController#deleteUser` | Delete user | `USER_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/roles` | `AdminRoleController#listRoles` | List roles | `ROLE_VIEW` | None | `200 ApiResponse<List<RoleDTO>>` |
| `GET /api/v1/admin/roles/{id}` | `AdminRoleController#getRole` | Get role | `ROLE_VIEW` | Path `id` (UUID) | `200 ApiResponse<RoleDTO>` |
| `POST /api/v1/admin/roles` | `AdminRoleController#createRole` | Create role | `ROLE_CREATE` | JSON `RoleRequestDTO` | `201 ApiResponse<RoleDTO>` |
| `PUT /api/v1/admin/roles/{id}` | `AdminRoleController#updateRole` | Update role | `ROLE_UPDATE` | Path `id`; JSON `RoleRequestDTO` | `200 ApiResponse<RoleDTO>` |
| `PATCH /api/v1/admin/roles/{id}/activate` | `AdminRoleController#activateRole` | Activate role | `ROLE_UPDATE` | Path `id`; no body | `200 ApiResponse<RoleDTO>` |
| `PATCH /api/v1/admin/roles/{id}/deactivate` | `AdminRoleController#deactivateRole` | Deactivate role | `ROLE_UPDATE` | Path `id`; no body | `200 ApiResponse<RoleDTO>` |
| `POST /api/v1/admin/roles/{id}/permissions` | `AdminRoleController#grantPermissions` | Grant permissions | `PERMISSION_ASSIGN` | Path `id`; JSON `RolePermissionRequest` (`permissions`) | `200 ApiResponse<RoleDTO>` |
| `DELETE /api/v1/admin/roles/{id}/permissions` | `AdminRoleController#revokePermissions` | Revoke permissions | `PERMISSION_REVOKE` | Path `id`; JSON `RolePermissionRequest` (`permissions`) | `200 ApiResponse<RoleDTO>` |
| `DELETE /api/v1/admin/roles/{id}` | `AdminRoleController#deleteRole` | Delete role | `ROLE_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/permissions` | `AdminRoleController#listPermissions` | List permission catalogue, optionally by module | `PERMISSION_VIEW` | Optional query `module` | `200 ApiResponse<List<PermissionDTO>>` |
| `GET /api/v1/admin/departments` | `DepartmentController#list` | List departments | `USER_VIEW` **or** `SYSTEM_SETTINGS_VIEW` | Pageable size 20 | `200 ApiResponse<PageResponse<DepartmentDTO>>` |
| `GET /api/v1/admin/departments/active` | `DepartmentController#listActive` | List active departments | Authenticated | None | `200 ApiResponse<List<DepartmentDTO>>` |
| `GET /api/v1/admin/departments/{id}` | `DepartmentController#getById` | Get department | `USER_VIEW` **or** `SYSTEM_SETTINGS_VIEW` | Path `id` (UUID) | `200 ApiResponse<DepartmentDTO>` |
| `POST /api/v1/admin/departments` | `DepartmentController#create` | Create department | `SYSTEM_SETTINGS_UPDATE` | JSON `DepartmentRequestDTO` | `201 ApiResponse<DepartmentDTO>` |
| `PUT /api/v1/admin/departments/{id}` | `DepartmentController#update` | Update department | `SYSTEM_SETTINGS_UPDATE` | Path `id`; JSON `DepartmentRequestDTO` | `200 ApiResponse<DepartmentDTO>` |
| `DELETE /api/v1/admin/departments/{id}` | `DepartmentController#deactivate` | Deactivate department | `SYSTEM_SETTINGS_UPDATE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/organizations` | `OrganizationController#search` | Search/filter organizations | `CONSULTING_VIEW` **or** `TRAINING_VIEW` **or** `USER_VIEW` | Query `category` (`OrganizationCategory`), `search`, `active`; pageable size 20 | `200 ApiResponse<PageResponse<OrganizationDTO>>` |
| `GET /api/v1/admin/organizations/{id}` | `OrganizationController#getById` | Get organization | `CONSULTING_VIEW` **or** `TRAINING_VIEW` **or** `USER_VIEW` | Path `id` (UUID) | `200 ApiResponse<OrganizationDTO>` |
| `POST /api/v1/admin/organizations` | `OrganizationController#create` | Create organization | Any of `CONSULTING_CREATE`, `CONSULTING_MANAGE`, `TRAINING_CREATE`, `TRAINING_MANAGE` | JSON `OrganizationRequestDTO` | `201 ApiResponse<OrganizationDTO>` |
| `PUT /api/v1/admin/organizations/{id}` | `OrganizationController#update` | Update organization | Any of `CONSULTING_UPDATE`, `CONSULTING_MANAGE`, `TRAINING_UPDATE`, `TRAINING_MANAGE` | Path `id`; JSON `OrganizationRequestDTO` | `200 ApiResponse<OrganizationDTO>` |
| `POST /api/v1/admin/organizations/{id}/contacts` | `OrganizationController#addContact` | Add organization contact | Any of `CONSULTING_UPDATE`, `CONSULTING_MANAGE`, `TRAINING_UPDATE`, `TRAINING_MANAGE` | Path `id`; JSON `OrganizationContactRequest` | `201 ApiResponse<OrganizationContactDTO>` |
| `DELETE /api/v1/admin/organizations/{id}/contacts/{contactId}` | `OrganizationController#removeContact` | Remove organization contact | Any of `CONSULTING_UPDATE`, `CONSULTING_MANAGE`, `TRAINING_UPDATE`, `TRAINING_MANAGE` | Path `id`, `contactId` (UUIDs); no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/settings` | `SystemSettingController#listSettings` | List system settings | `SYSTEM_SETTINGS_VIEW` | None | `200 ApiResponse<List<SystemSettingDTO>>` |
| `GET /api/v1/admin/settings/{key}` | `SystemSettingController#getSetting` | Get setting by key | `SYSTEM_SETTINGS_VIEW` | Path `key` | `200 ApiResponse<SystemSettingDTO>` |
| `PUT /api/v1/admin/settings/{key}` | `SystemSettingController#updateSetting` | Update setting | `SYSTEM_SETTINGS_UPDATE` | Path `key`; JSON `SystemSettingUpdateRequest` (`settingValue`, `description`) | `200 ApiResponse<SystemSettingDTO>` |
| `GET /api/v1/admin/audit-logs` | `AuditLogController#search` | Search audit history | `AUDIT_VIEW` | Query `action` (`AuditAction`), `actorUsername`, `targetType`, `from`, `to` (`Instant`); pageable size 25 | `200 ApiResponse<PageResponse<AuditLogDTO>>` |

## Training

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `GET /api/v1/public/training/categories` | `PublicTrainingController#categories` | List active training categories | Public | None | `200 ApiResponse<List<CategoryDTO>>` |
| `GET /api/v1/public/training/programmes` | `PublicTrainingController#programmes` | Browse published programmes | Public | Query `categoryId` (UUID), `mode` (`DeliveryMode`), `search`; pageable size 12 | `200 ApiResponse<PageResponse<ProgrammeDTO>>` |
| `GET /api/v1/public/training/programmes/{slug}` | `PublicTrainingController#programmeBySlug` | Get public programme | Public | Path `slug` | `200 ApiResponse<ProgrammeDTO>` |
| `GET /api/v1/public/training/sessions/upcoming` | `PublicTrainingController#upcomingSessions` | List upcoming public sessions; `SessionDTO` includes programme category/description and derived `durationMinutes` | Public | None | `200 ApiResponse<List<SessionDTO>>` |
| `POST /api/v1/public/training/registrations` | `PublicTrainingController#register` | Register a participant | Public | JSON `TrainingRequests.EnrolmentRequest` | `201 ApiResponse<EnrolmentDTO>` |
| `POST /api/v1/public/training/enquiries` | `PublicTrainingController#submitEnquiry` | Submit training enquiry | Public | JSON `TrainingRequests.EnquiryRequest` | `201 ApiResponse<EnquiryDTO>` |
| `POST /api/v1/admin/training/categories` | `AdminTrainingController#createCategory` | Create training category | `TRAINING_CREATE` | JSON `TrainingRequests.CategoryRequest` | `201 ApiResponse<CategoryDTO>` |
| `GET /api/v1/admin/training/programmes` | `AdminTrainingController#listProgrammes` | List/admin-filter programmes | `TRAINING_VIEW` | Query `published`, `categoryId` (UUID), `mode` (`DeliveryMode`), `search`; pageable size 20 | `200 ApiResponse<PageResponse<ProgrammeDTO>>` |
| `POST /api/v1/admin/training/programmes` | `AdminTrainingController#createProgramme` | Create programme | `TRAINING_CREATE` | JSON `TrainingRequests.ProgrammeRequest` | `201 ApiResponse<ProgrammeDTO>` |
| `PUT /api/v1/admin/training/programmes/{id}` | `AdminTrainingController#updateProgramme` | Update programme | `TRAINING_UPDATE` | Path `id` (UUID); JSON `TrainingRequests.ProgrammeRequest` | `200 ApiResponse<ProgrammeDTO>` |
| `GET /api/v1/admin/training/programmes/{programmeId}/sessions` | `AdminTrainingController#listSessions` | List sessions for programme; `SessionDTO` includes programme category/description and derived `durationMinutes` | `TRAINING_VIEW` | Path `programmeId` (UUID); pageable size 20 | `200 ApiResponse<PageResponse<SessionDTO>>` |
| `POST /api/v1/admin/training/sessions` | `AdminTrainingController#createSession` | Schedule session; rejects `endsAt <= startsAt` | `TRAINING_MANAGE` | JSON `TrainingRequests.SessionRequest` | `201 ApiResponse<SessionDTO>` |
| `GET /api/v1/admin/training/sessions/{sessionId}/enrolments` | `AdminTrainingController#listEnrolments` | List session enrolments | `TRAINING_VIEW` | Path `sessionId` (UUID); pageable size 30 | `200 ApiResponse<PageResponse<EnrolmentDTO>>` |
| `PATCH /api/v1/admin/training/enrolments/{enrolmentId}/attendance` | `AdminTrainingController#recordAttendance` | Record attendance/completion | `TRAINING_MANAGE` | Path `enrolmentId` (UUID); required query `attended`; optional `attendancePercentage` (default 100), `completed` (default false), `status` (`EnrolmentStatus`) | `200 ApiResponse<EnrolmentDTO>` |
| `GET /api/v1/admin/training/enquiries` | `AdminTrainingController#listEnquiries` | List training enquiries | `TRAINING_VIEW` | Optional query `status` (`TrainingEnquiryStatus`); pageable size 20 | `200 ApiResponse<PageResponse<EnquiryDTO>>` |
| `PATCH /api/v1/admin/training/enquiries/{enquiryId}` | `AdminTrainingController#assignEnquiry` | Assign/update training enquiry | `TRAINING_UPDATE` **or** `TRAINING_MANAGE` | Path `enquiryId` (UUID); optional query `assignedToId` (UUID), `status` (`TrainingEnquiryStatus`) | `200 ApiResponse<EnquiryDTO>` |

## Calendar events

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `GET /api/v1/public/events` | `PublicEventController#list` | List published events | Public | Optional `categoryId`, `search`; pageable size 12, default event date/start time ascending | `200 ApiResponse<PageResponse<EventDTO>>` |
| `GET /api/v1/public/events/{id}` | `PublicEventController#get` | Get a published event | Public | Path `id` (UUID) | `200 ApiResponse<EventDTO>` |
| `GET /api/v1/public/events/categories` | `PublicEventController#categories` | List event categories | Public | None | `200 ApiResponse<List<EventCategoryDTO>>` |
| `GET /api/v1/admin/events` | `AdminEventController#list` | Search/filter events | `EVENT_VIEW` | Optional `status` (`DRAFT`, `PUBLISHED`, `ARCHIVED`), `categoryId`, `search`; pageable size 20 | `200 ApiResponse<PageResponse<EventDTO>>` |
| `GET /api/v1/admin/events/{id}` | `AdminEventController#get` | Get any event by ID | `EVENT_VIEW` | Path `id` (UUID) | `200 ApiResponse<EventDTO>` |
| `POST /api/v1/admin/events` | `AdminEventController#create` | Create event draft | `EVENT_CREATE` | JSON `EventRequest` | `201 ApiResponse<EventDTO>` |
| `PUT /api/v1/admin/events/{id}` | `AdminEventController#update` | Update event details | `EVENT_UPDATE` | Path `id`; JSON `EventRequest` | `200 ApiResponse<EventDTO>` |
| `PATCH /api/v1/admin/events/{id}/publish` | `AdminEventController#publish` | Publish an event | `EVENT_PUBLISH` | Path `id`; no body | `200 ApiResponse<EventDTO>` |
| `PATCH /api/v1/admin/events/{id}/unpublish` | `AdminEventController#unpublish` | Return event to draft | `EVENT_PUBLISH` | Path `id`; no body | `200 ApiResponse<EventDTO>` |
| `PATCH /api/v1/admin/events/{id}/archive` | `AdminEventController#archive` | Archive an event | `EVENT_UPDATE` | Path `id`; no body | `200 ApiResponse<EventDTO>` |
| `DELETE /api/v1/admin/events/{id}` | `AdminEventController#delete` | Delete an event | `EVENT_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/events/categories` | `AdminEventController#categories` | List categories | `EVENT_VIEW` | None | `200 ApiResponse<List<EventCategoryDTO>>` |
| `POST /api/v1/admin/events/categories` | `AdminEventController#createCategory` | Create a category | `EVENT_CATEGORY_MANAGE` | JSON `EventCategoryRequest` (`name`) | `201 ApiResponse<EventCategoryDTO>` |
| `PUT /api/v1/admin/events/categories/{id}` | `AdminEventController#updateCategory` | Rename a category | `EVENT_CATEGORY_MANAGE` | Path `id`; JSON `EventCategoryRequest` | `200 ApiResponse<EventCategoryDTO>` |
| `DELETE /api/v1/admin/events/categories/{id}` | `AdminEventController#deleteCategory` | Delete an unused category | `EVENT_CATEGORY_MANAGE` | Path `id`; no body | `200 ApiResponse<Void>` message; `409` if used by an event |

`EventRequest` requires `title`, `categoryId`, `eventDate`, `startTime`,
`endTime`, `venue`, and `description`; event duration is calculated in minutes.
Times must end later on the same day. Only `PUBLISHED` events are returned by
public endpoints. Browser writes require the configured CSRF token. Full DTO
fields, examples, validation, and error responses are in
[`docs/calendar-events-api.md`](docs/calendar-events-api.md).

## Blog

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `GET /api/v1/public/blog/categories` | `PublicBlogController#categories` | List active blog categories | Public | None | `200 ApiResponse<List<BlogCategoryDTO>>` |
| `GET /api/v1/public/blog/posts` | `PublicBlogController#listPosts` | Browse public posts | Public | Query `categoryId` (UUID), `featured`, `search`; pageable size 12, default `publishedAt,desc` | `200 ApiResponse<PageResponse<BlogPostDTO>>` |
| `GET /api/v1/public/blog/posts/{slug}` | `PublicBlogController#getPost` | Get post by slug | Public | Path `slug` | `200 ApiResponse<BlogPostDTO>` |
| `POST /api/v1/admin/blog/categories` | `AdminBlogController#createCategory` | Create category | `BLOG_CREATE` | JSON `BlogCategoryRequest` | `201 ApiResponse<BlogCategoryDTO>` |
| `GET /api/v1/admin/blog/posts` | `AdminBlogController#listPosts` | Filter/admin-list posts | `BLOG_VIEW` | Query `status` (`BlogPostStatus`), `categoryId` (UUID), `featured`, `search`; pageable size 20, default `createdAt,desc` | `200 ApiResponse<PageResponse<BlogPostDTO>>` |
| `GET /api/v1/admin/blog/posts/{id}` | `AdminBlogController#getPost` | Get admin post | `BLOG_VIEW` | Path `id` (UUID) | `200 ApiResponse<BlogPostDTO>` |
| `POST /api/v1/admin/blog/posts` | `AdminBlogController#createPost` | Create post | `BLOG_CREATE` | JSON `BlogPostRequest` | `201 ApiResponse<BlogPostDTO>` |
| `PUT /api/v1/admin/blog/posts/{id}` | `AdminBlogController#updatePost` | Update post | `BLOG_UPDATE` | Path `id`; JSON `BlogPostRequest` | `200 ApiResponse<BlogPostDTO>` |
| `POST /api/v1/admin/blog/posts/{id}/cover` | `AdminBlogController#uploadCover` | Upload/replace cover | `BLOG_UPDATE` | Path `id`; `multipart/form-data`, required `file` part (`MultipartFile`) | `200 ApiResponse<BlogPostDTO>` |
| `PATCH /api/v1/admin/blog/posts/{id}/publish` | `AdminBlogController#publish` | Publish post | `BLOG_PUBLISH` | Path `id`; no body | `200 ApiResponse<BlogPostDTO>` |
| `PATCH /api/v1/admin/blog/posts/{id}/unpublish` | `AdminBlogController#unpublish` | Unpublish post | `BLOG_UNPUBLISH` | Path `id`; no body | `200 ApiResponse<BlogPostDTO>` |
| `PATCH /api/v1/admin/blog/posts/{id}/archive` | `AdminBlogController#archive` | Archive post | `BLOG_UPDATE` | Path `id`; no body | `200 ApiResponse<BlogPostDTO>` |
| `DELETE /api/v1/admin/blog/posts/{id}` | `AdminBlogController#deletePost` | Delete post | `BLOG_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |

## Gallery, video and media

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `GET /api/v1/public/gallery/categories` | `PublicGalleryController#categories` | List active gallery categories | Public | None | `200 ApiResponse<List<GalleryCategoryDTO>>` |
| `GET /api/v1/public/gallery/albums` | `PublicGalleryController#albums` | Browse public albums | Public | Query `categoryId` (UUID); pageable size 12 | `200 ApiResponse<PageResponse<GalleryAlbumDTO>>` |
| `GET /api/v1/public/gallery/albums/{slug}` | `PublicGalleryController#albumBySlug` | Get album by slug | Public | Path `slug` | `200 ApiResponse<GalleryAlbumDTO>` |
| `GET /api/v1/public/gallery/images` | `PublicGalleryController#images` | Browse public images | Public | Query `albumId`, `categoryId` (UUID), `featured`; pageable size 24 | `200 ApiResponse<PageResponse<GalleryImageDTO>>` |
| `POST /api/v1/admin/gallery/categories` | `AdminGalleryController#createCategory` | Create category | `GALLERY_CREATE` **or** `GALLERY_MANAGE` | JSON `GalleryCategoryRequest` | `201 ApiResponse<GalleryCategoryDTO>` |
| `GET /api/v1/admin/gallery/albums` | `AdminGalleryController#listAlbums` | Filter/admin-list albums | `GALLERY_VIEW` | Query `status` (`PublicationStatus`), `categoryId` (UUID); pageable size 20 | `200 ApiResponse<PageResponse<GalleryAlbumDTO>>` |
| `POST /api/v1/admin/gallery/albums` | `AdminGalleryController#createAlbum` | Create album | `GALLERY_CREATE` | JSON `GalleryAlbumRequest` | `201 ApiResponse<GalleryAlbumDTO>` |
| `PUT /api/v1/admin/gallery/albums/{id}` | `AdminGalleryController#updateAlbum` | Update album | `GALLERY_UPDATE` | Path `id`; JSON `GalleryAlbumRequest` | `200 ApiResponse<GalleryAlbumDTO>` |
| `PATCH /api/v1/admin/gallery/albums/{id}/publish` | `AdminGalleryController#publishAlbum` | Publish album | `GALLERY_PUBLISH` | Path `id`; no body | `200 ApiResponse<GalleryAlbumDTO>` |
| `DELETE /api/v1/admin/gallery/albums/{id}` | `AdminGalleryController#deleteAlbum` | Delete album | `GALLERY_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/gallery/images` | `AdminGalleryController#listImages` | Filter/admin-list images | `GALLERY_VIEW` | Query `status` (`PublicationStatus`), `albumId`, `categoryId` (UUID), `featured`; pageable size 24 | `200 ApiResponse<PageResponse<GalleryImageDTO>>` |
| `POST /api/v1/admin/gallery/images` | `AdminGalleryController#uploadImage` | Upload image and metadata | `GALLERY_CREATE` | `multipart/form-data`: required `file` and validated `metadata` (`GalleryImageMetadataRequest`) parts | `201 ApiResponse<GalleryImageDTO>` |
| `PUT /api/v1/admin/gallery/images/{id}/replace` | `AdminGalleryController#replaceImage` | Replace image, optionally update metadata | `GALLERY_UPDATE` | Path `id`; `multipart/form-data`: required `file`, optional `metadata` part | `200 ApiResponse<GalleryImageDTO>` |
| `PUT /api/v1/admin/gallery/images/{id}` | `AdminGalleryController#updateImageMetadata` | Update image metadata only | `GALLERY_UPDATE` | Path `id`; JSON `GalleryImageMetadataRequest` | `200 ApiResponse<GalleryImageDTO>` |
| `DELETE /api/v1/admin/gallery/images/{id}` | `AdminGalleryController#deleteImage` | Delete image | `GALLERY_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/public/videos` | `PublicVideoController#list` | Browse public videos | Public | Query `categoryId` (UUID), `featured`; pageable size 12 | `200 ApiResponse<PageResponse<YouTubeVideoDTO>>` |
| `GET /api/v1/public/videos/{id}` | `PublicVideoController#getById` | Get public video | Public | Path `id` (UUID) | `200 ApiResponse<YouTubeVideoDTO>` |
| `GET /api/v1/admin/videos` | `AdminVideoController#list` | Filter/admin-list videos | `VIDEO_VIEW` | Query `status` (`PublicationStatus`), `categoryId` (UUID), `featured`; pageable size 20 | `200 ApiResponse<PageResponse<YouTubeVideoDTO>>` |
| `POST /api/v1/admin/videos` | `AdminVideoController#addVideo` | Add YouTube video | `VIDEO_CREATE` | JSON `YouTubeVideoRequest` | `201 ApiResponse<YouTubeVideoDTO>` |
| `PUT /api/v1/admin/videos/{id}` | `AdminVideoController#updateVideo` | Update YouTube video | `VIDEO_UPDATE` | Path `id`; JSON `YouTubeVideoRequest` | `200 ApiResponse<YouTubeVideoDTO>` |
| `PATCH /api/v1/admin/videos/{id}/status` | `AdminVideoController#updateStatus` | Change video publication status | `VIDEO_PUBLISH` | Path `id`; required query `status` (`PublicationStatus`) | `200 ApiResponse<YouTubeVideoDTO>` |
| `PATCH /api/v1/admin/videos/{id}/featured` | `AdminVideoController#setFeatured` | Set featured flag | `VIDEO_UPDATE` **or** `VIDEO_MANAGE` | Path `id`; required query `featured` (boolean) | `200 ApiResponse<YouTubeVideoDTO>` |
| `DELETE /api/v1/admin/videos/{id}` | `AdminVideoController#removeVideo` | Remove video from Summit Lab | `VIDEO_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/media` | `MediaController#listMedia` | List stored media assets | Any of `GALLERY_VIEW`, `BLOG_VIEW`, `CONSULTING_VIEW` | Pageable size 20 | `200 ApiResponse<PageResponse<MediaAssetDTO>>` |
| `POST /api/v1/admin/media/upload-image` | `MediaController#uploadImage` | Upload reusable image asset | Any of `BLOG_IMAGE_UPLOAD`, `GALLERY_CREATE`, `BLOG_CREATE`, `BLOG_UPDATE` | `multipart/form-data`: required query/form `file`; `folder` default `general`; `moduleName` default `GENERAL`; optional `referenceId` (UUID) | `200 ApiResponse<MediaAssetDTO>` |
| `DELETE /api/v1/admin/media/{id}` | `MediaController#deleteMedia` | Delete media asset | Any of `GALLERY_DELETE`, `GALLERY_MANAGE`, `BLOG_DELETE` | Path `id` (UUID); no body | `200 ApiResponse<Void>` message |

### Upload constraints

Image validation requires a non-empty image up to 10 MiB, with matching
extension, MIME type and magic bytes: JPEG, PNG, WEBP or GIF. Multipart
application limits are 15 MB per file and 20 MB per request. The gallery and
blog cover paths use the shared image validator; the reusable media upload
delegates to the same image storage service. Other handlers accept only the
listed file parts.

## Consulting and recommendations

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `GET /api/v1/public/consulting/categories` | `PublicConsultingController#categories` | List public categories | Public | None | `200 ApiResponse<List<CategoryDTO>>` |
| `GET /api/v1/public/consulting/services` | `PublicConsultingController#services` | Browse public services | Public | Query `categoryId` (UUID), `search`; pageable size 12 | `200 ApiResponse<PageResponse<ServiceDTO>>` |
| `GET /api/v1/public/consulting/services/{slug}` | `PublicConsultingController#service` | Get public service by slug | Public | Path `slug` | `200 ApiResponse<ServiceDTO>` |
| `POST /api/v1/public/consulting/enquiries` | `PublicConsultingController#submitEnquiry` | Submit consulting enquiry | Public | JSON `ConsultingRequests.EnquiryRequest` | `201 ApiResponse<EnquiryDTO>` |
| `GET /api/v1/admin/consulting/categories` | `AdminConsultingController#listCategories` | List admin categories | `CONSULTING_VIEW` | None | `200 ApiResponse<List<CategoryDTO>>` |
| `POST /api/v1/admin/consulting/categories` | `AdminConsultingController#createCategory` | Create category | `CONSULTING_CREATE` | JSON `ConsultingRequests.CategoryRequest` | `201 ApiResponse<CategoryDTO>` |
| `PUT /api/v1/admin/consulting/categories/{id}` | `AdminConsultingController#updateCategory` | Update category | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `id` (UUID); JSON `ConsultingRequests.CategoryRequest` | `200 ApiResponse<CategoryDTO>` |
| `GET /api/v1/admin/consulting/services` | `AdminConsultingController#listServices` | Filter/admin-list services | `CONSULTING_VIEW` | Query `published`, `categoryId` (UUID), `search`; pageable size 20 | `200 ApiResponse<PageResponse<ServiceDTO>>` |
| `POST /api/v1/admin/consulting/services` | `AdminConsultingController#createService` | Create service | `CONSULTING_CREATE` | JSON `ConsultingRequests.ServiceRequest` | `201 ApiResponse<ServiceDTO>` |
| `PUT /api/v1/admin/consulting/services/{id}` | `AdminConsultingController#updateService` | Update service | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `id`; JSON `ConsultingRequests.ServiceRequest` | `200 ApiResponse<ServiceDTO>` |
| `GET /api/v1/admin/consulting/enquiries` | `AdminConsultingController#listEnquiries` | Filter/list enquiries | `CONSULTING_VIEW` | Query `status` (`ConsultingEnquiryStatus`); pageable size 20 | `200 ApiResponse<PageResponse<EnquiryDTO>>` |
| `PATCH /api/v1/admin/consulting/enquiries/{id}` | `AdminConsultingController#updateEnquiry` | Update enquiry | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `id`; JSON `ConsultingRequests.EnquiryUpdateRequest` | `200 ApiResponse<EnquiryDTO>` |
| `POST /api/v1/admin/consulting/enquiries/{id}/convert` | `AdminConsultingController#convertEnquiry` | Convert enquiry to engagement | `CONSULTING_CREATE` **or** `CONSULTING_MANAGE` | Path `id`; JSON `ConsultingRequests.ConvertEnquiryRequest` | `201 ApiResponse<EngagementDTO>` |
| `GET /api/v1/admin/consulting/engagements` | `AdminConsultingController#listEngagements` | List engagements | `CONSULTING_VIEW` | Pageable size 20 | `200 ApiResponse<PageResponse<EngagementDTO>>` |
| `POST /api/v1/admin/consulting/engagements` | `AdminConsultingController#createEngagement` | Create engagement | `CONSULTING_CREATE` | JSON `ConsultingRequests.EngagementRequest` | `201 ApiResponse<EngagementDTO>` |
| `PUT /api/v1/admin/consulting/engagements/{id}` | `AdminConsultingController#updateEngagement` | Update engagement | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `id`; JSON `ConsultingRequests.EngagementRequest` | `200 ApiResponse<EngagementDTO>` |
| `GET /api/v1/admin/consulting/engagements/{engagementId}/projects` | `AdminConsultingController#listProjects` | List engagement projects | `CONSULTING_VIEW` | Path `engagementId` (UUID); pageable size 20 | `200 ApiResponse<PageResponse<ProjectDTO>>` |
| `POST /api/v1/admin/consulting/projects` | `AdminConsultingController#createProject` | Create project | `CONSULTING_CREATE` | JSON `ConsultingRequests.ProjectRequest` | `201 ApiResponse<ProjectDTO>` |
| `PUT /api/v1/admin/consulting/projects/{id}` | `AdminConsultingController#updateProject` | Update project | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `id`; JSON `ConsultingRequests.ProjectRequest` | `200 ApiResponse<ProjectDTO>` |
| `GET /api/v1/admin/consulting/projects/{projectId}/milestones` | `AdminConsultingController#listMilestones` | List project milestones | `CONSULTING_VIEW` | Path `projectId` (UUID) | `200 ApiResponse<List<MilestoneDTO>>` |
| `POST /api/v1/admin/consulting/projects/{projectId}/milestones` | `AdminConsultingController#createMilestone` | Create milestone | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `projectId`; JSON `ConsultingRequests.MilestoneRequest` | `201 ApiResponse<MilestoneDTO>` |
| `PUT /api/v1/admin/consulting/milestones/{id}` | `AdminConsultingController#updateMilestone` | Update milestone | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `id`; JSON `ConsultingRequests.MilestoneRequest` | `200 ApiResponse<MilestoneDTO>` |
| `GET /api/v1/admin/consulting/projects/{projectId}/deliverables` | `AdminConsultingController#listDeliverables` | List project deliverables | `CONSULTING_VIEW` | Path `projectId` (UUID) | `200 ApiResponse<List<DeliverableDTO>>` |
| `POST /api/v1/admin/consulting/projects/{projectId}/deliverables` | `AdminConsultingController#createDeliverable` | Create deliverable | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `projectId`; JSON `ConsultingRequests.DeliverableRequest` | `201 ApiResponse<DeliverableDTO>` |
| `PUT /api/v1/admin/consulting/deliverables/{id}` | `AdminConsultingController#updateDeliverable` | Update deliverable | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `id`; JSON `ConsultingRequests.DeliverableRequest` | `200 ApiResponse<DeliverableDTO>` |
| `GET /api/v1/admin/consulting/engagements/{engagementId}/notes` | `AdminConsultingController#listNotes` | List engagement notes | `CONSULTING_VIEW` | Path `engagementId` (UUID) | `200 ApiResponse<List<NoteDTO>>` |
| `POST /api/v1/admin/consulting/engagements/{engagementId}/notes` | `AdminConsultingController#addNote` | Add engagement note | `CONSULTING_UPDATE` **or** `CONSULTING_MANAGE` | Path `engagementId`; JSON `ConsultingRequests.NoteRequest` | `201 ApiResponse<NoteDTO>` |
| `GET /api/v1/admin/recommendations` | `ServiceRecommendationController#list` | Filter/list service recommendations | `CONSULTING_VIEW` | Optional query `status` (`RecommendationStatus`); pageable size 20, default `priorityScore,desc` | `200 ApiResponse<PageResponse<ServiceRecommendationDTO>>` |
| `GET /api/v1/admin/recommendations/{id}` | `ServiceRecommendationController#get` | Get recommendation | `CONSULTING_VIEW` | Path `id` (UUID) | `200 ApiResponse<ServiceRecommendationDTO>` |
| `POST /api/v1/admin/recommendations` | `ServiceRecommendationController#create` | Create recommendation | `CONSULTING_CREATE` | JSON `ServiceRecommendationRequest` | `201 ApiResponse<ServiceRecommendationDTO>` |
| `PATCH /api/v1/admin/recommendations/{id}/status` | `ServiceRecommendationController#updateStatus` | Update recommendation status | `CONSULTING_UPDATE` | Path `id`; JSON `RecommendationStatusRequest` | `200 ApiResponse<ServiceRecommendationDTO>` |
| `GET /api/v1/admin/recommendations/calendar` | `ServiceRecommendationController#followUpCalendar` | List follow-ups in date range | `CONSULTING_VIEW` | Optional query `from`, `to` (`LocalDate`) | `200 ApiResponse<List<ServiceRecommendationDTO>>` |
| `DELETE /api/v1/admin/recommendations/{id}` | `ServiceRecommendationController#delete` | Delete recommendation | `CONSULTING_UPDATE` | Path `id`; no body | `200 ApiResponse<Void>` message |

## Contact

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `POST /api/v1/public/contact` | `PublicContactController#submitInquiry` | Submit public contact inquiry | Public | JSON `ContactInquiryRequest` | `201 ApiResponse<ContactInquiryDTO>` |
| `GET /api/v1/admin/contact` | `AdminContactController#list` | Filter/list inquiries | `CONTACT_VIEW` | Optional query `status` (`InquiryStatus`); pageable size 20, default `createdAt,desc` | `200 ApiResponse<PageResponse<ContactInquiryDTO>>` |
| `GET /api/v1/admin/contact/{id}` | `AdminContactController#get` | Get inquiry | `CONTACT_VIEW` | Path `id` (UUID) | `200 ApiResponse<ContactInquiryDTO>` |
| `PATCH /api/v1/admin/contact/{id}/status` | `AdminContactController#updateStatus` | Update inquiry status/assignment | `CONTACT_UPDATE` | Path `id`; JSON `InquiryStatusUpdateRequest` | `200 ApiResponse<ContactInquiryDTO>` |
| `POST /api/v1/admin/contact/{id}/notes` | `AdminContactController#addNote` | Add inquiry note | `CONTACT_RESPOND` | Path `id`; JSON `InquiryNoteRequest` | `200 ApiResponse<ContactInquiryDTO>` |
| `DELETE /api/v1/admin/contact/{id}` | `AdminContactController#delete` | Delete inquiry | `CONTACT_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |

## Research, surveys and assessments

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `GET /api/v1/public/research` | `PublicResearchController#listPublished` | Browse published research projects | Public | Pageable size 12, default `publishedAt,desc` | `200 ApiResponse<PageResponse<ResearchProjectDTO>>` |
| `GET /api/v1/public/research/{slug}` | `PublicResearchController#getBySlug` | Get published project by slug | Public | Path `slug` | `200 ApiResponse<ResearchProjectDTO>` |
| `GET /api/v1/public/research/{projectId}/findings` | `PublicResearchController#listPublishedFindings` | List published findings | Public | Path `projectId` (UUID) | `200 ApiResponse<List<ResearchFindingDTO>>` |
| `GET /api/v1/admin/research/projects` | `AdminResearchController#listProjects` | Filter/list research projects | `RESEARCH_VIEW` | Query `status` (`ResearchProjectStatus`), `departmentId` (UUID), `search`; pageable size 20, default `createdAt,desc` | `200 ApiResponse<PageResponse<ResearchProjectDTO>>` |
| `GET /api/v1/admin/research/projects/{id}` | `AdminResearchController#getProject` | Get research project | `RESEARCH_VIEW` | Path `id` (UUID) | `200 ApiResponse<ResearchProjectDTO>` |
| `POST /api/v1/admin/research/projects` | `AdminResearchController#createProject` | Create research project | `RESEARCH_CREATE` | JSON `ResearchProjectRequest` | `201 ApiResponse<ResearchProjectDTO>` |
| `PUT /api/v1/admin/research/projects/{id}` | `AdminResearchController#updateProject` | Update research project | `RESEARCH_UPDATE` | Path `id`; JSON `ResearchProjectRequest` | `200 ApiResponse<ResearchProjectDTO>` |
| `PATCH /api/v1/admin/research/projects/{id}/approve` | `AdminResearchController#approveProject` | Approve project | `RESEARCH_APPROVE` | Path `id`; no body | `200 ApiResponse<ResearchProjectDTO>` |
| `PATCH /api/v1/admin/research/projects/{id}/publish` | `AdminResearchController#publishProject` | Publish project | `RESEARCH_PUBLISH` | Path `id`; no body | `200 ApiResponse<ResearchProjectDTO>` |
| `DELETE /api/v1/admin/research/projects/{id}` | `AdminResearchController#deleteProject` | Delete project | `RESEARCH_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/research/projects/{projectId}/findings` | `AdminResearchController#listFindings` | List project findings | `RESEARCH_VIEW` | Path `projectId` (UUID); pageable size 20 | `200 ApiResponse<PageResponse<ResearchFindingDTO>>` |
| `POST /api/v1/admin/research/projects/{projectId}/findings` | `AdminResearchController#addFinding` | Add finding | `RESEARCH_CREATE` | Path `projectId`; JSON `ResearchFindingRequest` | `201 ApiResponse<ResearchFindingDTO>` |
| `PATCH /api/v1/admin/research/findings/{findingId}/approve` | `AdminResearchController#approveFinding` | Approve/publish finding | `RESEARCH_APPROVE` | Path `findingId` (UUID); query `publish` default `true` | `200 ApiResponse<ResearchFindingDTO>` |
| `GET /api/v1/admin/research/summary` | `AdminResearchController#summary` | Research/survey summary | `RESEARCH_VIEW` | None | `200 ApiResponse<ResearchSurveySummaryDTO>` |
| `GET /api/v1/public/surveys` | `PublicSurveyController#listPublished` | Browse published surveys | Public | Pageable size 12, default `publishedAt,desc` | `200 ApiResponse<PageResponse<SurveyDTO>>` |
| `GET /api/v1/public/surveys/{slug}` | `PublicSurveyController#getBySlug` | Get public survey by slug | Public | Path `slug` | `200 ApiResponse<SurveyDTO>` |
| `GET /api/v1/public/surveys/share/{shareToken}` | `PublicSurveyController#getByShareToken` | Get survey using share token | Public | Path `shareToken` | `200 ApiResponse<SurveyDTO>` |
| `POST /api/v1/public/surveys/{slug}/submissions` | `PublicSurveyController#submit` | Submit survey response | Public | Path `slug`; JSON `SurveySubmissionRequest` (respondent identity/anonymous flag and answers); remote IP is also passed to service | `201 ApiResponse<SurveySubmissionDTO>` |
| `GET /api/v1/admin/surveys/templates` | `AdminSurveyController#listTemplates` | List survey templates | `SURVEY_VIEW` | None | `200 ApiResponse<List<SurveyTemplateDTO>>` |
| `POST /api/v1/admin/surveys/templates` | `AdminSurveyController#createTemplate` | Create survey template | `SURVEY_CREATE` | JSON `SurveyTemplateRequest` | `201 ApiResponse<SurveyTemplateDTO>` |
| `GET /api/v1/admin/surveys` | `AdminSurveyController#listSurveys` | Filter/list surveys | `SURVEY_VIEW` | Query `status` (`SurveyStatus`), `departmentId` (UUID), `search`; pageable size 20, default `createdAt,desc` | `200 ApiResponse<PageResponse<SurveyDTO>>` |
| `GET /api/v1/admin/surveys/{id}` | `AdminSurveyController#getSurvey` | Get admin survey | `SURVEY_VIEW` | Path `id` (UUID) | `200 ApiResponse<SurveyDTO>` |
| `POST /api/v1/admin/surveys` | `AdminSurveyController#createSurvey` | Create survey | `SURVEY_CREATE` | JSON `SurveyRequest` (survey metadata, schedule/options, sections/questions) | `201 ApiResponse<SurveyDTO>` |
| `PUT /api/v1/admin/surveys/{id}` | `AdminSurveyController#updateSurvey` | Update survey | `SURVEY_UPDATE` | Path `id`; JSON `SurveyRequest` | `200 ApiResponse<SurveyDTO>` |
| `PATCH /api/v1/admin/surveys/{id}/publish` | `AdminSurveyController#publishSurvey` | Publish survey | `SURVEY_PUBLISH` | Path `id`; no body | `200 ApiResponse<SurveyDTO>` |
| `PATCH /api/v1/admin/surveys/{id}/close` | `AdminSurveyController#closeSurvey` | Close survey | `SURVEY_UPDATE` | Path `id`; no body | `200 ApiResponse<SurveyDTO>` |
| `DELETE /api/v1/admin/surveys/{id}` | `AdminSurveyController#deleteSurvey` | Delete survey | `SURVEY_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/surveys/{id}/submissions` | `AdminSurveyController#listSubmissions` | List survey submissions | `SURVEY_RESPONSES_VIEW` | Path `id`; pageable size 20 | `200 ApiResponse<PageResponse<SurveySubmissionDTO>>` |
| `GET /api/v1/admin/surveys/{id}/analytics` | `AdminSurveyController#analytics` | Analyze survey responses | `SURVEY_ANALYTICS_VIEW` | Path `id` | `200 ApiResponse<SurveyAnalyticsDTO>` |
| `GET /api/v1/admin/surveys/calendar` | `AdminSurveyController#calendar` | List scheduled survey-window events | `SURVEY_VIEW` | None | `200 ApiResponse<List<SurveyScheduleEventDTO>>` |
| `GET /api/v1/assessments` | `AssessmentController#list` | Filter/list assessments | `ASSESSMENT_VIEW` | Query `status` (`AssessmentStatus`), `departmentId` (UUID), `search`; pageable size 20, default `createdAt,desc` | `200 ApiResponse<PageResponse<AssessmentDTO>>` |
| `GET /api/v1/assessments/{id}` | `AssessmentController#get` | Get assessment | Authenticated | Path `id` (UUID) | `200 ApiResponse<AssessmentDTO>` |
| `POST /api/v1/assessments` | `AssessmentController#create` | Create assessment | `ASSESSMENT_CREATE` | JSON `AssessmentRequest` (assessment settings, sections and questions) | `201 ApiResponse<AssessmentDTO>` |
| `PATCH /api/v1/assessments/{id}/publish` | `AssessmentController#publish` | Publish assessment | `ASSESSMENT_PUBLISH` | Path `id`; no body | `200 ApiResponse<AssessmentDTO>` |
| `PATCH /api/v1/assessments/{id}/close` | `AssessmentController#close` | Close assessment | `ASSESSMENT_UPDATE` | Path `id`; no body | `200 ApiResponse<AssessmentDTO>` |
| `DELETE /api/v1/assessments/{id}` | `AssessmentController#delete` | Delete assessment | `ASSESSMENT_DELETE` | Path `id`; no body | `200 ApiResponse<Void>` message |
| `POST /api/v1/assessments/{id}/submissions` | `AssessmentController#submit` | Submit assessment answers | Authenticated | Path `id`; JSON `AssessmentSubmissionRequest` (`answers`) | `201 ApiResponse<AssessmentSubmissionDTO>` |
| `GET /api/v1/assessments/{id}/submissions` | `AssessmentController#listSubmissions` | List assessment results | `ASSESSMENT_RESULTS_VIEW` | Path `id`; pageable size 20 | `200 ApiResponse<PageResponse<AssessmentSubmissionDTO>>` |

## Messages, notifications, reporting, visitors and workflows

| Method and URL | Controller#method | Purpose | Access | Inputs | Success |
|---|---|---|---|---|---|
| `POST /api/v1/messages` | `MessageController#send` | Send internal message | Authenticated | JSON `MessageRequestDTO` | `201 ApiResponse<MessageDTO>` |
| `GET /api/v1/messages/inbox` | `MessageController#inbox` | Get paged inbox | Authenticated | Pageable size 20 | `200 ApiResponse<PageResponse<MessageDTO>>` |
| `GET /api/v1/messages/sent` | `MessageController#sent` | Get paged sent messages | Authenticated | Pageable size 20 | `200 ApiResponse<PageResponse<MessageDTO>>` |
| `PATCH /api/v1/messages/{id}/read` | `MessageController#markAsRead` | Mark message read | Authenticated | Path `id` (UUID) | `200 ApiResponse<MessageDTO>` |
| `GET /api/v1/notifications` | `NotificationController#list` | List current user's notifications | Authenticated | Pageable size 20 | `200 ApiResponse<PageResponse<NotificationDTO>>` |
| `GET /api/v1/notifications/unread-count` | `NotificationController#unreadCount` | Count unread notifications | Authenticated | None | `200 ApiResponse<Map<unreadCount,Long>>` |
| `PATCH /api/v1/notifications/{id}/read` | `NotificationController#markAsRead` | Mark notification read | Authenticated | Path `id` (UUID) | `200 ApiResponse<NotificationDTO>` |
| `PATCH /api/v1/notifications/read-all` | `NotificationController#markAllAsRead` | Mark all notifications read | Authenticated | No body | `200 ApiResponse<Void>` message |
| `GET /api/v1/admin/dashboard` | `DashboardController#getOverview` | Build dashboard overview | `REPORT_VIEW` | Optional query `departmentId` (UUID), `from`, `to` (ISO date-time `Instant`) | `200 ApiResponse<DashboardOverviewDTO>` |
| `GET /api/v1/admin/reports/executive` | `ReportController#getExecutiveReport` | Build executive report payload | `REPORT_VIEW` | Optional query `departmentId` (UUID), `from`, `to` (ISO date-time `Instant`) | `200 ApiResponse<ExecutiveReportPayload>` |
| `GET /api/v1/admin/reports/executive/pdf` | `ReportController#downloadExecutivePdf` | Download executive PDF | `REPORT_EXPORT` | Same optional filters as executive report | `200 application/pdf` bytes; attachment `summit-executive-report.pdf` |
| `GET /api/v1/admin/reports/executive/excel` | `ReportController#downloadExecutiveExcel` | Download executive spreadsheet | `REPORT_EXPORT` | Same optional filters as executive report | `200` XLSX bytes; attachment `summit-executive-report.xlsx` |
| `GET /api/v1/admin/visitors/events` | `AdminVisitorController#listEvents` | List visitor events | `REPORT_VIEW` | Pageable size 25, default `visitedAt,desc` | `200 ApiResponse<PageResponse<VisitorEventDTO>>` |
| `GET /api/v1/admin/visitors/summary` | `AdminVisitorController#summary` | Summarize visitor activity | `REPORT_VIEW` | Query `days` default `30` | `200 ApiResponse<VisitorSummaryDTO>` |
| `POST /api/v1/public/visitors/events` | `PublicVisitorController#trackEvent` | Record visitor event | Public | JSON `VisitorEventRequest`; remote address and User-Agent are collected from request | `201 ApiResponse<VisitorEventDTO>` |
| `GET /api/v1/admin/workflows` | `WorkflowController#list` | Filter/list workflow requests | Authenticated | Optional query `status` (`WorkflowStatus`); pageable size 20 | `200 ApiResponse<PageResponse<WorkflowApprovalDTO>>` |
| `POST /api/v1/admin/workflows` | `WorkflowController#submit` | Submit workflow request | Authenticated | JSON `WorkflowSubmitRequest` | `201 ApiResponse<WorkflowApprovalDTO>` |
| `POST /api/v1/admin/workflows/{id}/decide` | `WorkflowController#decide` | Decide workflow request | Any of `BLOG_PUBLISH`, `SURVEY_PUBLISH`, `ASSESSMENT_PUBLISH`, `CONSULTING_MANAGE`, `TRAINING_MANAGE` | Path `id` (UUID); JSON `WorkflowDecisionRequest` | `200 ApiResponse<WorkflowApprovalDTO>` |

## Operational and conditional routes

These are configured outside the application controllers:

| Method and URL | Access / condition | Result |
|---|---|---|
| `GET /actuator/health` and `GET /actuator/health/**` | Public; only health is exposed by Actuator | Actuator health payload |
| `GET /actuator/info` | Public; exposed by Actuator | Actuator info payload |
| `/v3/api-docs/**`, `/swagger-ui/**`, `/swagger-ui.html` | Available only when `app.openapi.enabled=true`; permitted by security when enabled | OpenAPI/Swagger UI |
| `/api/v1/external/**` | No implemented controller routes were found; the isolated security chain denies all requests | Denied |

## Coverage gaps and inconsistencies found

- **Workflow access is broader than other admin modules:** listing and submitting
  under `/api/v1/admin/workflows` require only authentication, while deciding
  requires one of five explicit permissions. This is the implemented policy,
  not an assumed admin-only rule.
- **Assessments are not in the public route namespace:** assessment reads and
  answer submissions are under `/api/v1/assessments`; `GET /{id}` and
  `POST /{id}/submissions` require authentication, even though public surveys
  are separately exposed under `/api/v1/public/surveys`.
- **Department active-list access is authentication-only:** unlike the other
  `/api/v1/admin/departments` handlers, `/active` has no permission check.
- **No public/admin update/delete route for some resources:** implementation
  provides no gallery category list/update/delete administration routes, no
  training category list/update/delete admin routes, and no public directory
  of YouTube video categories. These are absent mappings, not undocumented
  endpoints.
- **No endpoint-specific `204` or `202` statuses:** successful deletes and
  asynchronous-looking workflow actions currently respond `200`; create
  methods explicitly respond `201`.
- The scanned controller mappings contain no duplicate method/path pairs.
  Static routes such as `/api/v1/admin/surveys/calendar` coexist with
  `/{id}` using distinct path specificity.

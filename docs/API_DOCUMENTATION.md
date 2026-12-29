# FindIt REST API Documentation

**Base URL:** `http://localhost:5000/api` (proxied automatically via `/api` on `http://localhost:5173`)  
**Authentication:** HTTP-only cookie `findit_token` and/or `Authorization: Bearer <token>` header.  
**Validation:** Parameterized routes enforce `validateObjectIdParam` (`400` on malformed ObjectIds) alongside `express-validator` payload schemas.

---

## 1. Health Check

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Returns API service status and timestamp |

---

## 2. Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Registers a student (`role` forced to `student`), hashes password via bcrypt, returns JWT + user |
| `POST` | `/auth/login` | Public | Authenticates via email or `studentId`; `portal: "admin"` enforces admin role |
| `POST` | `/auth/logout` | Protected | Clears HTTP-only `findit_token` cookie and records logout event |
| `GET` | `/auth/me` | Protected | Returns authenticated user profile (including `avatarImage`) and summary counts |
| `PUT` | `/auth/change-password` | Protected | Verifies `currentPassword` and updates bcrypt hash for `newPassword` |

---

## 3. Lost & Found Items (`/api/items`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/items` | Public (`optionalAuth`) | Lists `approved`, non-expired items filtered by `type`, `category`, `location`, `colour`, `status`, `q`, `dateFrom`, `dateTo`, `sort`, `page`, `limit` |
| `GET` | `/items/stats` | Public | Returns live metrics (`totalReports`, `activeLost`, `activeFound`, `returnedCount`, `recoveryRate`, `registeredStudents`, `categoryCounts`) |
| `GET` | `/items/suggestions?q=...` | Public | Returns live autocomplete suggestions across approved item titles, categories, and campus zones |
| `POST` | `/items/check-duplicates` | Protected | Evaluates a draft report against active same-type items to warn of potential duplicates |
| `GET` | `/items/mine` | Protected | Returns all reports submitted by the authenticated user (including `pending`, `rejected`, and `expiresAt`) |
| `GET` | `/items/:id` | Public / Owner+Admin if pending | Returns item details, `smartMatches` (weighted breakdown), `isBookmarked`, and `myClaim` |
| `POST` | `/items` | Protected | Creates Lost/Found report (`multipart/form-data`, up to 4 images, 30-day default `expiresAt`), returns instant `smartMatches` |
| `PUT` | `/items/:id` | Owner or Admin | Updates report attributes, manages retained vs newly uploaded images, removes deleted files |
| `PATCH` | `/items/:id/return` | Owner or Admin | Marks item `status: "returned"`, timestamps `returnedAt`, logs audit entry |
| `PATCH` | `/items/:id/renew` | Owner or Admin | Extends item `expiresAt` by `+30` days, increments `renewalCount`, sends notification |
| `POST` | `/items/:id/flag` | Protected | Submits a `ListingFlag` (`spam`, `duplicate`, `fake`, `inappropriate`, `harassment`, `other`) |
| `DELETE` | `/items/:id` | Owner or Admin | Deletes report, local uploaded photos, bookmarks, flags, and related claims |

---

## 4. Ownership Claims (`/api/claims`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/claims` | Protected | Submits private ownership evidence (`multipart/form-data` with optional `proofImage`), initializes `receiptNumber` & `timeline[]` |
| `GET` | `/claims/mine` | Protected | Returns `submittedClaims` (full private proof + timeline) and `receivedClaims` (sensitive proof redacted) |
| `GET` | `/claims/:id` | Claimant or Admin | Returns full claim details; returns `403` to unauthorized users |
| `GET` | `/claims/:id/receipt` | Claimant or Admin | Returns official handover receipt payload for `approved` claims (`400` if not yet approved) |
| `PATCH` | `/claims/:id/withdraw` | Claimant | Withdraws a `pending` claim, appends timeline step, restores item status |

---

## 5. Bookmarks & Notifications

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/bookmarks` | Protected | Lists saved items for the authenticated user |
| `POST` | `/bookmarks/:itemId` | Protected | Toggles bookmark state (`{ bookmarked: true | false }`) |
| `DELETE` | `/bookmarks/:itemId` | Protected | Removes item from bookmarks |
| `GET` | `/notifications` | Protected | Lists notifications (`?filter=all|unread`) plus `unreadCount` (enforces user notification preferences on creation) |
| `PATCH` | `/notifications/read-all` | Protected | Marks all unread notifications as read |
| `PATCH` | `/notifications/:id/read` | Protected | Marks single notification as read |
| `DELETE` | `/notifications/:id` | Protected | Deletes notification |

---

## 6. User Dashboard, Avatars, Search Preferences & Activity (`/api/users`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/users/dashboard` | Protected | Aggregates personal counters, recent reports, smart matches, and notifications |
| `PUT` | `/users/profile` | Protected | Updates `name`, `department`, `phone`, `bio`, and `preferences` (`theme`, `matchAlerts`, `claimAlerts`, `statusUpdates`) |
| `POST` | `/users/avatar` | Protected | Uploads local profile avatar (`avatars/`, max 2 MB) and deletes old avatar file |
| `DELETE` | `/users/avatar` | Protected | Removes uploaded avatar and restores initials badge |
| `GET` | `/users/activity` | Protected | Returns paginated personal `ActivityLogs` history |
| `GET` | `/users/search-preferences` | Protected | Returns persisted `searchHistory` and `savedSearches` |
| `POST` | `/users/search-history` | Protected | Records recent search keyword (capped at 10) |
| `DELETE` | `/users/search-history` | Protected | Clears search history |
| `POST` | `/users/saved-searches` | Protected | Saves named search filter preset (capped at 10) |
| `DELETE` | `/users/saved-searches/:searchId` | Protected | Deletes a saved search preset |

---

## 7. Feedback & Recovery Stories (`/api/feedback`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/feedback/stories` | Public | Returns recent reviewed/resolved high-rated recovery testimonials |
| `POST` | `/feedback` | Public (`optionalAuth`) | Submits feedback (`general`, `recovery_story`, `feature`, `bug`) with rating 1–5 |
| `GET` | `/feedback/mine` | Protected | Returns user's submitted feedback and admin replies |

---

## 8. Administrator Operations (`/api/admin`)

All endpoints under `/api/admin` strictly require `protect` + `authorize('admin')`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/admin/analytics` | Aggregates KPIs, recovery rate %, monthly trends, category distribution, and campus hotspots |
| `GET` | `/admin/items` | Lists all reports across `pending`, `approved`, `rejected`, and `returned` with pagination |
| `PATCH` | `/admin/items/:id/review` | Approves or rejects a report; triggers Smart Match notifications on approval |
| `DELETE` | `/admin/items/:id` | Removes inappropriate listing, deletes media, and notifies reporter |
| `GET` | `/admin/claims` | Lists claims queue with full private `ownershipProof`, `identifyingMarks`, `proofImage`, and timeline |
| `PATCH` | `/admin/claims/:id/review` | Approves or rejects claim; updates timeline, issues receipt #, marks item returned, notifies parties |
| `GET` | `/admin/users` | Lists students with per-user report and claim counts |
| `PATCH` | `/admin/users/:id/status` | Toggles student `isActive` (`Active` / `Suspended`) |
| `GET` | `/admin/flags` | Lists student-reported inappropriate listing flags |
| `PATCH` | `/admin/flags/:id` | Dismisses flag or removes offending listing (`action: 'dismiss' | 'remove_item'`) |
| `GET` | `/admin/feedback` | Lists user feedback filtered by `status` or `type` |
| `PATCH` | `/admin/feedback/:id` | Updates feedback status (`new` / `reviewed` / `resolved`) and sends `adminReply` notification |
| `GET` | `/admin/uploads/audit` | Dry-run scan comparing `uploads/` disk files against MongoDB references |
| `POST` | `/admin/uploads/cleanup` | Safely removes orphaned unreferenced uploaded image files |
| `GET` | `/admin/logs` | Lists paginated `ActivityLogs` filtered by `entityType`, `action`, or query |
| `GET` | `/admin/export?type=items\|claims\|logs` | Streams downloadable RFC-4180 escaped CSV dataset |

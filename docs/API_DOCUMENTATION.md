# FindIt REST API Documentation

**Base URL:** `http://localhost:5000/api` (proxied automatically via `/api` on `http://localhost:5173`)  
**Authentication:** HTTP-only cookie `findit_token` and/or `Authorization: Bearer <token>` header.

---

## 1. Health Check

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Returns API service status and timestamp |

---

## 2. Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Registers a new student (`role` locked to `student`), hashes password via bcrypt, returns JWT + user |
| `POST` | `/auth/login` | Public | Authenticates via email or `studentId`; optional `portal: "admin"` enforces admin role |
| `POST` | `/auth/logout` | Protected | Clears HTTP-only `findit_token` cookie and records logout event |
| `GET` | `/auth/me` | Protected | Returns authenticated user profile and unread notification/report/claim/bookmark counts |
| `PUT` | `/auth/change-password` | Protected | Verifies `currentPassword` and updates bcrypt hash for `newPassword` |

---

## 3. Lost & Found Items (`/api/items`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/items` | Public (`optionalAuth`) | Lists `approved` items filtered by `type`, `category`, `location`, `colour`, `status`, `q`, `dateFrom`, `dateTo`, `sort`, `page`, `limit` |
| `GET` | `/items/stats` | Public | Returns live homepage metrics (`totalReports`, `activeLost`, `activeFound`, `returnedCount`, `recoveryRate`, `registeredStudents`, `categoryCounts`) |
| `GET` | `/items/mine` | Protected | Returns all reports submitted by the authenticated user (including `pending` and `rejected`) |
| `GET` | `/items/:id` | Public / Owner+Admin if pending | Returns full item details, `smartMatches` array (with weighted breakdown), `isBookmarked`, and `myClaim` |
| `POST` | `/items` | Protected | Creates Lost or Found report (`multipart/form-data`, up to 4 images in `images[]`), returns instant `smartMatches` |
| `PUT` | `/items/:id` | Owner or Admin | Updates report attributes, manages retained vs newly uploaded images, cleans deleted files |
| `PATCH` | `/items/:id/return` | Owner or Admin | Marks item `status: "returned"`, timestamps `returnedAt`, logs audit entry |
| `DELETE` | `/items/:id` | Owner or Admin | Deletes report, local uploaded photos, bookmarks, and related claims |

---

## 4. Ownership Claims (`/api/claims`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/claims` | Protected | Submits private ownership evidence (`multipart/form-data` with optional `proofImage`) for an approved, unreturned item |
| `GET` | `/claims/mine` | Protected | Returns `submittedClaims` (full private proof) and `receivedClaims` (sensitive proof redacted for non-admin finders) |
| `GET` | `/claims/:id` | Claimant or Admin | Returns full claim details; returns `403` to any unauthorized user |
| `PATCH` | `/claims/:id/withdraw` | Claimant | Withdraws a `pending` claim and restores item status to `active` if no other pending claims remain |

---

## 5. Bookmarks (`/api/bookmarks`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/bookmarks` | Protected | Lists saved items for the authenticated user |
| `POST` | `/bookmarks/:itemId` | Protected | Toggles bookmark state (`{ bookmarked: true | false }`) |
| `DELETE` | `/bookmarks/:itemId` | Protected | Removes item from bookmarks |

---

## 6. Notifications (`/api/notifications`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/notifications` | Protected | Lists notifications (`?filter=all|unread`) plus `unreadCount` |
| `PATCH` | `/notifications/:id/read` | Protected | Marks a single notification as read |
| `PATCH` | `/notifications/read-all` | Protected | Marks all unread notifications as read |
| `DELETE` | `/notifications/:id` | Protected | Deletes a notification |

---

## 7. User Dashboard & Profile (`/api/users`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/users/dashboard` | Protected | Aggregates personal counters, recent reports, smart match recommendations, and recent notifications |
| `PUT` | `/users/profile` | Protected | Updates `name`, `department`, `phone`, `bio`, and `preferences` (`theme`, `matchAlerts`, `claimAlerts`, `statusUpdates`) |

---

## 8. Administrator Operations & Analytics (`/api/admin`)

All endpoints under `/api/admin` strictly require `protect` + `authorize('admin')`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/admin/analytics` | Aggregates KPIs, recovery rate %, monthly trends, category distribution, and campus location hotspots |
| `GET` | `/admin/items` | Lists all reports across `pending`, `approved`, `rejected`, and `returned` with search & pagination |
| `PATCH` | `/admin/items/:id/review` | Approves or rejects a student report (`approvalStatus`, `rejectionReason`); triggers Smart Match notifications on approval |
| `DELETE` | `/admin/items/:id` | Removes inappropriate listing, deletes media, and notifies submitting student |
| `GET` | `/admin/claims` | Lists claims queue with full private `ownershipProof`, `identifyingMarks`, and `proofImage` |
| `PATCH` | `/admin/claims/:id/review` | Approves or rejects claim; approval closes item as `returned`, rejects competing claims, and notifies stakeholders |
| `GET` | `/admin/users` | Lists students with per-user report and claim counts |
| `PATCH` | `/admin/users/:id/status` | Toggles student account `isActive` (`Active` / `Suspended`) |
| `GET` | `/admin/logs` | Lists paginated `ActivityLogs` filtered by `entityType`, `action`, or search query |
| `GET` | `/admin/export?type=items\|claims\|logs` | Streams downloadable RFC-4180 escaped CSV file |

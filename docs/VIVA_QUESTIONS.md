# 50 Technical Viva Questions & Answers — FindIt Campus Lost & Found Portal

**Prepared for Holistic Assessment Defense** | **Project Author:** Nikhil Tyagi

---

### Section A: Architecture & MERN Fundamentals

1. **What problem does FindIt solve on a college campus?**  
   It replaces scattered chat messages and manual security logs with a centralized, searchable, privacy-protected campus portal featuring automated Smart Matching and admin-verified handovers.

2. **Why did you choose the MERN stack (MongoDB, Express, React, Node.js)?**  
   MERN provides a unified JavaScript/JSON ecosystem from database schemas to UI state, high developer productivity, flexible document models for diverse item attributes, and clean separation between REST APIs and reactive views.

3. **How does the React Vite frontend communicate with the Express backend locally?**  
   Axios sends requests to `/api/...`, and Vite's development proxy (`client/vite.config.js`) forwards `/api` and `/uploads` transparently to `http://127.0.0.1:5000`, keeping cookies first-party on `localhost:5173`.

4. **Why did you separate `server/app.js` from `server/server.js`?**  
   `createApp()` constructs the Express middleware and route pipeline without binding a network port, enabling Supertest integration tests to invoke endpoints directly in parallel or sequentially without `EADDRINUSE` conflicts.

5. **How is the project structured so `npm run dev` launches both servers?**  
   The root `package.json` uses `concurrently` to execute `npm --prefix server run dev` (`node --watch server.js`) and `npm --prefix client run dev` (`vite`) together from one terminal command.

6. **Why does FindIt run 100% locally without cloud dependencies?**  
   All data is persisted in local MongoDB (`mongodb://127.0.0.1:27017/findit`), images reside on disk under `server/uploads/`, fonts are bundled locally via `@fontsource`, and Smart Matching executes deterministically inside Node.js.

7. **How are domain constants synchronized between backend and frontend?**  
   Shared enumerations (`ITEM_CATEGORIES`, `CAMPUS_LOCATIONS`, `SMART_MATCH_WEIGHTS`) live centrally in `server/config/constants.js` and `client/src/utils/constants.js`, preventing schema drift across models, validators, and UI selects.

8. **What happens during `npm install` at the repository root?**  
   Root `npm install` installs `concurrently` and runs a `postinstall` hook (`npm --prefix server install && npm --prefix client install`) so both workspaces install cleanly with one command.

9. **How does `asyncHandler` improve Express controllers?**  
   It wraps asynchronous route controllers in `Promise.resolve(...).catch(next)`, routing rejected promises directly to the centralized Express error handler without repetitive `try/catch` boilerplate.

10. **What is the difference between `ItemsCatalogView` and `ItemForm` reuse?**  
    Instead of duplicating filtering or upload logic across Browse, Lost, Found, Report Lost, Report Found, and Edit Item pages, parameterized shared components encapsulate query-param sync, validation, and Multer `FormData` submission.

---

### Section B: MongoDB & Database Design

11. **Which six MongoDB collections power FindIt?**  
    `Users`, `Items`, `Claims`, `Notifications`, `Bookmarks`, and `ActivityLogs`.

12. **Why did you define a weighted text index on `Items`?**  
    A compound text index on `title` (10), `brand` (5), `category` (4), `colour` (3), `location` (3), and `description` (2) prioritizes item names and brands while accelerating keyword searches.

13. **What other database indexes exist and why?**  
    `Users` indexes `email` (unique) and `studentId` (unique sparse); `Items` has compound indexes on `{ type, approvalStatus, status, createdAt }` and `{ reportedBy, createdAt }`; `Bookmarks` enforces uniqueness on `{ user, item }`; `Notifications` indexes `{ recipient, isRead, createdAt }`; `ActivityLogs` indexes `{ createdAt, action }`.

14. **Why is `studentId` marked `sparse: true` on the `User` schema?**  
    Sparse indexing enforces uniqueness across non-null student IDs while avoiding collisions if an administrative or system record ever omits a student roll number.

15. **How does `Bookmark` guarantee a student cannot save the same item twice?**  
    A unique compound MongoDB index on `{ user: 1, item: 1 }` prevents duplicate documents even under rapid concurrent toggle clicks.

16. **How does Mongoose avoid double-hashing passwords when a user updates their profile?**  
    The `User` `pre('save')` middleware checks `if (!this.isModified('password')) return next();` before calling `bcrypt.genSalt(12)` and `bcrypt.hash`.

17. **Why is `password` marked `select: false` on the `User` schema?**  
    It excludes password hashes from all default `.find()` and `.populate()` queries unless explicitly requested via `.select('+password')` inside login and password-change handlers.

18. **How do Admin Analytics compute monthly trends and category distributions?**  
    Using MongoDB Aggregation Pipelines (`Item.aggregate`) with `$match`, `$group` (`$year`, `$month`, `$cond`), and `$sort` rather than loading entire collections into Node memory.

19. **How does `npm run seed` keep re-runs safe and deterministic?**  
    `server/scripts/seed.js` clears all six collections cleanly before inserting 1 admin, 10 students, 30 items with generated local SVG thumbnails, sample claims, bookmarks, notifications, and logs.

20. **How are orphaned files prevented when a report is updated or deleted?**  
    `updateItem` compares `retainedImages` against existing `images` and deletes removed local files via `deleteUploadedFile()`, while `deleteItem` removes item photos and related claim proof photos before cascading document deletion.

---

### Section C: Security, Authentication & Privacy

21. **How does FindIt prevent privilege escalation during student registration?**  
    `authController.register` ignores any `role` property sent in `req.body` and hardcodes `role: 'student'`.

22. **How are JWT sessions delivered and read by the backend?**  
    Tokens are signed with `jsonwebtoken`, issued in an `httpOnly`, `SameSite=Lax` cookie (`findit_token`), and also accepted via `Authorization: Bearer` headers through `extractToken()`.

23. **How does the dedicated Admin Login page prevent student accounts from entering?**  
    `AdminLoginPage` submits `portal: 'admin'` to `/api/auth/login`, where the backend rejects non-admin accounts with HTTP `403`, complemented by `<ProtectedRoute requireAdmin>` on the frontend.

24. **What is the difference between `protect` and `optionalAuth` middleware?**  
    `protect` rejects unauthenticated or suspended users with `401`/`403`, whereas `optionalAuth` inspects valid sessions on public routes (like `GET /api/items`) to enrich cards with `isBookmarked` without blocking guests.

25. **How does FindIt protect private ownership evidence in `Claims`?**  
    `ownershipProof`, `identifyingMarks`, and `proofImage` are stored in `Claims` (not `Items`). `GET /api/claims/:id` restricts access strictly to `claimant` or `admin`, and `GET /api/claims/mine` redacts raw proof text when returning incoming claims to finders.

26. **What happens if a student submits an item listing — why is its initial `approvalStatus` `pending`?**  
    Student submissions enter the admin moderation queue (`pending`) so moderators prevent spam or inappropriate content before public publication, while the reporter can immediately view Smart Matches and manage it in My Reports.

27. **How does `express-rate-limit` protect authentication endpoints?**  
    `authRateLimiter` restricts `/api/auth/login` and `/api/auth/register` to 40 requests per 15-minute window per IP (skipped automatically during `NODE_ENV === 'test'`).

28. **How does Multer prevent malicious file uploads?**  
    `uploadMiddleware.js` validates both `file.mimetype` and file extension against a strict `jpg/jpeg/png/webp` allowlist, caps file sizes at 5 MB (`LIMIT_FILE_SIZE`), limits item attachments to 4 photos, and writes randomized hex filenames.

29. **How does `deleteUploadedFile` avoid path-traversal vulnerabilities?**  
    It restricts paths to `/uploads/...`, preserves `/uploads/demo/...`, and checks `resolved.startsWith(UPLOADS_ROOT)` before invoking `fs.unlinkSync`.

30. **How does CSV export mitigate Excel formula injection?**  
    `toCsvCell()` wraps cells in RFC-4180 quotes and prepends an apostrophe `'` if a cell starts with `=`, `+`, `-`, or `@`.

---

### Section D: Smart Matching Engine

31. **Explain the exact weights used by FindIt's Smart Matching algorithm.**  
    Item Name `30%`, Category `25%`, Colour `15%`, Location `15%`, Brand `10%`, Description Keywords `5%` (summing to `100%`).

32. **How does `smartMatcher.js` compare Item Names without an external LLM?**  
    It normalizes strings, strips punctuation and stop-words, and blends Jaccard token overlap with containment and 4-character prefix stemming (so `"AirPod"` matches `"AirPods"`).

33. **How does colour matching handle close shades like `Blue` and `Navy`?**  
    Colours map to perceptual colour families (`COLOUR_FAMILIES`). Exact matches score `1.0`, same-family shades score `0.72`, and `Multi-colour` gets a partial `0.35` score.

34. **How does campus location proximity work?**  
    Exact location matches score `1.0`; buildings within the same physical campus cluster (`CAMPUS_CLUSTERS`, e.g., Academic Block A & CS Lab) score `0.65`; `Campus Security Desk` scores `0.45` since found items are frequently turned in there.

35. **How are generic/unbranded items handled in Brand scoring?**  
    Placeholders like `"Generic / Unbranded"` or `"N/A"` do not score a false 100% match against real brands — two generic items score `0.40`, while generic vs named brand scores `0.15`.

36. **Which items are excluded from Smart Match results?**  
    Self (`_id` match), same-type items (Lost vs Lost), `rejected` reports, already `returned` items, and candidates scoring below the `35%` confidence threshold.

37. **When do Smart Match notifications trigger automatically?**  
    When a report is published/approved (`approvalStatus === 'approved'`) and matches an opposite-type listing with score `>= 60%`, `createBulkNotifications()` alerts the matched item owner.

---

### Section E: Frontend UI/UX, State & Testing

38. **How is Dark Mode implemented across Tailwind CSS and Recharts?**  
    `ThemeContext` toggles the `.dark` class on `<html>`, persists selection in `localStorage`, drives Tailwind `dark:` utilities, and passes theme-aware hex colors into Recharts tooltips, gridlines, and axes.

39. **Why did you install `@fontsource/plus-jakarta-sans` and `@fontsource/inter` locally?**  
    Bundling fonts locally guarantees crisp brand typography even completely offline or inside sandboxed assessment environments without external Google Fonts requests.

40. **How do URL query parameters stay synced on Browse, Lost, and Found pages?**  
    `ItemsCatalogView` reads and updates `useSearchParams()` whenever filters or pagination change, making filtered searches shareable and preserving state across browser navigation.

41. **How does `ImageDropzone` provide instant previews without uploading prematurely?**  
    It uses `URL.createObjectURL(file)` for local browser thumbnail previews and calls `URL.revokeObjectURL()` upon removal to prevent memory leaks.

42. **Why did you replace native `window.confirm` with `ConfirmDialog`?**  
    `ConfirmDialog` provides an accessible keyboard-dismissible (`Escape`) modal matching FindIt's design tokens and loading states during destructive actions like Delete or Suspend.

43. **How are loading states handled to avoid layout shift?**  
    Skeleton components (`ItemCardSkeleton`, `TableSkeleton`, `PageLoader`) mirror card and table geometry until async Axios responses arrive.

44. **What happens when an Admin approves an ownership claim?**  
    `reviewClaim` updates the claim to `approved`, closes the `Item` as `returned` with `returnedTo` timestamped, automatically rejects competing `pending` claims on that item, sends notifications to both students, and logs `CLAIM_APPROVED`.

45. **How did you prevent frontend bundle bloat warnings in Vite?**  
    Configured `build.rollupOptions.output.manualChunks` in `client/vite.config.js` to split `react/react-dom/react-router-dom`, `framer-motion`, and `recharts` into cacheable chunks.

46. **Why does the test database use `findit_test` instead of `findit`?**  
    `server/config/db.js` automatically selects `findit_test` when `NODE_ENV === 'test'`, guaranteeing automated Vitest suites never wipe or pollute seeded local development data.

47. **Why did you set `fileParallelism: false` in `server/vitest.config.js`?**  
    Because Supertest integration suites clean `findit_test` collections in `beforeEach`, running test files sequentially eliminates cross-suite database race conditions.

48. **What bug did running Vitest on Node v26 uncover in `ThemeContext`?**  
    Node v26 exposes `localStorage` as `undefined` in JSDOM without `--localstorage-file`; guarding `window.localStorage?.getItem` in `ThemeContext.jsx` and adding memory storage shims in `setup.js` fixed the test cleanly.

49. **What visual defect did inspecting live Chrome screenshots catch on item cards?**  
    Initial demo SVG thumbnails had top-corner badges that collided with HTML status pills and bookmark buttons; removing those SVG corner badges and moving toasts below the navbar (`top: 74px`) resolved all visual overlap.

50. **How would FindIt scale in a real multi-building university deployment?**  
    MongoDB text/compound indexes handle tens of thousands of listings, uploaded media can swap behind a storage adapter, JWT cookies support Redis session blacklisting if needed, and background workers could process OCR/barcode matching on campus ID cards.

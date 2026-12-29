# FindIt Developer Setup & Architecture Guide

Technical onboarding guide for developers extending, auditing, or testing the FindIt MERN repository.

---

## 1. Monorepo Workspace Layout

```text
Nikhil-FindIt-Campus-Portal/
├── package.json              # Root scripts: install, seed, dev, build, test
├── .env.example              # Local configuration template
├── server/
│   ├── app.js                # Express app factory (testable without TCP bind)
│   ├── server.js             # HTTP server bootstrap + graceful shutdown
│   ├── config/
│   │   ├── constants.js      # Shared categories, locations, smart match weights, limits
│   │   └── db.js             # Mongoose connection (findit vs findit_test isolation)
│   ├── models/               # 8 Mongoose schemas (User, Item, Claim, Notification, Bookmark, ActivityLog, Feedback, ListingFlag)
│   ├── middleware/           # authMiddleware, errorMiddleware, rateLimiter, uploadMiddleware, validateObjectId, validators
│   ├── controllers/          # auth, item, claim, bookmark, notification, user, feedback, admin
│   ├── routes/               # 8 modular Express routers mounted under /api/*
│   ├── utils/                # smartMatcher, pagination, notificationService, activityLogger, tokenUtils, uploadCleanup, demoImageGenerator
│   ├── scripts/              # seed.js, seedData.js, cleanupUploads.js
│   ├── uploads/              # Local persistent storage (items/, claims/, avatars/, demo/)
│   └── tests/                # 7 Vitest + Supertest suites
├── client/
│   ├── vite.config.js        # Dev proxy (/api, /uploads -> :5000), manualChunks, Vitest JSDOM setup
│   ├── tailwind.config.js    # Class-based dark mode, Plus Jakarta Sans & Inter fonts, brand tokens
│   ├── src/
│   │   ├── context/          # AuthContext, ThemeContext
│   │   ├── hooks/            # useRecentlyViewed
│   │   ├── services/         # api.js, authService.js, itemService.js, portalServices.js
│   │   ├── components/       # common/, illustrations/, items/, layout/, admin/
│   │   ├── pages/            # auth/, items/, dashboard/, admin/, info/, HomePage.jsx
│   │   └── tests/            # 3 Vitest + React Testing Library suites
└── docs/                     # Diagrams, screenshots, manuals, API docs, Viva Q&A, Project Report PDF
```

---

## 2. Environment Variables

Copy `.env.example` to `.env` if you want to override defaults:
- `PORT=5000`
- `MONGO_URI=mongodb://127.0.0.1:27017/findit`
- `TEST_MONGO_URI=mongodb://127.0.0.1:27017/findit_test`
- `JWT_SECRET=...`
- `CLIENT_URL=http://localhost:5173`
- `MAX_FILE_SIZE_MB=5`

---

## 3. Running Commands

| Script | Behavior |
|---|---|
| `npm install` | Installs root `concurrently` plus `server/` and `client/` packages via `postinstall` |
| `npm run seed` | Clears and seeds all collections + generates 30 local SVG thumbnails in `server/uploads/demo/` |
| `npm run dev` | Starts backend (`node --watch server.js`) and Vite dev server (`http://localhost:5173`) concurrently |
| `npm run build` | Compiles production bundle (`client/dist/`) with split `vendor`, `motion`, and `charts` chunks |
| `npm test` | Executes backend Vitest sequentially (`fileParallelism: false` on `findit_test`) followed by client Vitest |
| `node server/scripts/cleanupUploads.js --dry-run` | Audits local upload directories for unreferenced files from CLI |

---

## 4. Key Architectural Conventions

- **Test Database Isolation:** Setting `NODE_ENV=test` automatically routes Mongoose to `findit_test` and bypasses rate limiting (`skip: isTestEnv`) so integration specs never disturb seeded development records.
- **Vite First-Party Cookie Proxy:** Axios uses `baseURL: '/api'` with `withCredentials: true`, proxied by Vite so HTTP-only `findit_token` cookies behave identically to same-origin production deployments.
- **Privacy Redaction Pattern:** Private ownership fields (`ownershipProof`, `identifyingMarks`, `proofImage`) reside strictly in `Claim` documents and are omitted or redacted for anyone other than the submitting claimant or an authenticated `admin`.

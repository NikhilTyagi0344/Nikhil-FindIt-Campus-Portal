# FindIt Local Installation & Setup Guide

Everything in FindIt runs **100% locally** with zero cloud services, zero external AI keys, and zero paid dependencies.

---

## 1. Prerequisites

1. **Node.js** `>= 18.0.0` (verified on `v26.15.1`) and **npm** (`>= 9.0.0`).
2. **MongoDB Community Server** running locally on `127.0.0.1:27017` (`mongod`).
3. **Git** (optional, for cloning/version control).

---

## 2. Verify Local MongoDB Is Running

On Windows PowerShell (if MongoDB is not running as a Windows service yet):

```powershell
# Create a local data directory once if needed
New-Item -ItemType Directory -Force -Path "C:\Users\$env:USERNAME\AppData\Local\MongoDB\data\db"

# Start mongod locally on port 27017
& "C:\Users\rahul\AppData\Local\Programs\MongoDB\MongoDB\Server\9.0\bin\mongod.exe" --dbpath "C:\Users\$env:USERNAME\AppData\Local\MongoDB\data\db" --port 27017 --bind_ip 127.0.0.1
```

Confirm connectivity using `mongosh`:

```powershell
mongosh --quiet --eval "db.adminCommand('ping')"
# Expected: { ok: 1 }
```

---

## 3. Environment Configuration

Review `.env.example` at the repository root. The backend ships with safe local defaults (`PORT=5000`, `MONGO_URI=mongodb://127.0.0.1:27017/findit`, `CLIENT_URL=http://localhost:5173`), or you may copy `.env.example` to `.env` and customize `JWT_SECRET`:

```powershell
Copy-Item .env.example .env
```

---

## 4. Install Dependencies

From the project root (`C:\Users\rahul\Desktop\Nikhil-FindIt-Campus-Portal`), run:

```bash
npm install
```

This installs root tooling (`concurrently`) and automatically runs `postinstall` to install `server/` and `client/` packages.

---

## 5. Seed Demo Campus Data

Populate local MongoDB with 1 Administrator, 10 Student accounts, 30 realistic Lost/Found items across all 8 categories and 12 campus locations, sample claims, bookmarks, notifications, and audit logs:

```bash
npm run seed
```

---

## 6. Run the Application Locally

Start both the Express API (`http://localhost:5000`) and Vite React client (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## 7. Demo Login Credentials

- **Student Demo Account:** `aarav.sharma@campus.edu` (or Student ID `CS2024001`) / `Student@123`
- **Admin Demo Account:** `admin@findit.campus.edu` (via `/admin/login`) / `Admin@123`

---

## 8. Running Tests & Production Build

```bash
# Execute all backend (Vitest + Supertest) and frontend (Vitest + React Testing Library) tests
npm test

# Build optimized client production bundle into client/dist/
npm run build
```

---

## 9. Common Troubleshooting

- **`ECONNREFUSED 127.0.0.1:27017`:** Ensure `mongod` is running locally before starting `npm run seed` or `npm run dev`.
- **Port `5000` or `5173` already in use:** Stop conflicting local processes or update `PORT` in `.env` and `client/vite.config.js`.
- **Images not appearing:** Confirm `npm run seed` completed cleanly so `server/uploads/demo/*.svg` thumbnails exist and Express serves `/uploads`.

# FindIt Troubleshooting Guide

Practical diagnostic steps for running FindIt smoothly in a local development or assessment environment.

---

## 1. MongoDB Connection Errors (`ECONNREFUSED 127.0.0.1:27017`)

**Symptom:** `npm run seed` or `npm run dev` logs `MongoNetworkError: connect ECONNREFUSED 127.0.0.1:27017`.

**Resolution:**
1. Verify whether `mongod` is running locally:
   ```powershell
   mongosh --quiet --eval "db.adminCommand('ping')"
   ```
2. If not running, create a local data folder and launch `mongod.exe`:
   ```powershell
   New-Item -ItemType Directory -Force -Path "C:\Users\$env:USERNAME\AppData\Local\MongoDB\data\db"
   & "C:\Users\rahul\AppData\Local\Programs\MongoDB\MongoDB\Server\9.0\bin\mongod.exe" --dbpath "C:\Users\$env:USERNAME\AppData\Local\MongoDB\data\db" --port 27017 --bind_ip 127.0.0.1
   ```
3. Run `npm run seed` again to populate the `findit` database.

---

## 2. Port `5000` or `5173` Already in Use (`EADDRINUSE`)

**Symptom:** Express or Vite reports that port `5000` or `5173` is already bound (`strictPort: true` in `client/vite.config.js`).

**Resolution:**
1. Locate and stop the existing process on Windows PowerShell:
   ```powershell
   Get-NetTCPConnection -LocalPort 5000,5173 -ErrorAction SilentlyContinue | Select-Object LocalPort, OwningProcess
   Stop-Process -Id <PID> -Force
   ```
2. Re-launch cleanly with `npm run dev`.

---

## 3. Uploaded Images Not Loading or Missing Demo Thumbnails

**Symptom:** Item cards render fallback icons instead of SVG studio previews or uploaded photos.

**Resolution:**
1. Confirm `npm run seed` ran completely so `server/uploads/demo/demo-item-01.svg` through `demo-item-30.svg` exist.
2. Verify the backend is running on `http://localhost:5000`, since Vite proxies `/uploads/*` to `http://127.0.0.1:5000`.
3. Never delete files inside `server/uploads/demo/`; use **Admin Dashboard -> Storage Cleanup** only to clear genuinely orphaned files in `items`, `claims`, and `avatars`.

---

## 4. `npm test` Fails With `localStorage` Errors on Node 26+

**Symptom:** Vitest client JSDOM tests emit `Cannot read properties of undefined (reading 'getItem')`.

**Resolution:**
- Ensure `client/src/tests/setup.js` is present and configured in `client/vite.config.js` (`setupFiles: './src/tests/setup.js'`). It automatically shims `window.localStorage` and `window.sessionStorage` when Node omits `--localstorage-file`.

---

## 5. `403 Access Denied` on Admin Login (`/admin/login`)

**Symptom:** Signing in with a student email (`aarav.sharma@campus.edu`) at `/admin/login` returns HTTP `403`.

**Resolution:**
- This is an intentional RBAC security boundary. Student accounts sign in at `/login`; use the seeded administrator account (`admin@findit.campus.edu` / `Admin@123`) at `/admin/login`.

---

## 6. Automated Tests Left Residual Files or Data

**Resolution:**
- Backend Vitest specs automatically isolate against `mongodb://127.0.0.1:27017/findit_test` so your `findit` database remains untouched.
- If you want to reset demo data at any time, run:
  ```bash
  npm run seed
  ```

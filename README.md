# FindIt — Campus Lost & Found Portal

> **Lost Something? Let's Find It Together.**  
> A full-stack MERN campus recovery platform built with local persistence, deterministic Smart Matching, privacy-protected ownership verification, interactive Recharts analytics, and dual-theme (Light & Dark) UI.

**Repository Owner:** Nikhil Tyagi  
**Repository:** [https://github.com/NikhilTyagi0344/Nikhil-FindIt-Campus-Portal](https://github.com/NikhilTyagi0344/Nikhil-FindIt-Campus-Portal)  
**Runtime Mode:** 100% Local Execution (`http://localhost:5173` Frontend • `http://localhost:5000` Backend • `mongodb://127.0.0.1:27017/findit`)

---

## Key Highlights

- **21 Functional Pages** across Public Discovery, Student Workspace, Role-Protected Admin Portal, Informational Help Center, and Branded 404 Recovery.
- **Weighted Smart Matching Engine (Zero External AI):** Automatically scores opposite-type campus listings across 6 deterministic criteria:
  - Item Name (`30%`) • Category (`25%`) • Primary Colour (`15%`) • Campus Location Proximity (`15%`) • Brand (`10%`) • Description Keywords (`5%`).
- **Privacy-First Ownership Claims:** Serial numbers, unique markings, and proof photographs submitted during claims are strictly restricted to the claimant and campus administrators — never exposed publicly or to unrelated users.
- **Local Image Uploads & Persistence:** Drag-and-drop multi-photo uploads validated by Multer (JPG/JPEG/PNG/WEBP, 5 MB limit, max 4 images) stored locally under `server/uploads/`.
- **Admin Operations & Analytics:** Real MongoDB aggregations driving monthly trend charts, category distribution donut charts, campus location hotspots, moderation queues, student management, immutable activity audit logs, and RFC-4180 CSV exports.
- **Modern Design System:** `Plus Jakarta Sans` & `Inter` typography, custom SVG brand logo & campus illustrations, Tailwind CSS dark mode, Framer Motion animations, loading skeletons, accessible confirmation dialogs, and mobile-responsive navigation drawer.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Framer Motion, Lucide React, React Router 6, Axios, Recharts, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose, JSON Web Token (`jsonwebtoken`), `bcrypt`, Multer, Helmet, CORS, Express Rate Limit, Express Validator |
| **Database & Storage** | Local MongoDB (`127.0.0.1:27017/findit`), Local Disk Storage (`server/uploads/`) |
| **Automated Testing** | Vitest, Supertest, React Testing Library, JSDOM, Headless Google Chrome Verification |

---

## System Architecture

![FindIt System Architecture](docs/diagrams/system-architecture.png)

---

## Application Screenshots

| Homepage (Light Mode) | Homepage (Dark Mode) |
|---|---|
| ![Homepage Light](docs/screenshots/01-homepage-light.png) | ![Homepage Dark](docs/screenshots/02-homepage-dark.png) |

| Item Details & Smart Match Breakdown | Admin Analytics & CSV Dashboard |
|---|---|
| ![Item Details](docs/screenshots/04-item-details-smart-match.png) | ![Admin Dashboard](docs/screenshots/07-admin-analytics-dashboard.png) |

| Student Dashboard | Private Ownership Claims Queue |
|---|---|
| ![Student Dashboard](docs/screenshots/05-student-dashboard.png) | ![Admin Claims](docs/screenshots/08-admin-claims-private-proof.png) |

---

## Functional Pages (All 21 Routes)

1. `/` — Homepage (Hero, animated stats, category quick browse, recent items)
2. `/register` — Student Registration (validation & password strength meter)
3. `/login` — Student Login (email or Student ID + demo autofill)
4. `/admin/login` — Administrator Portal Sign In (role-enforced gateway)
5. `/dashboard` — Student Dashboard (KPIs, Smart Matches, alerts, recent reports)
6. `/admin` — Admin Dashboard (Recharts analytics, CSV export, reports/claims/users/logs)
7. `/browse` — Browse All Items (keyword search, category/location/date/status filters, pagination)
8. `/lost-items` — Dedicated Lost Items Feed
9. `/found-items` — Dedicated Found Items Feed
10. `/report/lost` — Report Lost Item (drag-and-drop image upload + instant Smart Matches)
11. `/report/found` — Report Found Item (verification prompt + handover desk tracking)
12. `/items/:id` — Item Details (gallery, specs, bookmarking, private claim modal, Smart Matches) — *plus `/items/:id/edit`*
13. `/my-reports` — My Submitted Reports (filter, edit, mark returned, delete with confirmation)
14. `/my-claims` — My Ownership Claims (submitted private proofs, received claims notice, withdraw)
15. `/saved` — Saved Items / Bookmarks
16. `/notifications` — Notifications Inbox (filter unread, mark read, mark all read, delete)
17. `/profile` — User Profile Editor
18. `/settings` — Portal Settings (Light/Dark/System theme, alert toggles, password change)
19. `/about` — About FindIt & Smart Matching Architecture
20. `/faq` — Searchable Interactive FAQ
21. `*` — Custom Illustrated 404 Not Found Page

---

## Local Installation & Execution

### Prerequisites
- **Node.js** `>= 18.0.0` (verified on `v26.15.1`)
- **MongoDB** running locally on `127.0.0.1:27017`

### Step-by-Step Setup

```bash
# 1. Install root, server, and client dependencies
npm install

# 2. Populate local MongoDB (11 users, 30 items, claims, notifications, logs)
npm run seed

# 3. Start backend (:5000) and frontend (:5173) concurrently
npm run dev
```

### Root Scripts

| Command | Description |
|---|---|
| `npm install` | Installs root, `server/`, and `client/` packages automatically |
| `npm run seed` | Resets & seeds `mongodb://127.0.0.1:27017/findit` with demo accounts & 30 items |
| `npm run dev` | Starts Express (`http://localhost:5000`) and Vite (`http://localhost:5173`) together |
| `npm run build` | Builds optimized production assets into `client/dist/` |
| `npm test` | Executes backend Vitest + Supertest and frontend React Testing Library suites |

---

## Local Demo Login Credentials

After running `npm run seed`, sign in using either the **Fill Demo** button on the login forms or these credentials:

| Role | Email / Student ID | Password |
|---|---|---|
| **Administrator** | `admin@findit.campus.edu` (`ADMIN001`) | `Admin@123` |
| **Demo Student** | `aarav.sharma@campus.edu` (`CS2024001`) | `Student@123` |
| **Other Seeded Students** | `priya.nair@campus.edu` .. `nikhil.tyagi@campus.edu` | `Student@123` |

---

## Holistic Documentation Index

- [Project Abstract](docs/ABSTRACT.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Installation Guide](docs/INSTALLATION_GUIDE.md)
- [Testing & QA Report](docs/TESTING_REPORT.md)
- [50 Technical Viva Questions & Answers](docs/VIVA_QUESTIONS.md)
- [Presentation Deck Content](docs/PRESENTATION_CONTENT.md)
- [Holistic Submission Checklist](docs/SUBMISSION_CHECKLIST.md)
- [Complete Project Report PDF](docs/FindIt_Project_Report.pdf)
- Diagrams: [System Architecture](docs/diagrams/system-architecture.png) • [ER Diagram](docs/diagrams/er-diagram.png) • [Data Flow Diagram](docs/diagrams/data-flow-diagram.png)

---

## Author & Attribution

Developed by **Nikhil Tyagi** as a complete full-stack MERN holistic assessment project. Designed strictly for local execution without cloud dependencies or external API keys.

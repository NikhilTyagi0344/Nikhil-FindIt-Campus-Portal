# FindIt — Campus Lost & Found Portal

> **Lost Something? Let's Find It Together.**  
> A full-stack MERN campus recovery platform built with local persistence, deterministic Smart Matching, privacy-protected ownership verification, QR posters, official claim receipts, interactive Recharts analytics, and dual-theme (Light & Dark) UI.

**Repository Owner:** Nikhil Tyagi  
**Repository:** [https://github.com/NikhilTyagi0344/Nikhil-FindIt-Campus-Portal](https://github.com/NikhilTyagi0344/Nikhil-FindIt-Campus-Portal)  
**Runtime Mode:** 100% Local Execution (`http://localhost:5173` Frontend • `http://localhost:5000` Backend • `mongodb://127.0.0.1:27017/findit`)

---

## Key Highlights

- **22 Functional Routes** covering Homepage, Student & Admin Auth, Student & Admin Dashboards, Browse/Lost/Found Feeds, Report Lost/Found/Edit, Item Details, My Reports, My Claims, Saved Items, Notifications, Profile, Settings, About, FAQ, Feedback & Recovery Stories (`/feedback`), and Custom 404.
- **Weighted Smart Matching & Duplicate Detection (Zero External AI):** Scores opposite-type campus listings across Name (`30%`), Category (`25%`), Colour (`15%`), Campus Location Proximity (`15%`), Brand (`10%`), and Description Keywords (`5%`) with campus synonym normalization, plus pre-submit duplicate listing detection.
- **QR Codes, Printable Posters & Claim Receipts:** Generates scannable listing QR PNGs, print-ready Lost/Found noticeboard flyers, step-by-step Claim Verification Timelines, and official downloadable Ownership Claim Receipts.
- **Search Intelligence & Lifecycle Controls:** Live keyboard-navigable autocomplete suggestions (`/` shortcut), persisted search history, saved search filter presets, recently viewed item strip, 30-day listing expiry with one-click renewals, and community listing flagging.
- **Privacy-First Ownership Claims:** Serial numbers, unique markings, and proof photos submitted during claims are strictly restricted to the claimant and campus administrators — never exposed publicly or to unrelated users.
- **Admin Operations, Analytics & Storage Maintenance:** Real MongoDB aggregations driving toggleable Bar/Area monthly trend charts, category donut charts, campus hotspots, report/claim/flag moderation, student feedback inbox, orphaned upload image auditing & cleanup, immutable activity audit logs, and RFC-4180 CSV exports.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Framer Motion, Lucide React, React Router 6, Axios, Recharts, React Hot Toast, QRCode |
| **Backend** | Node.js, Express.js, Mongoose, JSON Web Token (`jsonwebtoken`), `bcrypt`, Multer, Helmet, CORS, Express Rate Limit, Express Validator |
| **Database & Storage** | Local MongoDB (`127.0.0.1:27017/findit` — 8 Collections), Local Disk Storage (`server/uploads/{items,claims,avatars,demo}`) |
| **Automated Testing** | Vitest, Supertest, React Testing Library, JSDOM, Headless Google Chrome Verification |

---

## System Architecture

![FindIt System Architecture](docs/diagrams/system-architecture.png)

---

## Application Screenshots

| Redesigned Homepage (Light Mode) | Homepage (Dark Mode) |
|---|---|
| ![Homepage Light](docs/screenshots/01-homepage-light.png) | ![Homepage Dark](docs/screenshots/02-homepage-dark.png) |

| Printable Lost/Found QR Poster | Listing QR Code Share Modal |
|---|---|
| ![Printable Poster](docs/screenshots/12-printable-poster.png) | ![QR Code Modal](docs/screenshots/11-item-qr-modal.png) |

| Official Verified Claim Receipt | Admin Feedback & Operations Center |
|---|---|
| ![Claim Receipt](docs/screenshots/13-claim-timeline-receipt.png) | ![Admin Feedback](docs/screenshots/16-admin-feedback-flags.png) |

---

## Local Installation & Execution

### Prerequisites
- **Node.js** `>= 18.0.0` (verified on `v26.15.1`)
- **MongoDB** running locally on `127.0.0.1:27017`

### Step-by-Step Setup

```bash
# 1. Install root, server, and client dependencies
npm install

# 2. Populate local MongoDB (11 users, 30 items, claims with timelines/receipts, feedback, flags, logs)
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
| `npm run build` | Builds optimized code-split production assets into `client/dist/` |
| `npm test` | Executes all 7 backend Vitest + Supertest suites and 3 frontend RTL suites (`31/31` passing) |

---

## Local Demo Login Credentials

After running `npm run seed`, sign in using the **Fill Demo** shortcut button or these credentials:

| Role | Email / Student ID | Password |
|---|---|---|
| **Administrator** | `admin@findit.campus.edu` (`ADMIN001`) | `Admin@123` |
| **Demo Student** | `aarav.sharma@campus.edu` (`CS2024001`) | `Student@123` |
| **Other Seeded Students** | `priya.nair@campus.edu` .. `nikhil.tyagi@campus.edu` | `Student@123` |

---

## Complete Documentation Library

- [User Manual](docs/USER_MANUAL.md)
- [Developer Setup & Architecture Guide](docs/DEVELOPER_SETUP.md)
- [Troubleshooting Guide](docs/TROUBLESHOOTING.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Installation Guide](docs/INSTALLATION_GUIDE.md)
- [Project Abstract](docs/ABSTRACT.md)
- [Testing & QA Report](docs/TESTING_REPORT.md)
- [50 Technical Viva Questions & Answers](docs/VIVA_QUESTIONS.md)
- [Presentation Deck Content](docs/PRESENTATION_CONTENT.md)
- [Holistic Submission Checklist](docs/SUBMISSION_CHECKLIST.md)
- [Complete Project Report PDF](docs/FindIt_Project_Report.pdf)
- Diagrams: [System Architecture](docs/diagrams/system-architecture.png) • [ER Diagram](docs/diagrams/er-diagram.png) • [Data Flow Diagram](docs/diagrams/data-flow-diagram.png)

---

## Author & Attribution

Developed by **Nikhil Tyagi** as a complete full-stack MERN holistic assessment project. Designed strictly for local execution without cloud dependencies or external API keys.

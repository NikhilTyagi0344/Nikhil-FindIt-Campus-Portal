# FindIt Presentation Content (14-Slide Assessment Deck)

**Project Title:** FindIt — Campus Lost & Found Portal  
**Tagline:** *Lost Something? Let's Find It Together.*  
**Presenter:** Nikhil Tyagi  

---

### Slide 1 — Title Slide
- **Headline:** FindIt: Campus Lost & Found Portal
- **Subtitle:** Full-Stack MERN Platform with Local Smart Matching & Private Ownership Verification
- **Metadata:** Built by Nikhil Tyagi • Local MERN Stack Edition • Zero Cloud / Zero Paid APIs

### Slide 2 — Problem Statement
- Campus losses (AirPods, calculators, student IDs, keys, notes) are currently scattered across informal WhatsApp groups and paper registers.
- Key failures of manual systems: no structured filtering, no automatic pairing of lost vs. found reports, weak accountability, and exposure of private ownership details.

### Slide 3 — Solution Overview & Goals
- **One Centralized Campus Portal:** 21 dedicated pages tailored for Students and Campus Administrators.
- **Core Pillars:** Rapid Reporting with Photo Uploads • Deterministic Smart Matching • Privacy-First Claim Verification • Real-Time Analytics & Audit Logs.

### Slide 4 — Technology Stack
- **Frontend:** React 18, Vite 6, Tailwind CSS, Framer Motion, Lucide React, Recharts, Axios, React Hot Toast.
- **Backend:** Node.js, Express.js, Mongoose, JWT (`httpOnly` cookies), `bcrypt`, Multer, Helmet, Express-Validator, Express Rate Limit.
- **Storage:** Local MongoDB (`127.0.0.1:27017/findit`) + Local Disk Storage (`server/uploads/`).

### Slide 5 — System Architecture
- **Visual:** Embed `docs/diagrams/system-architecture.png`
- **Talking Points:** Vite first-party proxy, Helmet/CORS/Rate-Limit security perimeter, stateless `createApp()` factory for Supertest integration testing, modular MVC separation.

### Slide 6 — Database Schema & ER Design
- **Visual:** Embed `docs/diagrams/er-diagram.png`
- **Collections:** `Users`, `Items`, `Claims`, `Notifications`, `Bookmarks`, `ActivityLogs`.
- **Highlights:** Compound query & weighted text indexes, sparse unique `studentId`, unique `(user, item)` bookmark index, password exclusion (`select: false`).

### Slide 7 — UI/UX Design System & Dual Theme
- **Visual:** Embed `docs/screenshots/01-homepage-light.png` & `docs/screenshots/02-homepage-dark.png`
- **Craft Details:** `#4F46E5` Indigo, `#2563EB` Blue, `#0F172A` Navy, `#10B981` Emerald palette; `Plus Jakarta Sans` + `Inter` local fonts; custom SVG illustrations; responsive 390px mobile drawer.

### Slide 8 — Weighted Smart Matching Engine (Zero External AI)
- **Visual:** Embed `docs/screenshots/04-item-details-smart-match.png`
- **Weights:** Title (`30%`) + Category (`25%`) + Colour (`15%`) + Location Proximity (`15%`) + Brand (`10%`) + Description Keywords (`5%`).
- **Explainability:** Every match card shows the exact score breakdown earned across all 6 dimensions.

### Slide 9 — Student Workflow Walkthrough
- **Visual:** Embed `docs/screenshots/05-student-dashboard.png` & `docs/screenshots/06-report-lost-upload.png`
- **Features:** Registration, Student Dashboard, Drag-and-Drop Multi-Image Upload, Multi-filter Catalog Search, Bookmarks, My Reports, Notifications, Profile & Settings.

### Slide 10 — Privacy-First Ownership Claims
- **Visual:** Embed `docs/screenshots/08-admin-claims-private-proof.png`
- **Security Guarantee:** Private serial numbers, identifying marks, and uploaded proof receipts are isolated inside `Claims` and strictly visible only to the claimant and Campus Admin.

### Slide 11 — Admin Operations, Analytics & CSV Exports
- **Visual:** Embed `docs/screenshots/07-admin-analytics-dashboard.png`
- **Capabilities:** Real MongoDB aggregation charts (Monthly Trends, Category Donut, Campus Hotspots), Pending Reports Queue, Claim Verification, Student Suspension, Audit Logs, and CSV Export.

### Slide 12 — Data Flow Lifecycle
- **Visual:** Embed `docs/diagrams/data-flow-diagram.png`
- **Flow:** Report -> Pending Queue -> Admin Approval -> Smart Match Alert -> Private Claim -> Desk Verification -> Returned Status & Analytics Update.

### Slide 13 — Automated & Live Browser Testing Results
- **Automated Suites (`npm test`):** 11/11 Backend tests (Vitest + Supertest) & 8/8 Frontend tests (React Testing Library) passing.
- **Live Chrome QA:** 30/30 desktop (`1440px`) and mobile (`390px`) end-to-end checks passing with 0 console errors and 0 broken images.

### Slide 14 — Conclusion & Live Demo
- **Summary:** Complete local-first MERN campus portal engineered for real institutional workflows.
- **Demo Credentials:** Student `aarav.sharma@campus.edu / Student@123` • Admin `admin@findit.campus.edu / Admin@123`.

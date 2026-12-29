# FindIt User Manual

**Welcome to FindIt — Campus Lost & Found Portal** (*"Lost Something? Let's Find It Together."*)

This manual guides students, finders, and campus administrators through every workflow in the portal.

---

## Part 1: Guide for Students & Campus Visitors

### 1.1 Browsing & Searching Without Signing In
- Visit `http://localhost:5173`.
- Use the **Hero Search Bar** or **Trending Chips** (`AirPods`, `Calculator`, `ID Card`) to jump directly to matching items.
- On **Browse All** (`/browse`), **Lost Items** (`/lost-items`), or **Found Items** (`/found-items`):
  - Press `/` anywhere outside text boxes to focus the search input quickly.
  - Type 2+ characters to view live **Autocomplete Suggestions** (item titles, categories, campus locations). Use `ArrowUp` / `ArrowDown` / `Enter` / `Escape` to select with your keyboard.
  - Click the **Bookmark (+)** icon next to Reset to save frequently used filter presets (**Saved Searches**).
  - View items you inspected recently inside **Recently Viewed Items** at the bottom of Browse or Student Dashboard.

### 1.2 Creating an Account & Signing In
- Navigate to **Register** (`/register`), enter your Full Name, Student ID (`CS2024...`), Campus Email, Department, and Password (the **Password Strength Meter** highlights weak vs strong passwords live).
- Existing students sign in at `/login` using either their Campus Email or Student ID.

### 1.3 Reporting a Lost or Found Item
1. Click **Report Lost** (`/report/lost`) or **Report Found** (`/report/found`).
2. Fill out the item name, category, primary colour, brand, campus location, date, and description.
   - **Duplicate Detection:** While typing, FindIt warns you automatically if similar active reports already exist so you can check them first.
3. Drag and drop up to **4 photos** (JPG, PNG, or WEBP, max 5 MB each) and verify live thumbnail previews.
4. Submit to immediately view **Smart Match Suggestions** (scored out of 100 across Name 30%, Category 25%, Colour 15%, Location 15%, Brand 10%, Description 5%).

### 1.4 QR Codes, Printable Posters & Renewals
- Open any listing (`/items/:id`) to:
  - Click **QR Code** to scan or download a PNG QR sticker linking directly to that item.
  - Click **Print Poster** to generate a ready-to-hang **Lost / Found Campus Noticeboard Flyer** with photo, specs, security desk details, and embedded QR code (`Print Poster / Save PDF`).
  - **Report Expiry & Renewal:** Reports expire automatically after 30 days to keep feeds fresh. Inside **My Reports** or **Item Details**, click **Renew (+30d)** before expiry to extend your active report.

### 1.5 Claiming an Item & Downloading Receipts
1. Open a matching found item and click **Claim This Item (Private Proof)**.
2. Enter **private ownership evidence** (hidden markings, lockscreen photo, serial numbers, or optional receipt image). This proof is strictly visible only to Campus Administrators.
3. Track every milestone inside **My Claims** (`/my-claims`) via the **Verification Timeline**.
4. Once an administrator approves your claim, click **Download Receipt** to save or print your **Official Ownership Claim Receipt** (`FND-YYYYMMDD-...`) for collection at the Campus Handover Desk.

### 1.6 Profile Pictures, Activity History, Settings & Feedback
- **Profile (`/profile`):** Upload or remove your profile picture, update contact details, and inspect **My Account Activity History**.
- **Settings (`/settings`):** Switch Light / Dark / System mode, configure alert preferences (`Match Alerts`, `Claim Updates`, `Moderation Notices`), and change your password.
- **Feedback (`/feedback`):** Rate your experience, share a **Recovery Success Story**, or report a bug and track Admin responses.

---

## Part 2: Guide for Campus Administrators

### 2.1 Signing In
- Visit `/admin/login` and authenticate with your Administrator credentials (`admin@findit.campus.edu` / `Admin@123`).

### 2.2 Admin Dashboard Tabs (`/admin`)
1. **Analytics & CSV:** View live KPIs, recovery rate %, toggleable Monthly Trends (**Bar / Area**), Category Distribution donut chart, Campus Hotspot zones, and export live **Items**, **Claims**, or **Audit Logs CSVs**.
2. **Reports Queue:** Approve pending student reports (automatically alerting high-confidence Smart Matches), Reject with custom feedback notes, Mark Returned, or Remove inappropriate listings.
3. **Claims Verification Queue:** Inspect claimant **Private Ownership Evidence**, click **Verify & Approve** (closes item as returned, generates official receipt, rejects competing pending claims, notifies both students) or **Reject**.
4. **Students Roster:** Search registered students, inspect report/claim counts, and **Suspend / Reactivate** student accounts.
5. **Flagged Listings:** Review student-submitted spam/duplicate/inappropriate flags and choose **Dismiss Flag** or **Remove Listing**.
6. **Feedback Inbox:** Triage user feedback and post responses that notify students directly.
7. **Storage Cleanup:** Scan `uploads/items`, `uploads/claims`, and `uploads/avatars` against MongoDB to audit and safely delete unreferenced orphaned images.
8. **Activity Logs:** Search and filter the immutable audit trail across every action.

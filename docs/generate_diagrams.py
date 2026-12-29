"""
Generates crisp, high-resolution engineering diagrams (System Architecture,
Database ER Diagram covering all 8 MongoDB collections, and Level-1 Data Flow Diagram)
for FindIt documentation and the final Project Report PDF.
"""

import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

OUT_DIR = os.path.dirname(os.path.abspath(__file__)) + '/diagrams'
os.makedirs(OUT_DIR, exist_ok=True)

INDIGO = '#4F46E5'
BLUE = '#2563EB'
NAVY = '#0F172A'
EMERALD = '#10B981'
BG = '#F8FAFC'
WHITE = '#FFFFFF'
SLATE_BORDER = '#CBD5E1'
SLATE_TEXT = '#475569'


def draw_box(ax, x, y, w, h, title, lines, header_color=INDIGO, border_color=SLATE_BORDER):
    box = FancyBboxPatch(
        (x, y), w, h,
        boxstyle='round,pad=0,rounding_size=0.018',
        facecolor=WHITE, edgecolor=border_color, linewidth=1.6, zorder=2
    )
    ax.add_patch(box)

    header_h = min(0.068, h * 0.25)
    header = FancyBboxPatch(
        (x, y + h - header_h), w, header_h,
        boxstyle='round,pad=0,rounding_size=0.016',
        facecolor=header_color, edgecolor=header_color, linewidth=1, zorder=3
    )
    ax.add_patch(header)

    ax.text(
        x + w / 2, y + h - header_h / 2, title,
        ha='center', va='center', color=WHITE, fontsize=9.4, fontweight='bold',
        fontfamily='DejaVu Sans', zorder=4
    )

    body_top = y + h - header_h - 0.022
    step = (h - header_h - 0.032) / max(1, len(lines))
    for i, line in enumerate(lines):
        ax.text(
            x + 0.012, body_top - i * step, line,
            ha='left', va='top', color=NAVY, fontsize=7.8,
            fontfamily='DejaVu Sans', zorder=4
        )


def draw_arrow(ax, x1, y1, x2, y2, label='', color=BLUE):
    arrow = FancyArrowPatch(
        (x1, y1), (x2, y2),
        arrowstyle='-|>', mutation_scale=13, linewidth=1.7, color=color,
        shrinkA=2, shrinkB=2, zorder=5
    )
    ax.add_patch(arrow)
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ax.text(
            mx, my, label, ha='center', va='center',
            fontsize=7.6, fontweight='bold', color=NAVY,
            bbox=dict(boxstyle='round,pad=0.22', facecolor=BG, edgecolor=SLATE_BORDER, linewidth=0.6),
            zorder=6
        )


def build_architecture_diagram():
    fig, ax = plt.subplots(figsize=(12, 7.0), dpi=220)
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')

    ax.text(0.5, 0.955, 'FindIt Campus Lost & Found Portal — System Architecture',
            ha='center', va='center', fontsize=14, fontweight='bold', color=NAVY)
    ax.text(0.5, 0.916, '3-Tier Local MERN Architecture (React 18 + Express.js + 8 MongoDB Collections + Local Disk Uploads)',
            ha='center', va='center', fontsize=9.2, color=SLATE_TEXT)

    draw_box(ax, 0.04, 0.45, 0.26, 0.41, 'Client Layer (React + Vite :5173)', [
        '• 22 Functional Routes + Mobile Drawer',
        '• Autocomplete, History & Saved Searches',
        '• Client QR Codes & Printable Posters',
        '• Claim Timeline & Handover Receipts',
        '• Tailwind Dark Mode & Recharts Analytics',
        '• Drag-and-Drop Dropzone + Avatars',
    ], header_color=INDIGO)

    draw_box(ax, 0.37, 0.45, 0.27, 0.41, 'Express API Server (:5000)', [
        '• Helmet, CORS, Rate Limit & ObjectId Guard',
        '• JWT HTTP-Only Cookie + RBAC Guards',
        '• Express-Validator Input Validation',
        '• Multer Uploads (Items, Claims, Avatars)',
        '• Smart Matcher & Duplicate Detection',
        '• 8 REST Route Groups (/api/*)',
    ], header_color=BLUE)

    draw_box(ax, 0.71, 0.56, 0.25, 0.30, 'MongoDB (127.0.0.1:27017)', [
        '• Users, Items, Claims, Bookmarks',
        '• Notifications & ActivityLogs',
        '• Feedbacks & ListingFlags',
        '• Text, Expiry & Compound Indexes',
    ], header_color=NAVY)

    draw_box(ax, 0.71, 0.22, 0.25, 0.28, 'Local Persistent Storage', [
        '• /uploads/items/* & /uploads/claims/*',
        '• /uploads/avatars/* & /uploads/demo/*',
        '• Strict 5 MB & MIME Validation',
        '• Orphaned Image Audit & Cleanup',
    ], header_color=EMERALD)

    draw_box(ax, 0.04, 0.07, 0.60, 0.28, 'Core Domain Services & Security Boundaries', [
        '• Weighted Smart Matcher: Title 30% + Category 25% + Colour 15% + Location 15% + Brand 10% + Keywords 5%',
        '• Private Evidence Isolation: Ownership proof restricted to claimant & admin; redacted for finders',
        '• Report Expiry (+30d), Duplicate Check, Notification Preference Guards & RFC-4180 CSV Exports',
    ], header_color=EMERALD)

    draw_arrow(ax, 0.30, 0.66, 0.37, 0.66, 'Vite Proxy /api', INDIGO)
    draw_arrow(ax, 0.64, 0.72, 0.71, 0.72, 'Mongoose', NAVY)
    draw_arrow(ax, 0.64, 0.53, 0.71, 0.38, 'Multer Disk', EMERALD)
    draw_arrow(ax, 0.50, 0.45, 0.50, 0.35, 'Services', BLUE)

    plt.tight_layout()
    plt.savefig(f'{OUT_DIR}/system-architecture.png', dpi=220, facecolor=BG)
    plt.close(fig)


def build_er_diagram():
    fig, ax = plt.subplots(figsize=(13, 7.6), dpi=220)
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')

    ax.text(0.5, 0.96, 'FindIt Database Entity-Relationship (ER) Diagram',
            ha='center', va='center', fontsize=14, fontweight='bold', color=NAVY)
    ax.text(0.5, 0.922, '8 MongoDB Collections (findit) with Foreign ObjectId References, Compound & Expiry Indexes',
            ha='center', va='center', fontsize=9.2, color=SLATE_TEXT)

    # Top row (4 collections)
    draw_box(ax, 0.03, 0.52, 0.22, 0.34, 'Users', [
        'PK _id : ObjectId',
        '   name, email (unique)',
        '   password (bcrypt, hidden)',
        '   role, studentId (sparse)',
        '   avatarImage, searchHistory',
        '   savedSearches[], preferences',
    ], header_color=NAVY)

    draw_box(ax, 0.275, 0.50, 0.22, 0.36, 'Items', [
        'PK _id : ObjectId',
        '   title, type, category, colour',
        '   brand, location, images[]',
        '   status, approvalStatus',
        '   expiresAt, renewalCount',
        '   flagsCount, isFlagged',
        'FK reportedBy, returnedTo',
    ], header_color=INDIGO)

    draw_box(ax, 0.52, 0.50, 0.22, 0.36, 'Claims', [
        'PK _id : ObjectId',
        'FK item -> Items._id',
        'FK claimant -> Users._id',
        '   ownershipProof (PRIVATE)',
        '   receiptNumber, timeline[]',
        '   status, adminNotes',
        'FK reviewedBy -> Users._id',
    ], header_color=EMERALD)

    draw_box(ax, 0.765, 0.52, 0.21, 0.34, 'ListingFlags', [
        'PK _id : ObjectId',
        'FK item -> Items._id',
        'FK reportedBy -> Users._id',
        '   reason, details, status',
        'FK reviewedBy -> Users._id',
        'UQ idx: (item, reportedBy)',
    ], header_color='#DC2626')

    # Bottom row (4 collections)
    draw_box(ax, 0.03, 0.09, 0.22, 0.30, 'Bookmarks', [
        'PK _id : ObjectId',
        'FK user -> Users._id',
        'FK item -> Items._id',
        '   createdAt : Date',
        'UQ idx: (user, item)',
    ], header_color=BLUE)

    draw_box(ax, 0.275, 0.09, 0.22, 0.30, 'Notifications', [
        'PK _id : ObjectId',
        'FK recipient -> Users._id',
        '   type, title, message, isRead',
        'FK relatedItem -> Items._id',
        'FK relatedClaim -> Claims._id',
    ], header_color=BLUE)

    draw_box(ax, 0.52, 0.09, 0.22, 0.30, 'ActivityLogs', [
        'PK _id : ObjectId',
        'FK actor -> Users._id',
        '   actorName, actorRole',
        '   action, entityType, entityId',
        '   details, ipAddress, createdAt',
    ], header_color=NAVY)

    draw_box(ax, 0.765, 0.09, 0.21, 0.30, 'Feedbacks', [
        'PK _id : ObjectId',
        'FK user -> Users._id',
        '   type, rating, subject',
        '   message, status, adminReply',
        'FK reviewedBy -> Users._id',
    ], header_color=INDIGO)

    draw_arrow(ax, 0.25, 0.69, 0.275, 0.69, '1:N', INDIGO)
    draw_arrow(ax, 0.495, 0.69, 0.52, 0.69, '1:N', EMERALD)
    draw_arrow(ax, 0.74, 0.69, 0.765, 0.69, 'flags', '#DC2626')
    draw_arrow(ax, 0.14, 0.52, 0.14, 0.39, 'saves', BLUE)
    draw_arrow(ax, 0.385, 0.50, 0.385, 0.39, 'alerts', BLUE)
    draw_arrow(ax, 0.63, 0.50, 0.63, 0.39, 'audits', NAVY)
    draw_arrow(ax, 0.87, 0.52, 0.87, 0.39, 'reviews', INDIGO)

    plt.tight_layout()
    plt.savefig(f'{OUT_DIR}/er-diagram.png', dpi=220, facecolor=BG)
    plt.close(fig)


def build_dfd_diagram():
    fig, ax = plt.subplots(figsize=(12, 6.6), dpi=220)
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')

    ax.text(0.5, 0.95, 'FindIt Level-1 Data Flow Diagram (DFD)',
            ha='center', va='center', fontsize=14, fontweight='bold', color=NAVY)
    ax.text(0.5, 0.908, 'Report + Duplicate Check -> Moderation -> Smart Matching -> Private Claim + Receipt -> Cleanup & Audit',
            ha='center', va='center', fontsize=9.2, color=SLATE_TEXT)

    draw_box(ax, 0.04, 0.58, 0.21, 0.24, 'Student / Visitor', [
        '• Register / Login / Avatar',
        '• Autocomplete & Saved Search',
        '• Check Duplicates & Report',
        '• Print QR Flyer / Submit Flag',
    ], header_color=NAVY)

    draw_box(ax, 0.36, 0.58, 0.26, 0.24, 'P1: Validation & Uploads', [
        '• Express-Validator + ObjectId',
        '• Multer Local Disk Storage',
        '• 30-Day Expiry & Renewal',
        '• Persist Pending Item Doc',
    ], header_color=INDIGO)

    draw_box(ax, 0.72, 0.58, 0.24, 0.24, 'P2: Admin Moderation', [
        '• Approve / Reject Reports',
        '• Triage Flags & Feedback',
        '• Audit & Clean Orphaned Files',
        '• Export CSV & View Analytics',
    ], header_color=BLUE)

    draw_box(ax, 0.72, 0.13, 0.24, 0.28, 'P3: Smart Match Engine', [
        '• Synonym & Cluster Scoring',
        '• Weights: 30/25/15/15/10/5',
        '• Respect User Alert Prefs',
        '• Dispatch Match Notifications',
    ], header_color=EMERALD)

    draw_box(ax, 0.36, 0.13, 0.26, 0.28, 'P4: Claim & Receipt Flow', [
        '• Private Proof Verification',
        '• Append Claim Timeline Steps',
        '• Mark Returned & Close Case',
        '• Issue Official Handover Receipt',
    ], header_color=INDIGO)

    draw_box(ax, 0.04, 0.13, 0.21, 0.28, 'D1-D8: MongoDB + Disk', [
        '• Users, Items, Claims',
        '• Bookmarks, Notifications',
        '• Feedbacks, ListingFlags',
        '• ActivityLogs & /uploads/*',
    ], header_color=NAVY)

    draw_arrow(ax, 0.25, 0.70, 0.36, 0.70, 'Form + Image', INDIGO)
    draw_arrow(ax, 0.62, 0.70, 0.72, 0.70, 'Moderation', BLUE)
    draw_arrow(ax, 0.84, 0.58, 0.84, 0.41, 'Approved Item', EMERALD)
    draw_arrow(ax, 0.72, 0.27, 0.62, 0.27, 'Match Alert', EMERALD)
    draw_arrow(ax, 0.36, 0.27, 0.25, 0.27, 'Persist & Log', NAVY)
    draw_arrow(ax, 0.145, 0.41, 0.145, 0.58, 'Feed / Receipt / QR', BLUE)

    plt.tight_layout()
    plt.savefig(f'{OUT_DIR}/data-flow-diagram.png', dpi=220, facecolor=BG)
    plt.close(fig)


if __name__ == '__main__':
    build_architecture_diagram()
    build_er_diagram()
    build_dfd_diagram()
    print('Updated all 3 diagrams in', OUT_DIR)

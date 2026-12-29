"""
Generates crisp, high-resolution engineering diagrams (System Architecture,
Database ER Diagram, and Level-1 Data Flow Diagram) for FindIt documentation
and the final Project Report PDF.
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
    # Main card background (exact bounding coordinates with pad=0)
    box = FancyBboxPatch(
        (x, y), w, h,
        boxstyle='round,pad=0,rounding_size=0.018',
        facecolor=WHITE, edgecolor=border_color, linewidth=1.6, zorder=2
    )
    ax.add_patch(box)

    # Top header bar aligned cleanly inside the upper border
    header_h = min(0.072, h * 0.24)
    header = FancyBboxPatch(
        (x, y + h - header_h), w, header_h,
        boxstyle='round,pad=0,rounding_size=0.016',
        facecolor=header_color, edgecolor=header_color, linewidth=1, zorder=3
    )
    ax.add_patch(header)

    ax.text(
        x + w / 2, y + h - header_h / 2, title,
        ha='center', va='center', color=WHITE, fontsize=9.8, fontweight='bold',
        fontfamily='DejaVu Sans', zorder=4
    )

    body_top = y + h - header_h - 0.025
    step = (h - header_h - 0.035) / max(1, len(lines))
    for i, line in enumerate(lines):
        ax.text(
            x + 0.014, body_top - i * step, line,
            ha='left', va='top', color=NAVY, fontsize=8.1,
            fontfamily='DejaVu Sans', zorder=4
        )


def draw_arrow(ax, x1, y1, x2, y2, label='', color=BLUE):
    arrow = FancyArrowPatch(
        (x1, y1), (x2, y2),
        arrowstyle='-|>', mutation_scale=13, linewidth=1.8, color=color,
        shrinkA=2, shrinkB=2, zorder=5
    )
    ax.add_patch(arrow)
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ax.text(
            mx, my, label, ha='center', va='center',
            fontsize=7.8, fontweight='bold', color=NAVY,
            bbox=dict(boxstyle='round,pad=0.25', facecolor=BG, edgecolor=SLATE_BORDER, linewidth=0.6),
            zorder=6
        )


def build_architecture_diagram():
    fig, ax = plt.subplots(figsize=(12, 6.8), dpi=220)
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')

    ax.text(0.5, 0.955, 'FindIt Campus Lost & Found Portal — System Architecture',
            ha='center', va='center', fontsize=14, fontweight='bold', color=NAVY)
    ax.text(0.5, 0.915, '3-Tier Local MERN Architecture (React 18 + Express.js + MongoDB + Local Persistent Storage)',
            ha='center', va='center', fontsize=9.5, color=SLATE_TEXT)

    # Tier 1: Client
    draw_box(ax, 0.04, 0.45, 0.25, 0.40, 'Client Layer (React + Vite :5173)', [
        '• 21 Functional Pages & Routing',
        '• Tailwind CSS + Light/Dark Theme',
        '• Framer Motion + Lucide Icons',
        '• Recharts Analytics Dashboard',
        '• Drag-and-Drop Image Dropzone',
        '• Axios Client + AuthContext',
    ], header_color=INDIGO)

    # Tier 2: Backend API
    draw_box(ax, 0.37, 0.45, 0.27, 0.40, 'Express API Server (:5000)', [
        '• Helmet, CORS & Rate Limiting',
        '• JWT HTTP-Only Cookie + RBAC',
        '• Express-Validator Input Guards',
        '• Multer Local Upload Validation',
        '• Weighted Smart Matcher Engine',
        '• 7 REST Route Modules (/api/*)',
    ], header_color=BLUE)

    # Tier 3: Data & Storage
    draw_box(ax, 0.72, 0.56, 0.24, 0.29, 'MongoDB (127.0.0.1:27017)', [
        '• Users, Items, Claims',
        '• Bookmarks & Notifications',
        '• ActivityLogs Audit Trail',
        '• Text & Compound Indexes',
    ], header_color=NAVY)

    draw_box(ax, 0.72, 0.23, 0.24, 0.26, 'Local Persistent Storage', [
        '• /uploads/items/* (Photos)',
        '• /uploads/claims/* (Proofs)',
        '• /uploads/demo/* (Seed SVGs)',
        '• Strict 5 MB & MIME Guards',
    ], header_color=EMERALD)

    # Supporting Engine Box
    draw_box(ax, 0.04, 0.08, 0.60, 0.26, 'Core Domain Services & Security Boundaries', [
        '• Smart Matcher: Title 30% + Category 25% + Colour 15% + Location 15% + Brand 10% + Keywords 5%',
        '• Private Evidence Isolation: Claim proof strictly restricted to claimant and admin roles',
        '• CSV Reporting Pipeline: RFC-4180 escaped exports for Items, Claims, and ActivityLogs',
    ], header_color=EMERALD)

    draw_arrow(ax, 0.29, 0.66, 0.37, 0.66, 'Vite Proxy /api', INDIGO)
    draw_arrow(ax, 0.64, 0.72, 0.72, 0.72, 'Mongoose', NAVY)
    draw_arrow(ax, 0.64, 0.53, 0.72, 0.38, 'Multer Disk', EMERALD)
    draw_arrow(ax, 0.50, 0.45, 0.50, 0.34, 'Services', BLUE)

    plt.tight_layout()
    plt.savefig(f'{OUT_DIR}/system-architecture.png', dpi=220, facecolor=BG)
    plt.close(fig)


def build_er_diagram():
    fig, ax = plt.subplots(figsize=(12, 7.2), dpi=220)
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')

    ax.text(0.5, 0.955, 'FindIt Database Entity-Relationship (ER) Diagram',
            ha='center', va='center', fontsize=14, fontweight='bold', color=NAVY)
    ax.text(0.5, 0.918, 'Local MongoDB Collections (findit) with Mongoose Schema References & Indexes',
            ha='center', va='center', fontsize=9.5, color=SLATE_TEXT)

    draw_box(ax, 0.04, 0.52, 0.26, 0.34, 'Users', [
        'PK _id : ObjectId',
        '   name, email (unique idx)',
        '   password (bcrypt, hidden)',
        '   role : student | admin',
        '   studentId (unique sparse)',
        '   department, phone, isActive',
        '   preferences {theme, alerts}',
    ], header_color=NAVY)

    draw_box(ax, 0.37, 0.50, 0.26, 0.36, 'Items', [
        'PK _id : ObjectId',
        '   title, type (lost | found)',
        '   category, colour, brand',
        '   location, dateLostOrFound',
        '   images[], status, approvalStatus',
        'FK reportedBy -> Users._id',
        'FK returnedTo -> Users._id',
    ], header_color=INDIGO)

    draw_box(ax, 0.70, 0.52, 0.26, 0.34, 'Claims', [
        'PK _id : ObjectId',
        'FK item -> Items._id',
        'FK claimant -> Users._id',
        '   status (pending|approved|...)',
        '   ownershipProof (PRIVATE)',
        '   identifyingMarks, proofImage',
        'FK reviewedBy -> Users._id',
    ], header_color=EMERALD)

    draw_box(ax, 0.04, 0.10, 0.26, 0.29, 'Bookmarks', [
        'PK _id : ObjectId',
        'FK user -> Users._id',
        'FK item -> Items._id',
        '   createdAt : Date',
        'UQ index: (user, item)',
    ], header_color=BLUE)

    draw_box(ax, 0.37, 0.10, 0.26, 0.29, 'Notifications', [
        'PK _id : ObjectId',
        'FK recipient -> Users._id',
        '   type, title, message, isRead',
        'FK relatedItem -> Items._id',
        'FK relatedClaim -> Claims._id',
    ], header_color=BLUE)

    draw_box(ax, 0.70, 0.10, 0.26, 0.29, 'ActivityLogs', [
        'PK _id : ObjectId',
        'FK actor -> Users._id',
        '   actorName, actorRole',
        '   action, entityType, entityId',
        '   details, ipAddress, createdAt',
    ], header_color=NAVY)

    draw_arrow(ax, 0.30, 0.70, 0.37, 0.70, '1 : N reports', INDIGO)
    draw_arrow(ax, 0.63, 0.70, 0.70, 0.70, '1 : N claims', EMERALD)
    draw_arrow(ax, 0.17, 0.52, 0.17, 0.39, '1 : N saves', BLUE)
    draw_arrow(ax, 0.30, 0.56, 0.37, 0.32, 'alerts', BLUE)
    draw_arrow(ax, 0.48, 0.50, 0.48, 0.39, 'refs', INDIGO)
    draw_arrow(ax, 0.83, 0.52, 0.83, 0.39, 'audits', NAVY)

    plt.tight_layout()
    plt.savefig(f'{OUT_DIR}/er-diagram.png', dpi=220, facecolor=BG)
    plt.close(fig)


def build_dfd_diagram():
    fig, ax = plt.subplots(figsize=(12, 6.5), dpi=220)
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')

    ax.text(0.5, 0.95, 'FindIt Level-1 Data Flow Diagram (DFD)',
            ha='center', va='center', fontsize=14, fontweight='bold', color=NAVY)
    ax.text(0.5, 0.908, 'End-to-End Lifecycle: Report Submission -> Smart Matching -> Claim Verification -> Recovery',
            ha='center', va='center', fontsize=9.5, color=SLATE_TEXT)

    draw_box(ax, 0.04, 0.60, 0.20, 0.22, 'Student Entity', [
        '• Register / Login (JWT)',
        '• Submit Lost/Found Form',
        '• Upload Local Photos',
    ], header_color=NAVY)

    draw_box(ax, 0.36, 0.60, 0.25, 0.22, 'P1: Report & Upload API', [
        '• Express-Validator Check',
        '• Multer MIME/Size Guard',
        '• Store pending Item doc',
    ], header_color=INDIGO)

    draw_box(ax, 0.72, 0.60, 0.24, 0.22, 'P2: Admin Moderation', [
        '• Review Pending Queue',
        '• Approve / Reject Report',
        '• Publish to Public Feed',
    ], header_color=BLUE)

    draw_box(ax, 0.72, 0.14, 0.24, 0.27, 'P3: Smart Match Engine', [
        '• Compare opposite items',
        '• Score 30/25/15/15/10/5',
        '• Send Match Notifications',
    ], header_color=EMERALD)

    draw_box(ax, 0.36, 0.14, 0.25, 0.27, 'P4: Private Claim Flow', [
        '• Submit Proof Evidence',
        '• Admin Verifies Proof',
        '• Close Case as Returned',
    ], header_color=INDIGO)

    draw_box(ax, 0.04, 0.14, 0.20, 0.27, 'D1-D6: MongoDB Store', [
        '• Users & Items',
        '• Private Claims',
        '• Notifications & Logs',
    ], header_color=NAVY)

    draw_arrow(ax, 0.24, 0.71, 0.36, 0.71, 'Form + Image', INDIGO)
    draw_arrow(ax, 0.61, 0.71, 0.72, 0.71, 'Pending Doc', BLUE)
    draw_arrow(ax, 0.84, 0.60, 0.84, 0.41, 'Approved Item', EMERALD)
    draw_arrow(ax, 0.72, 0.27, 0.61, 0.27, 'Match Alert', EMERALD)
    draw_arrow(ax, 0.36, 0.27, 0.24, 0.27, 'Persist State', NAVY)
    draw_arrow(ax, 0.14, 0.41, 0.14, 0.60, 'Feed & Stats', BLUE)

    plt.tight_layout()
    plt.savefig(f'{OUT_DIR}/data-flow-diagram.png', dpi=220, facecolor=BG)
    plt.close(fig)


if __name__ == '__main__':
    build_architecture_diagram()
    build_er_diagram()
    build_dfd_diagram()
    print('Generated all 3 diagrams in', OUT_DIR)

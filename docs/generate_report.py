"""
Generates the formal holistic assessment PDF report (`docs/FindIt_Project_Report.pdf`)
using ReportLab, embedding updated 8-collection diagrams, API specs,
test metrics (31/31 automated tests), and live rendered screenshots.
"""

import os
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    Image,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from PIL import Image as PILImage

DOCS_DIR = os.path.dirname(os.path.abspath(__file__))
PDF_PATH = os.path.join(DOCS_DIR, 'FindIt_Project_Report.pdf')

INDIGO = colors.HexColor('#4F46E5')
BLUE = colors.HexColor('#2563EB')
NAVY = colors.HexColor('#0F172A')
EMERALD = colors.HexColor('#10B981')
SURFACE = colors.HexColor('#F8FAFC')
BORDER = colors.HexColor('#CBD5E1')
TEXT_MUTED = colors.HexColor('#475569')


def scaled_image(path, max_width=6.4 * inch, max_height=3.9 * inch):
    with PILImage.open(path) as img:
        w, h = img.size
    ratio = min(max_width / w, max_height / h)
    return Image(path, width=w * ratio, height=h * ratio)


def build_styles():
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name='CoverBrand',
        fontName='Helvetica-Bold',
        fontSize=30,
        leading=36,
        textColor=INDIGO,
        alignment=TA_LEFT,
    ))
    styles.add(ParagraphStyle(
        name='CoverTitle',
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=28,
        textColor=NAVY,
        alignment=TA_LEFT,
    ))
    styles.add(ParagraphStyle(
        name='CoverSub',
        fontName='Helvetica',
        fontSize=11.5,
        leading=17,
        textColor=TEXT_MUTED,
        alignment=TA_LEFT,
    ))
    styles.add(ParagraphStyle(
        name='SectionHeading',
        fontName='Helvetica-Bold',
        fontSize=14.5,
        leading=19,
        textColor=NAVY,
        spaceBefore=10,
        spaceAfter=7,
    ))
    styles.add(ParagraphStyle(
        name='SubHeading',
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=INDIGO,
        spaceBefore=8,
        spaceAfter=4,
    ))
    styles.add(ParagraphStyle(
        name='Body',
        fontName='Helvetica',
        fontSize=9.6,
        leading=14,
        textColor=NAVY,
        alignment=TA_JUSTIFY,
        spaceAfter=6,
    ))
    styles.add(ParagraphStyle(
        name='Caption',
        fontName='Helvetica-Oblique',
        fontSize=8.4,
        leading=11.5,
        textColor=TEXT_MUTED,
        alignment=TA_CENTER,
        spaceAfter=9,
    ))
    styles.add(ParagraphStyle(
        name='TableHeaderCell',
        fontName='Helvetica-Bold',
        fontSize=8.7,
        leading=11.5,
        textColor=colors.white,
    ))
    styles.add(ParagraphStyle(
        name='TableBodyCell',
        fontName='Helvetica',
        fontSize=8.3,
        leading=11.5,
        textColor=NAVY,
    ))
    return styles


def styled_table(data, col_widths, styles):
    wrapped_rows = []
    for r_idx, row in enumerate(data):
        cell_style = styles['TableHeaderCell'] if r_idx == 0 else styles['TableBodyCell']
        wrapped_rows.append([Paragraph(str(cell), cell_style) for cell in row])

    table = Table(wrapped_rows, colWidths=col_widths, repeatRows=1)
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), NAVY),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 7),
        ('TOPPADDING', (0, 0), (-1, 0), 7),
        ('BACKGROUND', (0, 1), (-1, -1), colors.white),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, SURFACE]),
        ('GRID', (0, 0), (-1, -1), 0.5, BORDER),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 7),
        ('RIGHTPADDING', (0, 0), (-1, -1), 7),
        ('TOPPADDING', (0, 1), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 5),
    ]))
    return table


def draw_footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(BORDER)
    canvas.line(0.75 * inch, 0.55 * inch, A4[0] - 0.75 * inch, 0.55 * inch)
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(0.75 * inch, 0.38 * inch, 'FindIt Campus Lost & Found Portal — Nikhil Tyagi')
    canvas.drawRightString(A4[0] - 0.75 * inch, 0.38 * inch, f'Page {doc.page}')
    canvas.restoreState()


def generate_pdf():
    styles = build_styles()
    doc = SimpleDocTemplate(
        PDF_PATH,
        pagesize=A4,
        leftMargin=0.75 * inch,
        rightMargin=0.75 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.75 * inch,
        title='FindIt Campus Lost & Found Portal - Project Report',
        author='Nikhil Tyagi',
    )

    story = []

    # Cover Page
    story.append(Spacer(1, 0.7 * inch))
    story.append(Paragraph('FindIt', styles['CoverBrand']))
    story.append(Spacer(1, 0.08 * inch))
    story.append(Paragraph('Campus Lost & Found Portal — Comprehensive Project Report', styles['CoverTitle']))
    story.append(Spacer(1, 0.12 * inch))
    story.append(Paragraph("Tagline: \"Lost Something? Let's Find It Together.\"", styles['CoverSub']))
    story.append(Spacer(1, 0.4 * inch))

    cover_meta = [
        ['Project Field', 'Verified Details'],
        ['Project Name', 'FindIt — Campus Lost & Found Portal'],
        ['Developer & Repository Owner', 'Nikhil Tyagi'],
        ['GitHub Repository', 'https://github.com/NikhilTyagi0344/Nikhil-FindIt-Campus-Portal'],
        ['Technology Stack', 'MERN Stack (MongoDB, Express.js, React 18, Node.js, Vite, Tailwind CSS, QRCode)'],
        ['Database & Storage', 'Local MongoDB (127.0.0.1:27017/findit — 8 Collections) & Multer Local Disk Storage'],
        ['Functional Pages & Routes', '22 Complete Routes (Including Feedback & Edit Listing)'],
        ['Smart Matching Engine', 'Weighted Deterministic Algorithm (30% / 25% / 15% / 15% / 10% / 5%) + Synonym & Duplicate Check'],
        ['Advanced Campus Features', 'QR Codes, Printable Flyers, Claim Timelines & Receipts, Report Expiry/Renewal, Avatars, Flags, Storage Cleanup'],
        ['Automated & QA Testing', '31/31 Automated Vitest + Supertest + RTL Tests Passing • Full Chrome Desktop & Mobile QA Passed'],
    ]
    story.append(styled_table(cover_meta, [2.2 * inch, 4.5 * inch], styles))
    story.append(Spacer(1, 0.45 * inch))
    story.append(Paragraph(
        'Submitted for College Holistic Assessment — Engineered for 100% local execution '
        'without external cloud dependencies or paid API keys.',
        styles['CoverSub']
    ))
    story.append(PageBreak())

    # 1. Abstract & Architecture
    story.append(Paragraph('1. Executive Abstract & System Architecture', styles['SectionHeading']))
    story.append(Paragraph(
        'FindIt modernizes campus Lost & Found operations through a privacy-first local MERN application. '
        'Students log misplaced or discovered items with drag-and-drop photo uploads, duplicate detection, '
        'live autocomplete suggestions, saved search presets, 30-day expiry renewals, scannable QR codes, '
        'and printable noticeboard posters. A deterministic Smart Matching engine pairs opposite-type reports '
        'locally, while private ownership verification claims unlock official downloadable handover receipts '
        'upon administrator verification.',
        styles['Body']
    ))
    story.append(Spacer(1, 0.12 * inch))
    story.append(scaled_image(os.path.join(DOCS_DIR, 'diagrams/system-architecture.png'), max_width=6.6 * inch, max_height=3.9 * inch))
    story.append(Paragraph('Figure 1: FindIt Three-Tier Local MERN System Architecture', styles['Caption']))
    story.append(PageBreak())

    # 2. Database Design & Data Flow
    story.append(Paragraph('2. Database Design (8 Collections) & Data Flow Lifecycle', styles['SectionHeading']))
    story.append(scaled_image(os.path.join(DOCS_DIR, 'diagrams/er-diagram.png'), max_width=6.7 * inch, max_height=3.6 * inch))
    story.append(Paragraph('Figure 2: MongoDB Entity-Relationship Schema (Users, Items, Claims, Bookmarks, Notifications, ActivityLogs, Feedbacks, ListingFlags)', styles['Caption']))
    story.append(scaled_image(os.path.join(DOCS_DIR, 'diagrams/data-flow-diagram.png'), max_width=6.6 * inch, max_height=3.4 * inch))
    story.append(Paragraph('Figure 3: Level-1 Data Flow Lifecycle Including Moderation, Smart Matching, Claims & Receipts', styles['Caption']))
    story.append(PageBreak())

    # 3. Smart Matching & REST API Summary
    story.append(Paragraph('3. Smart Matching, Security & REST API Reference', styles['SectionHeading']))
    match_data = [
        ['Matching Factor', 'Weight', 'Implementation Strategy (server/utils/smartMatcher.js)'],
        ['Item Name / Title', '30%', 'Stop-word removal, campus synonym normalization (earphones/earbuds, specs/glasses), token overlap & stemming'],
        ['Category', '25%', 'Exact category parity with partial compatibility fallback for "Other"'],
        ['Primary Colour', '15%', 'Normalized colour matching + perceptual colour family grouping (Blue/Navy, Grey/Silver)'],
        ['Campus Location', '15%', 'Exact zone match + nearby building clusters & Security Desk proximity'],
        ['Brand / Make', '10%', 'Brand token overlap while treating generic placeholders neutrally'],
        ['Description Keywords', '5%', 'Filtered meaningful keyword overlap across descriptive text'],
    ]
    story.append(styled_table(match_data, [1.5 * inch, 0.75 * inch, 4.45 * inch], styles))
    story.append(Spacer(1, 0.14 * inch))

    api_data = [
        ['Module', 'Key Endpoints', 'Purpose'],
        ['Auth', 'POST /register, /login, /logout; GET /me; PUT /change-password', 'Student/Admin JWT cookie sessions & bcrypt updates'],
        ['Items', 'GET /, /stats, /suggestions, /mine, /:id; POST /, /check-duplicates, /:id/flag; PATCH /:id/return, /:id/renew; PUT/DELETE /:id', 'Item CRUD, search suggestions, duplicates, expiry & flags'],
        ['Claims', 'POST /; GET /mine, /:id, /:id/receipt; PATCH /:id/withdraw', 'Private ownership claims, verification timeline & official receipts'],
        ['Users', 'GET /dashboard, /activity, /search-preferences; PUT /profile; POST/DELETE /avatar, /saved-searches, /search-history', 'Dashboard metrics, avatar uploads, search prefs & activity log'],
        ['Feedback', 'GET /stories, /mine; POST /', 'Bug reports, feature ideas & public recovery stories'],
        ['Bookmarks & Alerts', 'GET/POST/DELETE /bookmarks/*; GET/PATCH/DELETE /notifications/*', 'Saved items & preference-aware notifications'],
        ['Admin', 'GET /analytics, /items, /claims, /users, /flags, /feedback, /uploads/audit, /logs, /export; PATCH review/status; POST /uploads/cleanup', 'Moderation, Bar/Area analytics, CSVs, flags, feedback & disk cleanup'],
    ]
    story.append(styled_table(api_data, [1.1 * inch, 3.3 * inch, 2.3 * inch], styles))
    story.append(PageBreak())

    # 4. Testing Results
    story.append(Paragraph('4. Automated Testing & Live Browser QA Summary', styles['SectionHeading']))
    test_data = [
        ['Verification Layer', 'Suite / Scope', 'Verified Outcome'],
        ['Smart Matching Unit Tests', 'server/tests/smartMatcher.test.js (Vitest)', '5 / 5 Passed'],
        ['Auth & Role Security', 'server/tests/auth.test.js (Supertest)', '4 / 4 Passed'],
        ['Item Uploads & Bookmarks', 'server/tests/itemsAndUpload.test.js (Supertest + Multer)', '2 / 2 Passed'],
        ['Lifecycle, Renewals & Errors', 'server/tests/itemLifecycle.test.js (Supertest)', '3 / 3 Passed'],
        ['Search, Presets & Dashboard', 'server/tests/searchAndDashboard.test.js (Supertest)', '2 / 2 Passed'],
        ['Claims & Admin Analytics', 'server/tests/claimsAndAdmin.test.js (Supertest)', '1 / 1 Passed'],
        ['Timeline, Receipts, Flags, Feedback & Cleanup', 'server/tests/advancedFeatures.test.js (Supertest)', '2 / 2 Passed'],
        ['Frontend UI & Feature Suites', 'client/src/tests/{components,pages,advancedFeatures}.test.jsx', '12 / 12 Passed'],
        ['Live Google Chrome QA', 'Desktop (1440px) & Mobile (390px) E2E across all features', '100% Passed (0 Console Errors)'],
    ]
    story.append(styled_table(test_data, [2.1 * inch, 2.9 * inch, 1.7 * inch], styles))
    story.append(Spacer(1, 0.16 * inch))

    # Screenshots
    story.append(Paragraph('5. Live Application Screenshots Showcase', styles['SectionHeading']))
    for rel_path, cap in [
        ('docs/screenshots/01-homepage-light.png', 'Figure 4: Redesigned FindIt Homepage with Trending Search Tags & Custom Illustration'),
        ('docs/screenshots/12-printable-poster.png', 'Figure 5: Print-Ready Campus Noticeboard Flyer Modal with Embedded Scannable QR Code'),
    ]:
        full_path = os.path.join(os.path.dirname(DOCS_DIR), rel_path)
        if os.path.exists(full_path):
            story.append(scaled_image(full_path, max_width=6.0 * inch, max_height=3.2 * inch))
            story.append(Paragraph(cap, styles['Caption']))

    story.append(PageBreak())
    for rel_path, cap in [
        ('docs/screenshots/13-claim-timeline-receipt.png', 'Figure 6: Official Ownership Claim Receipt Modal Issued After Admin Verification'),
        ('docs/screenshots/16-admin-feedback-flags.png', 'Figure 7: Admin Operations Center — Feedback Inbox, Flag Moderation & Storage Cleanup'),
    ]:
        full_path = os.path.join(os.path.dirname(DOCS_DIR), rel_path)
        if os.path.exists(full_path):
            story.append(scaled_image(full_path, max_width=6.0 * inch, max_height=3.4 * inch))
            story.append(Paragraph(cap, styles['Caption']))

    story.append(Paragraph('6. Documentation & Local Execution Reference', styles['SectionHeading']))
    story.append(Paragraph(
        'Additional guides in docs/: <b>USER_MANUAL.md</b>, <b>DEVELOPER_SETUP.md</b>, '
        '<b>TROUBLESHOOTING.md</b>, <b>API_DOCUMENTATION.md</b>, <b>TESTING_REPORT.md</b>, '
        '<b>VIVA_QUESTIONS.md</b>, and <b>PRESENTATION_CONTENT.md</b>.<br/><br/>'
        'Root Commands: <b>npm install</b> -> <b>npm run seed</b> -> <b>npm run dev</b>.<br/>'
        'Demo Student: <b>aarav.sharma@campus.edu / Student@123</b> • '
        'Demo Admin (/admin/login): <b>admin@findit.campus.edu / Admin@123</b>',
        styles['Body']
    ))

    doc.build(story, onFirstPage=draw_footer, onLaterPages=draw_footer)
    print('Updated PDF:', PDF_PATH)


if __name__ == '__main__':
    generate_pdf()

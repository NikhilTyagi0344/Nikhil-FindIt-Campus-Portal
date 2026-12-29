"""
Generates the formal holistic assessment PDF report (`docs/FindIt_Project_Report.pdf`)
using ReportLab, embedding verified diagrams, database schemas, API specs,
test metrics, and live rendered screenshots.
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


def scaled_image(path, max_width=6.4 * inch, max_height=4.0 * inch):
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
        fontSize=12,
        leading=18,
        textColor=TEXT_MUTED,
        alignment=TA_LEFT,
    ))
    styles.add(ParagraphStyle(
        name='SectionHeading',
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=20,
        textColor=NAVY,
        spaceBefore=12,
        spaceAfter=8,
    ))
    styles.add(ParagraphStyle(
        name='SubHeading',
        fontName='Helvetica-Bold',
        fontSize=11.5,
        leading=16,
        textColor=INDIGO,
        spaceBefore=8,
        spaceAfter=4,
    ))
    styles.add(ParagraphStyle(
        name='Body',
        fontName='Helvetica',
        fontSize=9.8,
        leading=14.5,
        textColor=NAVY,
        alignment=TA_JUSTIFY,
        spaceAfter=6,
    ))
    styles.add(ParagraphStyle(
        name='Caption',
        fontName='Helvetica-Oblique',
        fontSize=8.5,
        leading=12,
        textColor=TEXT_MUTED,
        alignment=TA_CENTER,
        spaceAfter=10,
    ))
    styles.add(ParagraphStyle(
        name='TableHeaderCell',
        fontName='Helvetica-Bold',
        fontSize=8.8,
        leading=12,
        textColor=colors.white,
    ))
    styles.add(ParagraphStyle(
        name='TableBodyCell',
        fontName='Helvetica',
        fontSize=8.4,
        leading=12,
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
        ('TOPPADDING', (0, 1), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 6),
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
    story.append(Spacer(1, 0.9 * inch))
    story.append(Paragraph('FindIt', styles['CoverBrand']))
    story.append(Spacer(1, 0.1 * inch))
    story.append(Paragraph('Campus Lost & Found Portal — Comprehensive Project Report', styles['CoverTitle']))
    story.append(Spacer(1, 0.15 * inch))
    story.append(Paragraph("Tagline: \"Lost Something? Let's Find It Together.\"", styles['CoverSub']))
    story.append(Spacer(1, 0.5 * inch))

    cover_meta = [
        ['Project Field', 'Verified Details'],
        ['Project Name', 'FindIt — Campus Lost & Found Portal'],
        ['Developer & Repository Owner', 'Nikhil Tyagi'],
        ['GitHub Repository', 'https://github.com/NikhilTyagi0344/Nikhil-FindIt-Campus-Portal'],
        ['Technology Stack', 'MERN Stack (MongoDB, Express.js, React 18, Node.js, Vite, Tailwind CSS)'],
        ['Database & Storage', 'Local MongoDB (127.0.0.1:27017/findit) & Multer Local Disk Storage'],
        ['Functional Pages Implemented', '21 Complete Pages (+ Edit Listing Route)'],
        ['Smart Matching Engine', 'Weighted Deterministic Algorithm (30% / 25% / 15% / 15% / 10% / 5%)'],
        ['Automated & QA Testing', '19/19 Automated Tests Passing • 30/30 Live Chrome Checks Passing'],
    ]
    story.append(styled_table(cover_meta, [2.3 * inch, 4.4 * inch], styles))
    story.append(Spacer(1, 0.6 * inch))
    story.append(Paragraph(
        'Submitted for College Holistic Assessment — Designed strictly for 100% local execution '
        'without external cloud dependencies or paid API keys.',
        styles['CoverSub']
    ))
    story.append(PageBreak())

    # 1. Abstract & Problem Statement
    story.append(Paragraph('1. Executive Abstract & Problem Statement', styles['SectionHeading']))
    story.append(Paragraph(
        'Across university campuses, valuable belongings—including wireless earbuds, calculators, '
        'RFID student ID cards, notebooks, wallets, and lab gear—are misplaced daily. Traditional '
        'recovery workflows rely on fragmented messaging groups or manual paper registers that lack '
        'searchability, cross-matching, privacy protection, and audit accountability.',
        styles['Body']
    ))
    story.append(Paragraph(
        'FindIt resolves this challenge via a full-stack local MERN portal offering 21 functional '
        'pages, drag-and-drop image uploads, multi-criteria filtering, a deterministic Smart Matching '
        'engine, privacy-isolated ownership verification claims, and an Administrator analytics and '
        'moderation dashboard powered by live MongoDB aggregations.',
        styles['Body']
    ))

    # 2. Technology Stack & Architecture
    story.append(Paragraph('2. System Architecture & Technology Stack', styles['SectionHeading']))
    stack_data = [
        ['Layer', 'Core Libraries & Responsibilities'],
        ['Frontend UI', 'React 18, Vite 6, Tailwind CSS 3 (Light/Dark), Framer Motion, Lucide React, Recharts, React Hot Toast, Axios'],
        ['Backend API', 'Node.js, Express.js, Mongoose, JWT (HTTP-only cookie + Bearer), bcrypt, Multer, Helmet, Express-Validator, Rate Limit'],
        ['Data Persistence', 'Local MongoDB 9.0 (Users, Items, Claims, Notifications, Bookmarks, ActivityLogs) & server/uploads/'],
        ['Automated QA', 'Vitest, Supertest, React Testing Library, JSDOM, Headless Google Chrome Verification'],
    ]
    story.append(styled_table(stack_data, [1.6 * inch, 5.1 * inch], styles))
    story.append(Spacer(1, 0.2 * inch))
    story.append(scaled_image(os.path.join(DOCS_DIR, 'diagrams/system-architecture.png'), max_width=6.6 * inch, max_height=3.6 * inch))
    story.append(Paragraph('Figure 1: FindIt Three-Tier Local MERN System Architecture', styles['Caption']))
    story.append(PageBreak())

    # 3. Database Design & Data Flow
    story.append(Paragraph('3. Database Design (ER Diagram) & Data Flow Lifecycle', styles['SectionHeading']))
    story.append(scaled_image(os.path.join(DOCS_DIR, 'diagrams/er-diagram.png'), max_width=6.6 * inch, max_height=3.6 * inch))
    story.append(Paragraph('Figure 2: MongoDB Entity-Relationship Schema (6 Collections & Indexes)', styles['Caption']))
    story.append(scaled_image(os.path.join(DOCS_DIR, 'diagrams/data-flow-diagram.png'), max_width=6.6 * inch, max_height=3.4 * inch))
    story.append(Paragraph('Figure 3: Level-1 Data Flow Lifecycle from Report Submission to Verified Return', styles['Caption']))
    story.append(PageBreak())

    # 4. Weighted Smart Matching & Security
    story.append(Paragraph('4. Deterministic Smart Matching & Security Controls', styles['SectionHeading']))
    match_data = [
        ['Matching Factor', 'Weight', 'Implementation Strategy (server/utils/smartMatcher.js)'],
        ['Item Name / Title', '30%', 'Stop-word filtering, Jaccard + containment overlap & 4-char prefix stemming'],
        ['Category', '25%', 'Exact category parity with graceful fallback weight for "Other"'],
        ['Primary Colour', '15%', 'Normalized colour matching + perceptual colour family grouping (e.g. Blue/Navy)'],
        ['Campus Location', '15%', 'Exact zone match + nearby building clusters & Security Desk proximity'],
        ['Brand / Make', '10%', 'Brand token overlap while treating generic placeholders neutrally'],
        ['Description Keywords', '5%', 'Filtered meaningful keyword overlap across descriptive text'],
    ]
    story.append(styled_table(match_data, [1.6 * inch, 0.8 * inch, 4.3 * inch], styles))
    story.append(Spacer(1, 0.15 * inch))

    story.append(Paragraph('Security & Privacy Architecture', styles['SubHeading']))
    story.append(Paragraph(
        '• Password Security: Passwords are salted and hashed with bcrypt (cost 12) and excluded from default queries (select: false).<br/>'
        '• Session & RBAC Guards: JWTs travel in HTTP-only SameSite=Lax cookies; protect and authorize("admin") enforce strict boundaries.<br/>'
        '• Private Ownership Proof: Claim evidence (ownershipProof, identifyingMarks, proofImage) is never returned on public item endpoints and is redacted for non-admin finders.<br/>'
        '• Upload & Export Hardening: Multer restricts uploads to JPG/PNG/WEBP (<= 5 MB); CSV exports escape formula-injection prefixes.',
        styles['Body']
    ))

    # 5. Complete API Summary
    story.append(Paragraph('5. REST API Endpoint Summary', styles['SectionHeading']))
    api_data = [
        ['Module', 'Key Endpoints', 'Purpose'],
        ['Auth', 'POST /register, /login, /logout; GET /me; PUT /change-password', 'Student/Admin auth & session lifecycle'],
        ['Items', 'GET /, /stats, /mine, /:id; POST /; PUT /:id; PATCH /:id/return; DELETE /:id', 'Item CRUD, search filters, smart matching'],
        ['Claims', 'POST /; GET /mine, /:id; PATCH /:id/withdraw', 'Private ownership claims & tracking'],
        ['Bookmarks', 'GET /; POST /:itemId; DELETE /:itemId', 'Saved campus items persistence'],
        ['Notifications', 'GET /; PATCH /read-all, /:id/read; DELETE /:id', 'Smart match & moderation alerts'],
        ['Users', 'GET /dashboard; PUT /profile', 'Student metrics & preferences'],
        ['Admin', 'GET /analytics, /items, /claims, /users, /logs, /export; PATCH review/status', 'Moderation, charts, CSV & audit trail'],
    ]
    story.append(styled_table(api_data, [1.1 * inch, 3.2 * inch, 2.4 * inch], styles))
    story.append(PageBreak())

    # 6. Testing & Verification Results
    story.append(Paragraph('6. Automated Testing & Live Chrome QA Verification', styles['SectionHeading']))
    test_data = [
        ['Verification Layer', 'Suite / Scope', 'Verified Outcome'],
        ['Backend Unit Tests', 'server/tests/smartMatcher.test.js (Vitest)', '4 / 4 Passed'],
        ['Backend Auth API', 'server/tests/auth.test.js (Supertest)', '4 / 4 Passed'],
        ['Backend Items & Uploads', 'server/tests/itemsAndUpload.test.js (Supertest + Multer)', '2 / 2 Passed'],
        ['Backend Claims & Admin', 'server/tests/claimsAndAdmin.test.js (Supertest + MongoDB)', '1 / 1 Passed'],
        ['Frontend UI & Pages', 'client/src/tests/*.test.jsx (React Testing Library)', '8 / 8 Passed'],
        ['Live Chrome QA', '30 Desktop (1440px) & Mobile (390px) E2E Checks', '30 / 30 Passed (0 Console Errors)'],
        ['Production Bundle', 'npm run build (Vite 6 code-split build)', 'Built cleanly in 6.43s'],
    ]
    story.append(styled_table(test_data, [1.8 * inch, 3.0 * inch, 1.9 * inch], styles))
    story.append(Spacer(1, 0.2 * inch))

    # Screenshots Showcase
    story.append(Paragraph('7. Live Application Screenshots', styles['SectionHeading']))
    screenshots = [
        ('docs/screenshots/01-homepage-light.png', 'Figure 4: FindIt Homepage (Light Mode) with Live Stats & Custom Hero Illustration'),
        ('docs/screenshots/02-homepage-dark.png', 'Figure 5: FindIt Homepage (Dark Mode) Demonstrating High-Contrast Surface Hierarchy'),
    ]
    for rel_path, cap in screenshots:
        full_path = os.path.join(os.path.dirname(DOCS_DIR), rel_path)
        if os.path.exists(full_path):
            story.append(scaled_image(full_path, max_width=6.2 * inch, max_height=3.4 * inch))
            story.append(Paragraph(cap, styles['Caption']))

    story.append(PageBreak())
    screenshots_p2 = [
        ('docs/screenshots/04-item-details-smart-match.png', 'Figure 6: Item Details Page & Weighted Smart Matching Breakdown Panel'),
        ('docs/screenshots/05-student-dashboard.png', 'Figure 7: Student Dashboard Showing Personal KPIs, Matches, and Notifications'),
    ]
    for rel_path, cap in screenshots_p2:
        full_path = os.path.join(os.path.dirname(DOCS_DIR), rel_path)
        if os.path.exists(full_path):
            story.append(scaled_image(full_path, max_width=6.2 * inch, max_height=3.7 * inch))
            story.append(Paragraph(cap, styles['Caption']))

    story.append(PageBreak())
    screenshots_p3 = [
        ('docs/screenshots/07-admin-analytics-dashboard.png', 'Figure 8: Admin Operations Dashboard with Recharts Analytics & CSV Export'),
        ('docs/screenshots/08-admin-claims-private-proof.png', 'Figure 9: Admin Claims Verification Queue Inspecting Private Ownership Proof'),
    ]
    for rel_path, cap in screenshots_p3:
        full_path = os.path.join(os.path.dirname(DOCS_DIR), rel_path)
        if os.path.exists(full_path):
            story.append(scaled_image(full_path, max_width=6.2 * inch, max_height=3.7 * inch))
            story.append(Paragraph(cap, styles['Caption']))

    # Demo Setup Summary
    story.append(Paragraph('8. Local Execution & Demo Credentials Summary', styles['SectionHeading']))
    story.append(Paragraph(
        'Commands from project root: <b>npm install</b> -> <b>npm run seed</b> -> <b>npm run dev</b>.<br/>'
        'Frontend runs at <b>http://localhost:5173</b>, Backend at <b>http://localhost:5000</b>, '
        'and MongoDB at <b>mongodb://127.0.0.1:27017/findit</b>.<br/><br/>'
        '• Demo Student Login: <b>aarav.sharma@campus.edu</b> (CS2024001) / <b>Student@123</b><br/>'
        '• Demo Admin Login (/admin/login): <b>admin@findit.campus.edu</b> / <b>Admin@123</b>',
        styles['Body']
    ))

    doc.build(story, onFirstPage=draw_footer, onLaterPages=draw_footer)
    print('Generated PDF:', PDF_PATH)


if __name__ == '__main__':
    generate_pdf()

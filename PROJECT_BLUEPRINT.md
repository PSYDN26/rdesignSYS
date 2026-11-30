# Southwestern College of Maritime, Business and Technology (SCMBT)
# SCMBT Institutional Admissions, Examination & Academic Portal System
## Master Project Blueprint & Architecture Specification (`PROJECT_BLUEPRINT.md`)

> **Document Version**: 2.4.0  
> **Status**: Production Reference Architecture  
> **Target System**: SCMBT Institutional Portal & Admissions Ecosystem  
> **Last Updated**: November 2026  

---

## 1. Executive Summary & System Vision

The **SCMBT Institutional Portal & Admissions System** is an enterprise-grade academic platform purpose-built for the **Southwestern College of Maritime, Business and Technology (SCMBT)**. It unifies institutional admissions testing, psychometric evaluations, historical academic migration, and faculty roster workflows under a rigorous, maritime-compliant digital architecture.

### Core Problems Solved
1. **Disparate Admissions & Guidance Silos**: Previously, entrance exams, paper-based Registered Psychometrician (RPM) aptitude assessments, and guidance referrals were tracked in disparate spreadsheets and paper binders.
2. **Regulatory & Maritime Accreditation Compliance**: CHED, MARINA, and ISO standards require strict verification of baseline student competencies prior to section assignment in degree programs such as BS Marine Transportation (BSMT) and BS Marine Engineering (BSMarE).
3. **Legacy Archive Inconsistencies**: Transferees and historical students often lacked standardized digital entrance exam records, requiring a dual-track migration workflow with cryptographic Executive VP approval.
4. **AI Design Slop & Header Bloat**: Conventional administrative portals are plagued by cluttered headers, patronizing instructional prose, nested multi-badge stacks, and cramped tables. SCMBT implements a strict **"Unslop" High-Craft Standard** emphasizing optical clarity, physical document constraints, and high-density tabular typography.

---

## 2. Technology Stack & Environment

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | 18.3.x / 19.x | Component-driven declarative UI architecture |
| **Build Tooling & Dev Server** | Vite | 5.4.x | Fast ESM HMR and optimized production bundling |
| **Iconography** | Lucide React | Latest | Unified 1.8px/2.0px stroke optical icon suite |
| **Typography** | Plus Jakarta Sans | Google Fonts | High-legibility geometric sans-serif for UI |
| **Styling Strategy** | Vanilla CSS + CSS Tokens | Modern CSS3 | Strict custom property tokens, no utility bloat |
| **Database Engine** | PostgreSQL | 14+ | Relational schema with JSONB and UUID extensions |
| **Asset Pipeline** | Optimized PNG / SVG | Lossless | Institutional crest, ship compass CTA, and emblems |

---

## 3. Design System & The 20 Unslop Heuristics

The visual language of SCMBT is governed by [`SCMBT_DESIGN_SYSTEM.md`](file:///home/antigravity/PSYDN26/rdesignSYS/SCMBT_DESIGN_SYSTEM.md) and [`SCMBT_UNSLOP_PLAYBOOK.md`](file:///home/antigravity/PSYDN26/rdesignSYS/SCMBT_UNSLOP_PLAYBOOK.md), eliminating generic AI design slop in favor of institutional precision.

### Color Tokens & Palette

```css
:root {
  /* Brand Foundations */
  --navy-primary: #042B4E;      /* Institutional Dark Navy: Header capsule, active tabs, bottom dock */
  --amber-accent: #F59E0B;      /* Warm Amber: Progress gauges, notification badges, active accents */
  --amber-accent-dark: #F98809; /* Deep Amber: SVG progress stroke, center CTA halo */
  --accent-green: #00C06D;      /* Emerald Green: Live lesson indicator, passing badges */
  --danger-signout: #DC2626;    /* Crimson Red: Destructive actions & signout */

  /* Surfaces & Canvases */
  --canvas-bg: #F1F5F9;         /* Master page cool-grey backdrop */
  --surface-white: #FFFFFF;     /* Pure white cards, paper forms, and panels */
  --sub-surface: #F8FAFC;       /* Section header pills, address containers, modal sub-headers */
  --border-subtle: #E2E8F0;     /* 1px structural container & card borders */

  /* Typography Colors */
  --text-primary: #0F172A;      /* High-contrast deep slate for headings and values */
  --text-secondary: #475569;    /* Balanced slate for labels and subtitles */
  --text-muted: #94A3B8;        /* Timestamps, disabled placeholders, inactive icons */

  /* Radii & Elevation */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-full: 9999px;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.05);
  --shadow-card: 0 4px 20px -2px rgba(4, 43, 78, 0.06);
}
```

### The 6 Institutional UI Commandments

1. **The "1 Title + 1 Subline" Header Rule**:
   - Every page header card is strictly capped at `80px` desktop height.
   - Contains exactly **one H1** and **one crisp subline**.
   - Zero filler badges (`Gate X`, `Directorate`, `Version`) unless displaying a dynamic real-time badge.
   - Zero patronizing instructional text (e.g. *"Click here to view..."*).
2. **Pure Value Table Architecture**:
   - Raw metrics (`81.9%`) are displayed directly with `tabular-nums`—no nested micro-graphs or verbose strings.
   - Dual-track columns for dual assessments: Entrance Exam and Guidance Aptitude are separated into dedicated columns.
   - Missing scores show an explicit `+ Input` action button.
   - Single gateway action: Each row features a concise `[Details]` or `[View Dossier]` button opening a full modal.
3. **Physical "Bond Paper" Form Layout**:
   - Forms (Biodata, Referral Slips, Profile Sheets) NEVER stretch edge-to-edge on widescreen displays.
   - Standard 8.5" constraint: `max-width: 816px` (or `860px`), centered horizontally on the cool-grey canvas.
   - Generous document-grade padding (`40px 48px` desktop, `24px 20px` mobile).
4. **Non-Clipping Scrollable Modal Dialogs**:
   - Modals are constrained to `max-height: 90vh` with an explicit flex layout (`flex-direction: column`).
   - Sticky header and footer controls; inner `.modal-body-scroll` has `overflow-y: auto; flex: 1 1 auto;`.
   - Flex children have `flex-shrink: 0;` ensuring cards and inputs never collapse or clip content.
   - Universal scrollbar suppression (`* { scrollbar-width: none }`) is strictly forbidden.
5. **Mobile Safe-Area Sealing & Dock Architecture**:
   - Mobile viewport `< 768px` features a solid `#042B4E` dock with an upward `120px` extension sealing the iOS/Android gesture bar.
   - Main content containers enforce `padding-bottom: calc(140px + env(safe-area-inset-bottom, 20px));` so the lowest inputs are never occluded behind the elevated circular CTA.
6. **Optical Alignment & Tabular Precision**:
   - Tabular figures (`tabular-nums`) on all numeric scores, timers, and roll indices.
   - Mathematical nested corner radius: $\text{Radius}_{\text{inner}} = \max(0, \text{Radius}_{\text{outer}} - \text{Padding})$.

---

## 4. End-to-End System Gates & Functional Modules

```mermaid
flowchart TD
    G1["Gate 1: Guidance Exam Bank<br/>(Policy, Categories & 90m Timer)"] --> G2["Gate 2: Applicant Exam Runner<br/>(Live 90m Test, 3 Categories)"]
    G2 -->|Score >= 50% & Categories Passed| AC["Admissions: Course Selection"]
    G2 -->|Score < 50% & Attempt < 3| G2Retake["Retake Attempt (Max 2 Retakes)"]
    G2 -->|Failed Retakes / Low Cutoff| G3["Gate 3: Guidance Referral Slip<br/>(Mandatory RPM Evaluation)"]
    G3 --> G4["Gate 4: RPM Aptitude Results<br/>(Mode A / Mode B Encoding)"]
    G4 -->|Released to Faculty| G6["Gate 6: Faculty Class Roster<br/>(Section Roll & Readiness Dossiers)"]
    
    LM["Historical Paper Archives / Transferees"] --> G5["Gate 5: Legacy Exam Migration<br/>(Dual Exam Track & EVP Approval)"]
    G5 -->|Approved by EVP| G6

    SPF["Student Profile Form<br/>(5-Step Biodata & 8-Doc Repo)"] -.->|Integrates With| G6
```

---

### Gate 1: Guidance Exam Bank & Setup (`GuidanceExamBank.jsx`)
- **Institutional Owner**: Guidance Center Head / Psychometricians.
- **Purpose**: Author, configure, and publish standardized institutional entrance examinations.
- **Key Capabilities**:
  - **Dual Tab Architecture**: `Test Bank Maker` (questions, choices, correct key assignment) and `Settings` (retake policies, duration, availability toggle).
  - **Category Quota Engine**: Dynamic balancing across **Numerical Reasoning** (30/40), **Intellectual / Abstract Reasoning** (30/40), and **Verbal Aptitude** (30/40).
  - **Exam Types**: Full Official 100-Item Examination vs. 10-Item Diagnostic Demo.
  - **Time & Passing Configuration**: 90-minute strict timer (`5400s`), overall passing cutoff (default 50.0%), and category threshold passing criteria.
  - **Immutable Version Publishing**: Generates version snapshots (e.g. `v2.4 - AY 2026-2027`) preventing retro-active alteration of historical test sessions.

---

### Gate 2: Applicant Entrance Examination Runner (`ApplicantExamRunner.jsx`)
- **User Role**: Freshman Applicant / Transferee.
- **Purpose**: Client-side, high-security synchronized exam execution environment.
- **Key Capabilities**:
  - **Live Synchronized Timer**: 90-minute countdown with automatic submission upon timer expiration.
  - **Question Navigation Grid**: Full-matrix item palette displaying answered, current, and flagged questions.
  - **Randomized Shuffling**: Cryptographic option and question order shuffling per session.
  - **Smart Automated Routing**:
    - *Pass ($\ge 50\%$ and category passing)*: Immediate routing to `course_selection` / Student Profile.
    - *Fail with remaining retakes*: Displays attempt counter (e.g. Attempt 1 of 3) and retake preparation guidelines.
    - *Exhausted retakes or sub-threshold*: Automatically generates Gate 3 Guidance Referral Slip.

---

### Gate 3: Guidance Referral Slip (`ApplicantReferralSlip.jsx`)
- **User Role**: Applicant & Guidance Intake Officer.
- **Format**: Physical **Bond Paper Sheet** constrained to standard document dimensions.
- **Key Capabilities**:
  - **Official Verification Header**: SCMBT crest, institutional document code, barcode, and control tracking number.
  - **Comprehensive Attempt Audit**: Full breakdown of all 3 exam attempts with date stamps, percentage scores, and category deficiencies.
  - **Directives & Schedule**: Assigned testing hall (Room 204), scheduled session, and list of required physical items (2B pencils, valid ID, SHS card).
  - **High-Fidelity Print Engine**: Dedicated CSS print styles removing browser headers/footers for clean physical sheet generation.

---

### Gate 4: RPM Written Aptitude Results Encoding (`GuidanceAptitudeResults.jsx`)
- **Institutional Owner**: Registered Psychometrician (RPM) under PRC License.
- **Purpose**: Psychometric encoding of standardized psychological test batteries (e.g., Raven's Standard Progressive Matrices - RPM, Purdue Non-Language Test).
- **Key Capabilities**:
  - **Dual-Mode Encoding**:
    - *Mode A (Structured Psychometrics)*: Raw score, percentile rank, stanine ($1-9$), IQ equivalent, and qualitative interpretation (Superior, Average, etc.).
    - *Mode B (Narrative Clinical Evaluation)*: Rich narrative letter format with clinical templates and formatting toolbar.
  - **Faculty Release Control Gate**: Explicit toggle preventing faculty members from accessing confidential aptitude assessments until authorized by the Guidance Office.
  - **Batch CSV Import**: Bulk upload capabilities with live parsing and error validation.
  - **Unsloped 5-Column Table**: `Student ID`, `Student Name`, `Aptitude Result / Evaluation`, `Status`, `Action`.

---

### Gate 5: Legacy Exam & Aptitude Migration (`GuidanceLegacyMigration.jsx`)
- **Institutional Owners**: Guidance Officer (Preparer) & Executive Vice President (Approver).
- **Purpose**: Digitalization and migration of historical paper archives and transferees without digital records.
- **Key Capabilities**:
  - **Dual Assessment Track**: Dedicated columns for both `Entrance Exam` and `Aptitude Test`, each showing pure `%` or `+ Input` action.
  - **Template Downloader**: Download CSV migration templates pre-configured with active exam version fields.
  - **Correction & Input Modal**: Comprehensive dossier dialog allowing manual score entry, category adjustments, and original proctor recording.
  - **EVP Approval Sign-Off**: Immutable approval state machine (`Pending`, `Approved`, `Rejected`) backed by Executive VP digital sign-off and remarks.

---

### Gate 6: Faculty Class Roster Sheet (`FacultyClassRoster.jsx`)
- **User Role**: Assigned Course Faculty (e.g., Capt. Eduardo Morales, MM for NAV 101 BSMT 1-Alpha).
- **Purpose**: Section roll and student baseline readiness verification for CHED and MARINA compliance.
- **Key Capabilities**:
  - **Streamlined Enrollment Roll**: Stripped of out-of-scope midterm/final grading and mentoring clutter to preserve baseline institutional focus.
  - **Readiness Metric Indicators**: Clean display of Entrance Exam % and Guidance Aptitude % alongside official enrollment statuses.
  - **Student Dossier Modal**: Comprehensive deep-dive dialog displaying psychological evaluations, SHS background, and admission history.
  - **CHED/MARINA Official Grade/Roster Print Layout**: Print-ready layout configured for maritime accreditation audits.

---

### Student Profile / Personal Data Sheet (`StudentProfileForm.jsx`)
- **Format**: Philippine Standard Biodata Form rendered in physical Bond Paper styling.
- **5 Unsloped Step Progression**:
  1. **Personal Information**: Complete name breakdown, PhilSys National ID, birth details, blood type, and contact information.
  2. **Family Background**: Parent, guardian, and emergency contact details with maritime family background tracking.
  3. **Educational Background**: Primary, Junior High, and Senior High School strand and honors.
  4. **Health & Physical Examination**: Maritime medical clearance, height, weight, color vision (Ishihara test), and hearing check.
  5. **Document Repository**: 8-document repository (PSA Birth Certificate, Form 137, Good Moral, Medical Clearance, 2x2 ID Photos, etc.).
- **Smart Address Duplication**: One-click synchronization from Residential Address to Permanent Address.

---

## 5. Navigation & Layout Architecture

### A. Desktop 3-Column Canvas System
- **Left Navigation Rail (`Sidebar.jsx`)**:
  - Width: `240px` (expanded) / `76px` (capsule collapsed).
  - Collapse Trigger: Centered SCMBT Maritime Crest Logo (`SCMBT_Crest.png`) toggles between expanded and compact modes without awkward chevrons.
  - Menu Items: Strict 1-word labels (`Dashboard`, `Tasks`, `Campus`, `Profile`, `Academics`, `Finance`, `Analytics`, `Settings`).
  - Active State: Dark Navy fill (`#042B4E`) with a 2px amber accent indicator bar (`#F98809`).
  - Bottom Utility: `Support`, `Settings`, and `Signout` (styled in distinct muted red `#DC2626`).
- **Top Header Bar (`TopBar.jsx`)**:
  - Height: `60px - 68px`, borderless bottom edge.
  - Center Capsule: Dark Navy pill (`#042B4E`) displaying the active page title (e.g., `Class Roster Sheet`).
  - Scroll Fade Extension: Soft gradient mask (`linear-gradient(to bottom, #EEF2F6 0%, rgba(238, 242, 246, 0.75) 45%, rgba(238, 242, 246, 0) 100%)`) extending 24px below the bar, dissolving content smoothly as it scrolls upward.
- **Right Rail (`ProfileProgressSidebar.jsx` & `TodoList.jsx`)**:
  - Width: `280px - 310px`.
  - Circular SVG completion ring (Amber stroke `#F59E0B`, 80% / 4 of 5 done).
  - Document sections checklist with active dark navy state and amber checkmarks.

### B. Mobile Native Bottom Navigation Bar (`CircleBottomNav.jsx`)
- **Viewport Constraint**: Active below `768px`.
- **Dock Dimensions**: Full-bleed `100%` width, `#042B4E` navy fill, upward safe-area extension.
- **SVG Notch Formula ($凹$)**:
  $$\text{Path: } M\;9\;0\;H\;(c-s)\;C\;(c-35)\;0\;(c-36)\;d\;c\;d\;C\;(c+36)\;d\;(c+35)\;0\;(c+s)\;0\;H\;(w-9)\;Q\;w\;0\;w\;9\;V\;78\;H\;0\;V\;9\;Q\;0\;0\;9\;0\;Z$$
  *(where $w = \text{navWidth}$, $c = w / 2$, $s = 61$, $d = 42$)*.
- **Elevated Circular Center CTA**:
  - `68px` circular disc elevated 50% above the bar and 50% sunken into the notch.
  - Houses the SCMBT Ship Menu Compass Emblem (`scmbt-ship-menu.png`).
  - 5 Standard Tabs: `[Tasks][Campus][Center: Home][Profile][More Drawer]`.

---

## 6. Database Schema & Data Models (PostgreSQL 14+)

The backend data architecture is codified in [`database/schema.sql`](file:///home/antigravity/PSYDN26/rdesignSYS/database/schema.sql).

### Entity Relationship Diagram

```mermaid
erDiagram
    STAFF_ACCOUNTS ||--o{ EXAM_REVISIONS : publishes
    STAFF_ACCOUNTS ||--o{ APTITUDE_REFERRALS : encodes
    STAFF_ACCOUNTS ||--o{ LEGACY_EXAM_MIGRATIONS : submits_or_approves
    APPLICATIONS ||--o{ EXAM_ATTEMPTS : takes
    APPLICATIONS ||--o| APTITUDE_REFERRALS : referred_to
    EXAMS ||--o{ EXAM_REVISIONS : versions
    EXAM_REVISIONS ||--|| EXAM_ANSWER_KEYS : secures
    EXAM_REVISIONS ||--o{ EXAM_ATTEMPTS : instances
```

### Table Specifications

#### 1. `staff_roles` & `staff_accounts`
- Manages institutional staff identities and role-based permissions:
  - `guidance_head`: Center director with publishing and release rights.
  - `rpm_officer`: Registered Psychometrician holding official PRC license.
  - `executive_vp`: Executive VP holding digital migration sign-off authority.
  - `faculty_member`: Academic instructor with roster access.

#### 2. `applications`
- Core student record holding `application_number`, identity, target program (e.g., `BS Marine Transportation`), SHS strand, and status state machine:
  - `'exam_pending'` $\rightarrow$ `'exam_passed'` $\rightarrow$ `'course_selection'` $\rightarrow$ `'enrolled'`.
  - Or `'exam_pending'` $\rightarrow$ `'aptitude_referred'` $\rightarrow$ `'course_selection'`.

#### 3. `exams`, `exam_revisions` & `exam_answer_keys`
- Implements version-controlled question authoring.
- `categories` (JSONB) defines quotas and passing thresholds.
- `questions` (JSONB) stores prompt, choices, and point values.
- Answer keys are isolated in `exam_answer_keys` to ensure server-side evaluation security.

#### 4. `exam_attempts`
- Tracks synchronized testing sessions.
- `shuffled_item_order` (JSONB) freezes per-session item distribution.
- `category_scores` (JSONB) stores per-category percentages and pass/fail states.
- `total_score` (NUMERIC) stores overall percentage.
- `passed` (BOOLEAN) evaluates total and category threshold satisfaction.

#### 5. `aptitude_referrals`
- Manages physical psychometric referrals and evaluation encoding.
- `evaluation_mode`: `'structured'` (Mode A) or `'narrative'` (Mode B).
- Mode A fields: `raw_score`, `percentile_rank`, `stanine`, `iq_equivalent`, `qualitative_interpretation`.
- Mode B field: `narrative_evaluation_html`.
- `is_released_to_faculty`: Gatekeeper boolean controlling visibility to faculty rosters.

#### 6. `legacy_exam_migrations`
- Stores digitized historical archives.
- `migrated_records` (JSONB) holds arrays of imported student exam records.
- `status`: `'draft'` $\rightarrow$ `'pending_evp'` $\rightarrow$ `'evp_approved'` / `'evp_rejected'`.
- `evp_digital_signature_hash`: Cryptographic audit stamp.

#### 7. `exam_system_audit_logs`
- Immutable event stream recording every administrative action (`EXAM_PUBLISHED`, `RESULT_ENCODED`, `FACULTY_RELEASE`, `EVP_MIGRATION_APPROVED`).

---

## 7. Role-Based Access Control (RBAC) Matrix

| Feature / Workspace Gate | Applicant | Guidance Counselor | RPM Officer | Guidance Head | Executive VP | Faculty Member |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Gate 1: Exam Bank & Setup** | ❌ | Read | Read | **Full (Publish)** | Read | ❌ |
| **Gate 2: Take Online Exam** | **Execute** | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Gate 3: Guidance Referral Slip** | **Read / Print** | **Full** | **Full** | **Full** | Read | ❌ |
| **Gate 4: RPM Aptitude Encoding** | ❌ | Read | **Full (Encode)** | **Full** | Read | ❌ |
| **Gate 4: Release to Faculty** | ❌ | ❌ | ❌ | **Approve / Toggle** | ❌ | ❌ |
| **Gate 5: Submit Legacy Migration** | ❌ | **Draft** | **Draft** | **Submit** | ❌ | ❌ |
| **Gate 5: EVP Migration Sign-Off** | ❌ | ❌ | ❌ | ❌ | **Approve / Reject** | ❌ |
| **Gate 6: View Section Roll** | ❌ | Read | Read | Read | Read | **Assigned Classes** |
| **Gate 6: View Aptitude Dossier** | ❌ | Full | Full | Full | Full | **If Released Only** |
| **Student Profile / PDS Form** | **Self Edit** | Read | Read | Read | Read | Read |

---

## 8. Codebase Directory & Component Map

```
/home/antigravity/PSYDN26/rdesignSYS/
├── index.html                                # HTML entry point (Plus Jakarta Sans, Viewport Safe-Area)
├── package.json                              # Project scripts & dependencies
├── vite.config.js                            # Vite development and bundle configuration
├── database/
│   └── schema.sql                            # Production PostgreSQL 14+ schema & DDL
├── src/
│   ├── main.jsx                              # Application entry point
│   ├── App.jsx                               # Root orchestrator, view switcher & state
│   ├── App.css                               # Root layout frame rules
│   ├── index.css                             # Master CSS custom properties & design tokens
│   ├── assets/
│   │   ├── SCMBT_Crest.png                   # Official institutional crest emblem
│   │   ├── scmbt-ship-menu.png               # Center ship circular CTA emblem
│   │   ├── Maritime_College_Seal_Emblem.png  # Maritime department seal
│   │   ├── scmbt_logo.png / .svg             # Brand wordmark assets
│   │   └── hero.png                          # Institutional imagery
│   ├── data/
│   │   └── examMockData.js                   # Comprehensive mock data store based on schema.sql
│   └── components/
│       │   /* Structural Navigation & Shell */
│       ├── Sidebar.jsx                       # Collapsible 240px/76px sidebar with Crest toggle
│       ├── TopBar.jsx                        # Borderless header with dark navy capsule title
│       ├── CircleBottomNav.jsx               # Mobile dock with scooped notch and elevated CTA
│       ├── CircleBottomNav.css               # Bottom nav SVG layout and safe-area styling
│       ├── ProfileProgressSidebar.jsx        # Right-rail circular completion gauge & checklist
│       ├── TodoList.jsx                      # Desktop right sidebar lesson tasks
│       ├── MainContent.jsx                   # Primary dashboard stage
│       ├── BrandLogo.jsx                     # Vector SCMBT crest and typography badge
│       ├── CreateClassModal.jsx              # Modal for creating academic courses
│       ├── EnterClassModal.jsx               # Live virtual simulator modal
│       │
│       │   /* Admissions & Testing Gates */
│       ├── GuidanceExamBank.jsx              # Gate 1: Exam Bank Maker, Settings, Category Quotas
│       ├── GuidanceExamBank.css              # Gate 1 styling
│       ├── ApplicantExamRunner.jsx           # Gate 2: 90m timed entrance exam runner
│       ├── ApplicantExamRunner.css           # Gate 2 styling
│       ├── ApplicantReferralSlip.jsx         # Gate 3: Physical bond paper referral slip
│       ├── ApplicantReferralSlip.css         # Gate 3 print & sheet styling
│       ├── GuidanceAptitudeResults.jsx       # Gate 4: RPM aptitude results encoding (Mode A/B)
│       ├── GuidanceAptitudeResults.css       # Gate 4 styling
│       ├── GuidanceLegacyMigration.jsx       # Gate 5: Dual-track legacy exam migration & EVP approval
│       ├── GuidanceLegacyMigration.css       # Gate 5 styling
│       ├── FacultyClassRoster.jsx            # Gate 6: Official section roll & CHED/MARINA printout
│       ├── FacultyClassRoster.css            # Gate 6 styling
│       └── StudentProfileForm.jsx            # Student Profile: 5 unsloped steps & 8-doc repo
│       └── StudentProfileForm.css            # Student Profile styling
```

---

## 9. Verification, Quality Assurance & Build Commands

### A. Dependency Installation
```bash
npm install
```

### B. Development Server
To launch the interactive development server:
```bash
npm run dev
```

### C. Code Quality & Linting
Verify standard code formatting and syntax:
```bash
npx oxlint
```

### D. Production Build
Verify strict compilation and tree-shaking:
```bash
npm run build
```

---

## 10. Architectural Governance & Future Roadmap

1. **Gate 7 (Registrar Official Transcript & Form 137 Sync)**:
   - Planned extension linking Gate 6 roster performance with registrar SIS databases.
2. **Biometric Testing Hall Verification**:
   - Integration with campus RFID card readers at Gate 2 entrance exam terminals.
3. **Automated MARINA STCW Course Mapping**:
   - Dynamic qualification matrix ensuring all enrolled maritime students meet STCW Table A-II/1 baseline aptitudes.

---
*Authored for Southwestern College of Maritime, Business and Technology by the Engineering Architecture Team.*

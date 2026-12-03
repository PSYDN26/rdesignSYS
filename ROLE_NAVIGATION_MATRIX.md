# NAVIS EIMS — Role Navigation Matrix (`ROLE_NAVIGATION_MATRIX.md`)

> **Configured Limit:** `max_visible_items = 7` (Main menu: max 7 items; Submenu: max 7 items including 1 generated `Back` item = max 6 selectable child items).  
> **Recommended Max Depth:** `3` (all 8 current roles resolve cleanly within depth `1`–`2`).

---

## 1. Quantitative Audit Summary Across All 8 Roles

| Role Key | Display Label | Legacy Flat Count | New Root Items (Max 7) | Max Submenu Items incl. Back (Max 7) | Max Depth | Total Reachable Pages | Groups Exceeding Limit | Duplicate Page Refs | Inaccessible Authorized Pages | Unauthorized Entries |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `registrar` | Registrar | **11** *(exceeded 7)* | **5** | **6** *(5 children + Back)* | 2 | 11 | 0 | 0 | 0 | 0 |
| `evaluator` | Evaluator | 7 | **4** | **4** *(3 children + Back)* | 2 | 7 | 0 | 0 | 0 | 0 |
| `accounting_officer` | Accounting Officer | 4 | **4** | 0 *(no submenus)* | 1 | 4 | 0 | 0 | 0 | 0 |
| `cashier` | Cashier | 5 | **4** | **3** *(2 children + Back)* | 2 | 5 | 0 | 0 | 0 | 0 |
| `cadet` | Cadet | 6 | **3** | **4** *(3 children + Back)* | 2 | 6 | 0 | 0 | 0 | 0 |
| `guidance` | Guidance | 4 | **3** | **3** *(2 children + Back)* | 2 | 4 | 0 | 0 | 0 | 0 |
| `faculty` | Faculty | 1 | **1** | 0 *(no submenus)* | 1 | 1 | 0 | 0 | 0 | 0 |
| `executive_vp` | Executive VP | 2 | **2** | 0 *(no submenus)* | 1 | 2 | 0 | 0 | 0 | 0 |

---

## 2. Role-by-Role Hierarchical Navigation Trees

### 2.1 `registrar` (Root: 5 / 7 | Max Submenu w/ Back: 6 / 7)
```text
Root (5 items)
├── Dashboard        [page: portal.dashboard -> home]
├── Curriculum  ›    [group -> Submenu: Back + 2 items = 3/7]
│   ├── ← Back       (generated)
│   ├── Subjects     [page: registrar.subjects -> gate-7] (default)
│   └── Builder      [page: registrar.curriculum -> gate-8]
├── Enrollment  ›    [group -> Submenu: Back + 5 items = 6/7]
│   ├── ← Back       (generated)
│   ├── Runs         [page: registrar.enrollment_runs -> gate-9]
│   ├── Sections     [page: registrar.sections -> gate-10]
│   ├── Clearance    [page: enrollment.clearance -> gate-12]
│   ├── Evaluation   [page: enrollment.evaluation -> gate-13]
│   └── Confirmation [page: registrar.enrollment_confirm -> gate-15]
├── Cashiering  ›    [group -> Submenu: Back + 2 items = 3/7]
│   ├── ← Back       (generated)
│   ├── Series       [page: cashier.receipt_series -> gate-14a]
│   └── Payments     [page: cashier.pos -> gate-14b]
└── Rosters          [page: faculty.roster -> faculty-roster]
Utilities (separate footer): Signout
```

### 2.2 `evaluator` (Root: 4 / 7 | Max Submenu w/ Back: 4 / 7)
```text
Root (4 items)
├── Evaluation       [page: enrollment.evaluation -> gate-13] (default)
├── Clearance        [page: enrollment.clearance -> gate-12]
├── Curriculum  ›    [group -> Submenu: Back + 2 items = 3/7]
│   ├── ← Back       (generated)
│   ├── Subjects     [page: registrar.subjects -> gate-7]
│   └── Builder      [page: registrar.curriculum -> gate-8]
└── Scheduling  ›    [group -> Submenu: Back + 3 items = 4/7]
    ├── ← Back       (generated)
    ├── Runs         [page: registrar.enrollment_runs -> gate-9]
    ├── Sections     [page: registrar.sections -> gate-10]
    └── Rosters      [page: faculty.roster -> faculty-roster]
Utilities (separate footer): Signout
```

### 2.3 `accounting_officer` (Root: 4 / 7 | Depth: 1 — no unnecessary nesting)
```text
Root (4 items)
├── Dashboard        [page: portal.dashboard -> home]
├── Tuition          [page: accounting.tuition -> gate-11] (default)
├── Assessment       [page: enrollment.evaluation -> gate-13]
└── Payments         [page: cashier.pos -> gate-14b]
Utilities (separate footer): Signout
```

### 2.4 `cashier` (Root: 4 / 7 | Max Submenu w/ Back: 3 / 7)
```text
Root (4 items)
├── Dashboard        [page: portal.dashboard -> home]
├── Payments         [page: cashier.pos -> gate-14b] (default)
├── Series           [page: cashier.receipt_series -> gate-14a]
└── Verification ›   [group -> Submenu: Back + 2 items = 3/7]
    ├── ← Back       (generated)
    ├── Clearance    [page: enrollment.clearance -> gate-12]
    └── Assessment   [page: enrollment.evaluation -> gate-13]
Utilities (separate footer): Signout
```

### 2.5 `cadet` (Root: 3 / 7 | Max Submenu w/ Back: 4 / 7)
```text
Root (3 items)
├── Profile          [page: student.profile -> profile]
├── Enrollment  ›    [group -> Submenu: Back + 3 items = 4/7]
│   ├── ← Back       (generated)
│   ├── Clearance    [page: enrollment.clearance -> gate-12]
│   ├── Assessment   [page: enrollment.evaluation -> gate-13]
│   └── COE          [page: registrar.enrollment_confirm -> gate-15] (default)
└── Finance     ›    [group -> Submenu: Back + 2 items = 3/7]
    ├── ← Back       (generated)
    ├── Tuition      [page: accounting.tuition -> gate-11]
    └── Receipts     [page: cashier.pos -> gate-14b]
Utilities (separate footer): Signout
```

### 2.6 `guidance` (Root: 3 / 7 | Max Submenu w/ Back: 3 / 7)
```text
Root (3 items)
├── Aptitude         [page: guidance.aptitude_results -> aptitude-results] (default)
├── Referrals        [page: guidance.referral_slip -> referral-slip]
└── Exams       ›    [group -> Submenu: Back + 2 items = 3/7]
    ├── ← Back       (generated)
    ├── Exam Bank    [page: guidance.exam_bank -> exam-bank]
    └── Exam Runner  [page: guidance.applicant_exam -> applicant-exam]
Utilities (separate footer): Signout
```

### 2.7 `faculty` (Root: 1 / 7 | Depth: 1)
```text
Root (1 item)
└── Rosters          [page: faculty.roster -> faculty-roster] (default)
Utilities (separate footer): Signout
```

### 2.8 `executive_vp` (Root: 2 / 7 | Depth: 1)
```text
Root (2 items)
├── Migration        [page: guidance.legacy_migration -> legacy-migration] (default)
└── Dashboard        [page: portal.dashboard -> home]
Utilities (separate footer): Signout
```

---

## 3. Separated Access Types Audit (View Product / View Screen / Operate / Approve)

Viewing an output screen does **not** automatically grant operational control:
- `cadet` holds `screen:tuition:view` and `screen:cashier_pos:view` (read-only visibility of tuition schedule & receipts) with **zero** `operate:tuition` or `operate:cashier_pos` permissions.
- `accounting_officer` holds `screen:evaluation:view` and `screen:cashier_pos:view` with **zero** `operate:evaluation` or `operate:cashier_pos` permissions; it holds `operate:tuition` and `approve:tuition`.
- `registrar` holds `screen:cashier_pos:view` and `screen:receipt_series:view` without `operate:cashier_pos`; operational authority focuses on `operate:subjects`, `operate:curriculum`, `operate:enrollment_runs`, `operate:sections`, `operate:enrollment_confirm`, `approve:curriculum`, and `approve:enrollment_confirm`.
- `executive_vp` holds `approve:legacy_migration` without exam authoring (`operate:exam_bank`).

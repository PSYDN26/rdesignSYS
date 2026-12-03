import {
  LayoutGrid,
  BookOpen,
  ClipboardCheck,
  FileText,
  Brain,
  FileSpreadsheet,
  GraduationCap,
  Users,
  Layers,
  ShieldCheck,
  Calculator,
  Receipt,
  FileCheck2,
  Settings,
  HelpCircle,
  LogOut,
  ArrowLeft,
  ChevronRight,
  Anchor,
  Building2,
  MoreHorizontal
} from 'lucide-react';

/**
 * Approved Icon Registry (Section 13)
 * Only icon keys declared here can be rendered by configuration-driven menus.
 */
export const ICON_REGISTRY = Object.freeze({
  'layout-grid': LayoutGrid,
  'layout-dashboard': LayoutGrid,
  'book-open': BookOpen,
  'clipboard-check': ClipboardCheck,
  'file-text': FileText,
  'brain': Brain,
  'file-spreadsheet': FileSpreadsheet,
  'graduation-cap': GraduationCap,
  'users': Users,
  'layers': Layers,
  'shield-check': ShieldCheck,
  'calculator': Calculator,
  'receipt': Receipt,
  'file-check-2': FileCheck2,
  'settings': Settings,
  'help-circle': HelpCircle,
  'log-out': LogOut,
  'arrow-left': ArrowLeft,
  'chevron-right': ChevronRight,
  'anchor': Anchor,
  'building-2': Building2,
  'more-horizontal': MoreHorizontal,
});

export function getRegisteredIcon(iconKey) {
  return ICON_REGISTRY[iconKey] || LayoutGrid;
}

/**
 * Approved Page Registry (Section 15 & 16)
 * Maps stable page_key identifiers to legacy tab IDs, feature IDs, workflows, and screen permissions.
 */
export const PAGE_REGISTRY = Object.freeze({
  'portal.dashboard': {
    page_key: 'portal.dashboard',
    tab_id: 'home',
    feature_id: 'FEAT-DASH-01',
    label: 'Dashboard',
    title: 'Dashboard',
    section: 'General',
    icon_key: 'layout-grid',
    product_key: 'product:portal:view',
    screen_permission: 'screen:dashboard:view',
    keywords: 'home overview schedule dashboard classes',
    desc: 'Central institutional portal overview',
  },
  'registrar.subjects': {
    page_key: 'registrar.subjects',
    tab_id: 'gate-7',
    feature_id: 'FEAT-CUR-01',
    label: 'Subjects',
    title: 'Subject Master List',
    section: 'Curriculum',
    icon_key: 'book-open',
    product_key: 'product:registrar:view',
    screen_permission: 'screen:subjects:view',
    keywords: 'subjects courses units catalog prerequisites',
    desc: 'Course catalog & prerequisite master',
  },
  'registrar.curriculum': {
    page_key: 'registrar.curriculum',
    tab_id: 'gate-8',
    feature_id: 'FEAT-CUR-02',
    label: 'Curriculum',
    title: 'Curriculum Builder',
    section: 'Curriculum',
    icon_key: 'layers',
    product_key: 'product:registrar:view',
    screen_permission: 'screen:curriculum:view',
    keywords: 'curriculum program prospectus year semester',
    desc: 'Degree program year/semester curriculum grid',
  },
  'registrar.enrollment_runs': {
    page_key: 'registrar.enrollment_runs',
    tab_id: 'gate-9',
    feature_id: 'FEAT-ENR-01',
    label: 'Enrollment Runs',
    title: 'Enrollment Run Setup',
    section: 'Enrollment',
    icon_key: 'file-spreadsheet',
    product_key: 'product:registrar:view',
    screen_permission: 'screen:enrollment_runs:view',
    keywords: 'enrollment run term semester offered subjects',
    desc: 'Term activation & offered subjects',
  },
  'registrar.sections': {
    page_key: 'registrar.sections',
    tab_id: 'gate-10',
    feature_id: 'FEAT-ENR-02',
    label: 'Sections',
    title: 'Section Management & Preferential Slots',
    section: 'Enrollment',
    icon_key: 'users',
    product_key: 'product:registrar:view',
    screen_permission: 'screen:sections:view',
    keywords: 'sections preferential slots schedules capacity',
    desc: 'Capacity & preferential slot allocation',
  },
  'accounting.tuition': {
    page_key: 'accounting.tuition',
    tab_id: 'gate-11',
    feature_id: 'FEAT-FIN-01',
    label: 'Tuition',
    title: 'Tuition & Fee Assessment',
    section: 'Finance',
    icon_key: 'calculator',
    product_key: 'product:finance:view',
    screen_permission: 'screen:tuition:view',
    keywords: 'tuition fees installment billing rates',
    desc: 'Tuition fees & course installment rates',
  },
  'enrollment.clearance': {
    page_key: 'enrollment.clearance',
    tab_id: 'gate-12',
    feature_id: 'FEAT-ENR-03',
    label: 'Clearance',
    title: 'Parallel Academic Clearance',
    section: 'Enrollment',
    icon_key: 'shield-check',
    product_key: 'product:registrar:view',
    screen_permission: 'screen:clearance:view',
    keywords: 'clearance holds offices signatories slip',
    desc: 'Parallel department clearance & slip',
  },
  'enrollment.evaluation': {
    page_key: 'enrollment.evaluation',
    tab_id: 'gate-13',
    feature_id: 'FEAT-ENR-04',
    label: 'Evaluation',
    title: 'Interim Evaluation & Assessment',
    section: 'Enrollment',
    icon_key: 'clipboard-check',
    product_key: 'product:registrar:view',
    screen_permission: 'screen:evaluation:view',
    keywords: 'evaluation assessment schedule audit load',
    desc: '3-Tab prerequisite audit & assessment',
  },
  'cashier.receipt_series': {
    page_key: 'cashier.receipt_series',
    tab_id: 'gate-14a',
    feature_id: 'FEAT-FIN-02',
    label: 'Receipt Series',
    title: 'Receipt Series Manager',
    section: 'Cashiering',
    icon_key: 'file-spreadsheet',
    product_key: 'product:finance:view',
    screen_permission: 'screen:receipt_series:view',
    keywords: 'receipt series booklet numbers cashier',
    desc: 'Cashier OR booklet range allocation',
  },
  'cashier.pos': {
    page_key: 'cashier.pos',
    tab_id: 'gate-14b',
    feature_id: 'FEAT-FIN-03',
    label: 'Payments',
    title: 'Cashier Register POS',
    section: 'Cashiering',
    icon_key: 'receipt',
    product_key: 'product:finance:view',
    screen_permission: 'screen:cashier_pos:view',
    keywords: 'cashier pos payments receipts exam permit soa',
    desc: 'Payment register, official receipts & permits',
  },
  'registrar.enrollment_confirm': {
    page_key: 'registrar.enrollment_confirm',
    tab_id: 'gate-15',
    feature_id: 'FEAT-ENR-05',
    label: 'Confirmation',
    title: 'Enrollment Confirmation & COE',
    section: 'Enrollment',
    icon_key: 'file-check-2',
    product_key: 'product:registrar:view',
    screen_permission: 'screen:enrollment_confirm:view',
    keywords: 'coe certificate enrollment confirmation',
    desc: 'Official COE validation & printout',
  },
  'guidance.exam_bank': {
    page_key: 'guidance.exam_bank',
    tab_id: 'exam-bank',
    feature_id: 'FEAT-ADM-01',
    label: 'Exam Bank',
    title: 'Exam Bank & Setup',
    section: 'Admissions',
    icon_key: 'book-open',
    product_key: 'product:admissions:view',
    screen_permission: 'screen:exam_bank:view',
    keywords: 'exam bank questions categories entrance test',
    desc: 'Institutional entrance exam authoring',
  },
  'guidance.applicant_exam': {
    page_key: 'guidance.applicant_exam',
    tab_id: 'applicant-exam',
    feature_id: 'FEAT-ADM-02',
    label: 'Exam Runner',
    title: 'Entrance Examination',
    section: 'Admissions',
    icon_key: 'clipboard-check',
    product_key: 'product:admissions:view',
    screen_permission: 'screen:applicant_exam:view',
    keywords: 'applicant entrance exam timed runner test',
    desc: 'Timed 90-minute applicant test',
  },
  'guidance.referral_slip': {
    page_key: 'guidance.referral_slip',
    tab_id: 'referral-slip',
    feature_id: 'FEAT-ADM-03',
    label: 'Referrals',
    title: 'Guidance Referral Slip',
    section: 'Admissions',
    icon_key: 'file-text',
    product_key: 'product:admissions:view',
    screen_permission: 'screen:referral_slip:view',
    keywords: 'referral slip guidance counseling aptitude',
    desc: 'Physical referral for RPM evaluation',
  },
  'guidance.aptitude_results': {
    page_key: 'guidance.aptitude_results',
    tab_id: 'aptitude-results',
    feature_id: 'FEAT-ADM-04',
    label: 'Aptitude',
    title: 'RPM Aptitude Encoding',
    section: 'Admissions',
    icon_key: 'brain',
    product_key: 'product:admissions:view',
    screen_permission: 'screen:aptitude_results:view',
    keywords: 'aptitude rpm results psychometric encoding',
    desc: 'Mode A/B psychological test encoding',
  },
  'guidance.legacy_migration': {
    page_key: 'guidance.legacy_migration',
    tab_id: 'legacy-migration',
    feature_id: 'FEAT-ADM-05',
    label: 'Migration',
    title: 'Legacy Exam Migration',
    section: 'Executive',
    icon_key: 'file-spreadsheet',
    product_key: 'product:admissions:view',
    screen_permission: 'screen:legacy_migration:view',
    keywords: 'migration legacy csv archive evp approval',
    desc: 'Paper archive digitalization & EVP sign-off',
  },
  'faculty.roster': {
    page_key: 'faculty.roster',
    tab_id: 'faculty-roster',
    feature_id: 'FEAT-FAC-01',
    label: 'Rosters',
    title: 'Class Roster Sheet',
    section: 'Faculty',
    icon_key: 'graduation-cap',
    product_key: 'product:faculty:view',
    screen_permission: 'screen:faculty_roster:view',
    keywords: 'faculty class roster sheet permits grades',
    desc: 'Section roll & student baseline readiness',
  },
  'student.profile': {
    page_key: 'student.profile',
    tab_id: 'profile',
    feature_id: 'FEAT-STU-01',
    label: 'Profile',
    title: 'Cadet Profile',
    section: 'Student',
    icon_key: 'users',
    product_key: 'product:student_portal:view',
    screen_permission: 'screen:student_profile:view',
    keywords: 'student cadet profile biodata documents',
    desc: '5-Step Philippine standard biodata sheet',
  },
  'system.settings': {
    page_key: 'system.settings',
    tab_id: 'settings',
    feature_id: 'FEAT-CFG-01',
    label: 'Settings',
    title: 'System Settings & Role Explorer',
    section: 'System',
    icon_key: 'settings',
    product_key: 'product:portal:view',
    screen_permission: 'screen:system_settings:view',
    keywords: 'settings preferences roles permissions config',
    desc: 'System preferences & role explorer',
  },
});

// Fast reverse lookup from legacy tab_id (e.g., 'gate-7') to page_key (e.g., 'registrar.subjects')
export const TAB_TO_PAGE_KEY = Object.freeze(
  Object.values(PAGE_REGISTRY).reduce((acc, entry) => {
    acc[entry.tab_id] = entry.page_key;
    return acc;
  }, { 'gate-14': 'cashier.pos' })
);

export function getPageByKey(pageKey) {
  return PAGE_REGISTRY[pageKey] || null;
}

export function getPageByTabId(tabId) {
  const key = TAB_TO_PAGE_KEY[tabId];
  return key ? PAGE_REGISTRY[key] : null;
}

/**
 * Authoritative Role Permissions Catalog (Section 20)
 * Strictly separates:
 *  - product:*:view   (View product)
 *  - screen:*:view    (View screen)
 *  - operate:*        (Operate source feature)
 *  - approve:*        (Approve workflow transitions)
 *
 * Viewing a process output (e.g. Cadet viewing Receipts/Tuition or Accounting viewing Assessment)
 * grants screen:*:view WITHOUT granting operate:* on the source feature.
 */
export const ROLE_PERMISSION_MATRIX = Object.freeze({
  registrar: [
    'product:portal:view', 'product:registrar:view', 'product:finance:view', 'product:faculty:view',
    'screen:dashboard:view', 'screen:subjects:view', 'screen:curriculum:view',
    'screen:enrollment_runs:view', 'screen:sections:view', 'screen:clearance:view',
    'screen:evaluation:view', 'screen:receipt_series:view', 'screen:cashier_pos:view',
    'screen:enrollment_confirm:view', 'screen:faculty_roster:view', 'screen:system_settings:view',
    'operate:subjects', 'operate:curriculum', 'operate:enrollment_runs', 'operate:sections',
    'operate:clearance:registrar', 'operate:enrollment_confirm',
    'approve:curriculum', 'approve:enrollment_confirm',
  ],
  evaluator: [
    'product:portal:view', 'product:registrar:view', 'product:faculty:view',
    'screen:subjects:view', 'screen:curriculum:view', 'screen:enrollment_runs:view',
    'screen:sections:view', 'screen:clearance:view', 'screen:evaluation:view',
    'screen:faculty_roster:view', 'screen:system_settings:view',
    'operate:evaluation', 'operate:clearance:evaluator',
  ],
  accounting_officer: [
    'product:portal:view', 'product:finance:view',
    'screen:dashboard:view', 'screen:tuition:view', 'screen:evaluation:view',
    'screen:cashier_pos:view', 'screen:system_settings:view',
    'operate:tuition', 'approve:tuition',
  ],
  cashier: [
    'product:portal:view', 'product:finance:view',
    'screen:dashboard:view', 'screen:cashier_pos:view', 'screen:receipt_series:view',
    'screen:clearance:view', 'screen:evaluation:view', 'screen:system_settings:view',
    'operate:cashier_pos', 'operate:receipt_series',
  ],
  cadet: [
    'product:portal:view', 'product:student_portal:view',
    'screen:student_profile:view', 'screen:clearance:view', 'screen:evaluation:view',
    'screen:enrollment_confirm:view', 'screen:tuition:view', 'screen:cashier_pos:view',
    'screen:system_settings:view',
    'operate:student_profile:own',
  ],
  guidance: [
    'product:portal:view', 'product:admissions:view',
    'screen:exam_bank:view', 'screen:applicant_exam:view',
    'screen:referral_slip:view', 'screen:aptitude_results:view',
    'screen:system_settings:view',
    'operate:exam_bank', 'operate:aptitude_results', 'approve:exam_revision',
  ],
  faculty: [
    'product:portal:view', 'product:faculty:view',
    'screen:faculty_roster:view', 'screen:system_settings:view',
    'operate:faculty_roster',
  ],
  executive_vp: [
    'product:portal:view', 'product:admissions:view',
    'screen:legacy_migration:view', 'screen:dashboard:view',
    'screen:system_settings:view',
    'approve:legacy_migration',
  ],
});

export function getRolePermissions(roleKey) {
  return new Set(ROLE_PERMISSION_MATRIX[roleKey] || []);
}

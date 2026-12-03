// ============================================================================
// SCMBT ADMISSIONS & EXAM SYSTEM MOCK DATA STORE
// Modeled directly from database/schema.sql
// ============================================================================

export const STAFF_ROLES = {
  GUIDANCE_HEAD: {
    id: 'guidance_head',
    title: 'Guidance Center Head',
    department: 'Guidance Office',
  },
  GUIDANCE_OFFICER: {
    id: 'guidance_officer',
    title: 'Guidance Counselor / Officer',
    department: 'Guidance Office',
  },
  RPM_OFFICER: {
    id: 'rpm_officer',
    title: 'Registered Psychometrician (RPM)',
    department: 'Guidance Office',
  },
  EXECUTIVE_VP: {
    id: 'executive_vp',
    title: 'Executive Vice President',
    department: 'Executive',
  },
  FACULTY_MEMBER: {
    id: 'faculty_member',
    title: 'Professor / Instructor',
    department: 'Faculty',
  },
  REGISTRAR: {
    id: 'registrar',
    title: 'Registrar',
    department: 'Registrar Office',
  },
  EVALUATOR: {
    id: 'evaluator',
    title: 'Evaluator',
    department: 'Registrar Office',
  },
  ACCOUNTING_OFFICER: {
    id: 'accounting_officer',
    title: 'Accounting Officer',
    department: 'Accounting Office',
  },
  CASHIER: {
    id: 'cashier',
    title: 'Cashier',
    department: 'Cashier Office',
  },
  STUDENT: {
    id: 'student',
    title: 'Student',
    department: 'Students',
  },
  APPLICANT: {
    id: 'applicant',
    title: 'Applicant',
    department: 'Admissions',
  },
};

export const CURRENT_STAFF_USER = {
  id: 'usr-rpm-001',
  employeeId: 'EMP-2022-0418',
  name: 'Maria Elena Santos, RPM',
  email: 'm.santos@scmbt.edu.ph',
  roleId: 'rpm_officer',
  rpmLicenseNumber: 'PRC-RPM-0048192',
  department: 'Guidance Office',
};

// Default Exam Configuration Initial State
export const INITIAL_EXAM_CONFIG = {
  examCode: 'SCMBT-ENTRANCE-2026',
  title: 'SCMBT Institutional Freshman Entrance Examination',
  description: 'Standardized entrance examination assessing cognitive capacity, numerical proficiency, verbal comprehension, and intellectual aptitude for maritime and collegiate degree programs.',
  examType: 'official_100', // 'official_100' or 'demo_10'
  timeLimitMinutes: 90, // 1 hour 30 mins (5400 seconds)
  overallPassingScore: 50.0, // Configurable passing percentage (default 50%)
  maxRetakes: 2, // 1 initial + 2 retakes = 3 total attempts
  isAvailable: true, // Exam availability switch
  availabilityNotice: 'Open for AY 2026–2027 Freshman Admissions Testing',
  categories: [
    {
      id: 'num',
      name: 'Numerical Reasoning',
      officialQuota: 30,
      demoQuota: 3,
      minPassScore: 50.0, // Min passing % in this category
      description: 'Arithmetic operations, proportions, algebraic logic, and maritime nautical calculations.',
    },
    {
      id: 'intel',
      name: 'Intellectual & Abstract',
      officialQuota: 30,
      demoQuota: 3,
      minPassScore: 50.0,
      description: 'Pattern recognition, sequential inductive logic, and non-verbal matrix deductions.',
    },
    {
      id: 'verb',
      name: 'Verbal Aptitude',
      officialQuota: 25,
      demoQuota: 2,
      minPassScore: 50.0,
      description: 'English vocabulary, contextual sentence comprehension, and technical analogy.',
    },
    {
      id: 'spatial',
      name: 'Spatial & Mechanical',
      officialQuota: 15,
      demoQuota: 2,
      minPassScore: 45.0,
      description: '3D rotation, gear mechanisms, directional bearings, and nautical chart perspectives.',
    },
  ],
};

// Sample Question Bank Items
export const INITIAL_QUESTION_BANK = [
  // --- Category: Numerical Reasoning (num) ---
  {
    id: 'q-num-01',
    categoryId: 'num',
    prompt: 'A vessel is steaming at a constant speed of 18 knots. If 1 nautical mile equals 1.852 kilometers, what is the vessel’s approximate speed in kilometers per hour?',
    choices: [
      { id: 'a', text: '28.4 km/h' },
      { id: 'b', text: '33.3 km/h' },
      { id: 'c', text: '35.8 km/h' },
      { id: 'd', text: '40.2 km/h' },
    ],
    correctChoiceId: 'b',
    points: 1,
    difficulty: 'Medium',
  },
  {
    id: 'q-num-02',
    categoryId: 'num',
    prompt: 'A fuel tank on board is currently 35% full with 420 barrels of heavy fuel oil. What is the total fuel capacity of the tank when completely full?',
    choices: [
      { id: 'a', text: '1,050 barrels' },
      { id: 'b', text: '1,120 barrels' },
      { id: 'c', text: '1,200 barrels' },
      { id: 'd', text: '1,400 barrels' },
    ],
    correctChoiceId: 'c',
    points: 1,
    difficulty: 'Easy',
  },
  {
    id: 'q-num-03',
    categoryId: 'num',
    prompt: 'Solve for x in the linear proportion equation: (3x - 4) / 5 = (2x + 6) / 4.',
    choices: [
      { id: 'a', text: 'x = 23' },
      { id: 'b', text: 'x = 18' },
      { id: 'c', text: 'x = 21' },
      { id: 'd', text: 'x = 14' },
    ],
    correctChoiceId: 'a',
    points: 1,
    difficulty: 'Medium',
  },
  {
    id: 'q-num-04',
    categoryId: 'num',
    prompt: 'If the ratio of deck cadets to engine cadets in a training division is 5:3 and there are 120 cadets in total, how many deck cadets are enrolled?',
    choices: [
      { id: 'a', text: '75' },
      { id: 'b', text: '60' },
      { id: 'c', text: '80' },
      { id: 'd', text: '45' },
    ],
    correctChoiceId: 'a',
    points: 1,
    difficulty: 'Easy',
  },

  // --- Category: Intellectual & Abstract (intel) ---
  {
    id: 'q-intel-01',
    categoryId: 'intel',
    prompt: 'Identify the next number in the following sequence: 3, 7, 16, 35, 74, ?',
    choices: [
      { id: 'a', text: '148' },
      { id: 'b', text: '153' },
      { id: 'c', text: '149' },
      { id: 'd', text: '155' },
    ],
    correctChoiceId: 'b', // rule: * 2 + 1, * 2 + 2, * 2 + 3, * 2 + 4 -> 74 * 2 + 5 = 153
    points: 1,
    difficulty: 'Hard',
  },
  {
    id: 'q-intel-02',
    categoryId: 'intel',
    prompt: 'If ALL vessels entering the strait require a licensed pilot, and SHIP DELTA is currently traversing the strait without a pilot, which conclusion is logically sound?',
    choices: [
      { id: 'a', text: 'Ship Delta has a special dispensation or is in direct violation of strait regulations.' },
      { id: 'b', text: 'All pilots are currently on board Ship Delta.' },
      { id: 'c', text: 'The strait is closed to navigation.' },
      { id: 'd', text: 'Ship Delta is not a vessel.' },
    ],
    correctChoiceId: 'a',
    points: 1,
    difficulty: 'Medium',
  },
  {
    id: 'q-intel-03',
    categoryId: 'intel',
    prompt: 'Which word does NOT belong with the others in the group?',
    choices: [
      { id: 'a', text: 'Sextant' },
      { id: 'b', text: 'Chronometer' },
      { id: 'c', text: 'Altimeter' },
      { id: 'd', text: 'Azimuth' },
    ],
    correctChoiceId: 'd', // Azimuth is an angular measurement, others are navigational physical instruments
    points: 1,
    difficulty: 'Medium',
  },

  // --- Category: Verbal Aptitude (verb) ---
  {
    id: 'q-verb-01',
    categoryId: 'verb',
    prompt: 'Choose the word most nearly OPPOSITE in meaning to the capitalized word: "The master commended the crew for their METICULOUS attention to mooring lines."',
    choices: [
      { id: 'a', text: 'Scrupulous' },
      { id: 'b', text: 'Perfunctory' },
      { id: 'c', text: 'Punctilious' },
      { id: 'd', text: 'Diligent' },
    ],
    correctChoiceId: 'b',
    points: 1,
    difficulty: 'Hard',
  },
  {
    id: 'q-verb-02',
    categoryId: 'verb',
    prompt: 'Complete the analogy: RUDDER : STEERING :: ANCHOR : ?',
    choices: [
      { id: 'a', text: 'PROPULSION' },
      { id: 'b', text: 'MOORING' },
      { id: 'c', text: 'HOLDING' },
      { id: 'd', text: 'BALLAST' },
    ],
    correctChoiceId: 'c',
    points: 1,
    difficulty: 'Easy',
  },
  {
    id: 'q-verb-03',
    categoryId: 'verb',
    prompt: 'Select the correctly punctuated and grammatically sound sentence according to standard administrative protocol:',
    choices: [
      { id: 'a', text: 'Neither the chief mate nor the watchstanders was informed of the schedule change.' },
      { id: 'b', text: 'Neither the chief mate nor the watchstanders were informed of the schedule change.' },
      { id: 'c', text: 'Neither the chief mate or the watchstanders was informed of the schedule change.' },
      { id: 'd', text: 'Neither the chief mate or the watchstanders were informed of the schedule change.' },
    ],
    correctChoiceId: 'b',
    points: 1,
    difficulty: 'Medium',
  },

  // --- Category: Spatial & Mechanical (spatial) ---
  {
    id: 'q-spatial-01',
    categoryId: 'spatial',
    prompt: 'A right-handed screw thread is rotated clockwise when viewed directly from the head. In which direction does the screw advance along its axis?',
    choices: [
      { id: 'a', text: 'Away from the observer (Inward)' },
      { id: 'b', text: 'Toward the observer (Outward)' },
      { id: 'c', text: 'Counter-clockwise oscillation' },
      { id: 'd', text: 'Stationary axial translation' },
    ],
    correctChoiceId: 'a',
    points: 1,
    difficulty: 'Easy',
  },
  {
    id: 'q-spatial-02',
    categoryId: 'spatial',
    prompt: 'If Gear A with 40 teeth drives Gear B with 20 teeth, and Gear A rotates at 120 RPM clockwise, what is the rotational speed and direction of Gear B?',
    choices: [
      { id: 'a', text: '60 RPM, clockwise' },
      { id: 'b', text: '240 RPM, counter-clockwise' },
      { id: 'c', text: '240 RPM, clockwise' },
      { id: 'd', text: '120 RPM, counter-clockwise' },
    ],
    correctChoiceId: 'b',
    points: 1,
    difficulty: 'Medium',
  },
];

// Published Revision Snapshot
export const INITIAL_PUBLISHED_REVISION = {
  revisionNumber: 4,
  examType: 'demo_10',
  status: 'published',
  publishedBy: 'Maria Elena Santos, RPM (Guidance Office)',
  publishedAt: '2026-11-10T08:30:00Z',
  timeLimitMinutes: 90,
  overallPassingScore: 50.0,
  totalItems: 10,
  categorySummary: [
    { id: 'num', name: 'Numerical Reasoning', quota: 3, minPassScore: 50.0 },
    { id: 'intel', name: 'Intellectual & Abstract', quota: 3, minPassScore: 50.0 },
    { id: 'verb', name: 'Verbal Aptitude', quota: 2, minPassScore: 50.0 },
    { id: 'spatial', name: 'Spatial & Mechanical', quota: 2, minPassScore: 45.0 },
  ],
};

// Mock Applicant Session Data
export const INITIAL_APPLICANT = {
  applicationId: 'app-2026-00891',
  applicationNumber: 'APP-2026-00891',
  fullName: 'Juan Santos Dela Cruz',
  email: 'j.delacruz@applicant.scmbt.edu.ph',
  targetProgram: 'BS Marine Transportation (BSMT)',
  shsStrand: 'STEM (Pre-Baccalaureate Maritime)',
  currentAttemptNumber: 1, // 1 to 3
  maxAttempts: 3,
  applicationStatus: 'exam_pending', // 'exam_pending', 'exam_passed', 'aptitude_referred', 'course_selection'
};

// Derived Server-Side Answer Keys map (Simulation of exam_answer_keys table)
// NOTE (PROMPT-03A Security): Client-side EXAM_ANSWER_KEYS export removed.
// Authoritative entrance exam answer keys live exclusively in PostgreSQL `exam_answer_keys`
// and are graded server-side via `navis_score_exam_attempt(...)` (Migration 0016).

// Initial Written Aptitude Test Referral Slip Record
export const INITIAL_REFERRAL = {
  referralCode: 'REF-2026-00412',
  applicationId: 'app-2026-00891',
  applicationNumber: 'APP-2026-00891',
  applicantName: 'Juan Santos Dela Cruz',
  contactNumber: '+63 917 849 2011',
  email: 'j.delacruz@applicant.scmbt.edu.ph',
  targetProgram: 'BS Marine Transportation (BSMT)',
  shsStrand: 'STEM (Pre-Baccalaureate Maritime Strand)',
  issueDate: '2026-11-17',
  validUntil: '2026-12-05',
  referralReason: 'Exhausted maximum allowed online entrance examination attempts (3 of 3 attempts below 50.0% benchmark). Referred for proctored psychological assessment.',
  onlineAttemptsHistory: [
    { attempt: 1, date: '2026-11-15 10:14', score: '40.0%', status: 'Not Qualified' },
    { attempt: 2, date: '2026-11-16 14:30', score: '44.0%', status: 'Not Qualified' },
    { attempt: 3, date: '2026-11-17 09:15', score: '46.0%', status: 'Not Qualified' },
  ],
  testingVenue: 'Guidance Testing Hall Room 204, 2nd Floor, SCMBT Main Academic Complex',
  officeHours: 'Monday to Friday, 8:00 AM – 5:00 PM',
  status: 'pending_visit', // 'pending_visit' | 'scheduled' | 'tested' | 'encoded' | 'released'
  scheduledTestDate: '2026-11-21',
  scheduledSession: 'Morning Session (09:00 AM – 11:30 AM)',
  issuingOfficer: {
    name: 'Maria Elena Santos, RPM',
    title: 'Admissions Psychometrician',
    license: 'PRC-RPM-0048192',
  },
  directorateHead: {
    name: 'Dr. Rolando G. Alcantara, RGC, CSOP',
    title: 'Director, Center for Guidance & Student Development',
    license: 'PRC-RGC-001294',
  },
  instructions: [
    'Report in person to the SCMBT Guidance Office (Room 204, Main Complex) within 5 working days to confirm your testing seat.',
    'Present this printed or digital Referral Slip along with two (2) valid government or Senior High School photo IDs.',
    'Bring two (2) sharpened No. 2 lead pencils and a clean eraser for optical mark answer sheet completion.',
    'Arrive at least thirty (30) minutes before your scheduled session slot. Late examinees will not be admitted once testing has commenced.',
    'Cellular phones, smartwatches, programmable calculators, and unauthorized materials are strictly prohibited inside the Testing Hall.',
  ],
};

// Initial Referral Slip Data (Gate 3)
export const INITIAL_REFERRAL_SLIP = {
  referralCode: 'REF-2026-00412',
  formControlNumber: 'SCMBT-GUID-FORM-042 (REV.03)',
  applicationNumber: 'APP-2026-00891',
  applicantName: 'Juan Santos Dela Cruz',
  contactNumber: '+63 917 842 1902',
  email: 'j.delacruz@applicant.scmbt.edu.ph',
  targetProgram: 'Bachelor of Science in Marine Transportation (BSMT)',
  shsStrand: 'STEM - Pre-Baccalaureate Maritime',
  dateIssued: '2026-11-17T09:30:00Z',
  issuedByOfficer: 'Maria Elena Santos, RPM',
  officerRole: 'Guidance Testing Officer',
  officerLicense: 'PRC License No. 0048192',
  referralReason: 'Exhaustion of authorized online examination attempts (3 of 3 attempts completed). Candidate requires comprehensive proctored written aptitude & psychological evaluation for maritime admissions endorsement.',
  attemptsHistory: [
    { attempt: 1, date: '2026-11-12', scorePct: 40.0, rawScore: '4/10', status: 'Failed' },
    { attempt: 2, date: '2026-11-14', scorePct: 45.0, rawScore: '4.5/10', status: 'Failed' },
    { attempt: 3, date: '2026-11-17', scorePct: 40.0, rawScore: '4/10', status: 'Failed (Final Retake)' },
  ],
  testingCenter: {
    room: 'Guidance Testing Center (Room 204, 2nd Floor, Main Administration Building)',
    officeHours: 'Monday to Friday, 8:00 AM – 5:00 PM',
    contactDesk: 'guidance@scmbt.edu.ph / (02) 8876-1200 loc. 204',
  },
  instructions: [
    'Report in person to the SCMBT Guidance Office within five (5) working days from the date of this referral.',
    'Present this printed Referral Slip (with legible barcode/QR) and a valid Philippine Government or School ID.',
    'Bring two (2) pieces 2x2 formal ID picture with white background and name tag.',
    'Bring two (2) lead pencils (No. 2) and black ballpoint pens for the paper answer sheet.',
    'The paper-and-pencil written aptitude test will be proctored by a licensed Registered Psychometrician (RPM) under RA 10029.',
  ],
  referralStatus: 'pending_visit', // 'pending_visit', 'scheduled', 'tested', 'encoded', 'released'
};

// Initial Mock Aptitude Referrals (Gate 4)
export const INITIAL_APTITUDE_REFERRALS = [
  {
    id: 'ref-001',
    applicationId: 'app-2026-00891',
    applicationNumber: 'APP-2026-00891',
    referralCode: 'REF-2026-00412',
    applicantName: 'Juan Santos Dela Cruz',
    targetProgram: 'BS Marine Transportation (BSMT)',
    shsStrand: 'STEM - Pre-Baccalaureate Maritime',
    referralDate: '2026-11-17T09:30:00Z',
    referralStatus: 'pending_visit', // 'pending_visit' | 'scheduled' | 'tested' | 'encoded' | 'released'
    scheduledTestDate: null,
    scheduledSession: null,
    testingRoom: 'Guidance Testing Hall Room 204',
    evaluationMode: 'structured', // 'structured' | 'narrative'
    rawScore: null,
    totalItems: 100,
    percentileRank: null,
    stanine: null,
    iqEquivalent: '',
    qualitativeInterpretation: '',
    narrativeEvaluationHtml: '',
    admissionRecommendation: '', // 'recommended' | 'conditional' | 'not_recommended'
    conditionalEndorsementBy: '',
    conditionalRemarks: '',
    isReleasedToFaculty: false,
    encodedByRpmName: null,
    rpmLicenseSnapshot: null,
    encodedAt: null,
  },
  {
    id: 'ref-002',
    applicationId: 'app-2026-00845',
    applicationNumber: 'APP-2026-00845',
    referralCode: 'REF-2026-00389',
    applicantName: 'Maria Clara Bautista',
    targetProgram: 'BS Marine Engineering (BSMarE)',
    shsStrand: 'STEM (Technical Vocational Track)',
    referralDate: '2026-11-15T14:10:00Z',
    referralStatus: 'scheduled',
    scheduledTestDate: '2026-11-20',
    scheduledSession: 'Morning Session (09:00 AM - 11:30 AM)',
    testingRoom: 'Guidance Testing Hall Room 204',
    evaluationMode: 'structured',
    rawScore: null,
    totalItems: 100,
    percentileRank: null,
    stanine: null,
    iqEquivalent: '',
    qualitativeInterpretation: '',
    narrativeEvaluationHtml: '',
    admissionRecommendation: '',
    conditionalEndorsementBy: '',
    conditionalRemarks: '',
    isReleasedToFaculty: false,
    encodedByRpmName: null,
    rpmLicenseSnapshot: null,
    encodedAt: null,
  },
  {
    id: 'ref-003',
    applicationId: 'app-2026-00790',
    applicationNumber: 'APP-2026-00790',
    referralCode: 'REF-2026-00310',
    applicantName: 'Alexander Miguel Tan',
    targetProgram: 'BS Customs Administration (BSCA)',
    shsStrand: 'ABM (Accountancy & Business)',
    referralDate: '2026-11-10T10:00:00Z',
    referralStatus: 'released',
    scheduledTestDate: '2026-11-13',
    scheduledSession: 'Morning Session (09:00 AM - 11:30 AM)',
    testingRoom: 'Guidance Testing Hall Room 204',
    evaluationMode: 'mode_a',
    rawScore: 80,
    totalItems: 100,
    percentileRank: 75.0,
    stanine: 6,
    iqEquivalent: '110 (High Average)',
    qualitativeInterpretation: 'Average (Stanine 4–6 / PR 23–76)',
    narrativeEvaluationHtml: `Candidate demonstrated solid cognitive focus and steady analytical problem-solving across all sections of the paper assessment battery. Spatial reasoning and quantitative comprehension meet institutional benchmarks for degree progression.`,
    admissionRecommendation: 'recommended',
    conditionalEndorsementBy: '',
    conditionalRemarks: '',
    isReleasedToFaculty: true,
    encodedByRpmName: 'Maria Elena Santos, RPM',
    rpmLicenseSnapshot: 'PRC-RPM-0048192',
    encodedAt: '2026-11-14T11:20:00Z',
  },
  {
    id: 'ref-004',
    applicationId: 'app-2026-00712',
    applicationNumber: 'APP-2026-00712',
    referralCode: 'REF-2026-00278',
    applicantName: 'Camille Rose Dizon',
    targetProgram: 'BS Marine Transportation (BSMT)',
    shsStrand: 'GAS (General Academic Strand)',
    referralDate: '2026-11-08T11:45:00Z',
    referralStatus: 'encoded',
    scheduledTestDate: '2026-11-11',
    scheduledSession: 'Afternoon Session (01:30 PM - 04:00 PM)',
    testingRoom: 'Guidance Testing Hall Room 204',
    evaluationMode: 'mode_b',
    rawScore: null,
    totalItems: 100,
    percentileRank: null,
    stanine: null,
    iqEquivalent: '',
    qualitativeInterpretation: '',
    narrativeEvaluationHtml: `PSYCHOMETRIC CLINICAL IMPRESSION & EVALUATION (LETTER-TYPE REPORT)\n\nCandidate: Camille Rose Dizon • Application: APP-2026-00712\n\nThe candidate underwent the SCMBT Comprehensive Battery of Written Psychological & Aptitude Instruments under standard proctored conditions on November 11, 2026.\n\n1. Behavioral Observations & Task Orientation:\nCandidate presented with adequate motivation and focused task orientation. Responses across abstract matrices and textual comprehension demonstrated deliberate reasoning, though paced deliberately in quantitative segments.\n\n2. Cognitive & Vocational Aptitude Evaluation:\nQualitative assessment indicates solid perceptual organization, strong verbal comprehension, and sound ethical judgment. While computational speed scored within the moderate band, spatial reasoning and navigational chart comprehension reflect clear aptitude for maritime bridge watchkeeping.\n\n3. Admissions Recommendation:\nRecommended for admission under Conditional Academic Support for introductory maritime navigational mathematics during the first academic term.`,
    admissionRecommendation: 'conditional',
    conditionalEndorsementBy: 'Capt. E. Morales (Dean, Maritime Education)',
    conditionalRemarks: 'Approved for BSMT freshman enrollment under academic monitoring for nautical calculation modules.',
    isReleasedToFaculty: false,
    encodedByRpmName: 'Maria Elena Santos, RPM',
    rpmLicenseSnapshot: 'PRC-RPM-0048192',
    encodedAt: '2026-11-12T16:40:00Z',
  },
];

// Executive VP Staff Identity
export const EVP_STAFF_USER = {
  id: 'usr-evp-001',
  employeeId: 'EVP-2019-0012',
  name: 'Dr. Carmela R. Villanueva',
  email: 'c.villanueva@scmbt.edu.ph',
  roleId: 'executive_vp',
  title: 'Executive Vice President for Academic & Institutional Affairs',
  department: 'Office of the Executive Vice President',
};

// Initial Mock Legacy Exam Migrations Batches
export const INITIAL_LEGACY_MIGRATIONS = [
  {
    id: 'mig-batch-001',
    batchReference: 'MIG-BATCH-2026-001',
    sourceDescription: 'AY 2024–2025 Transferees & Returnees Paper Archive (College of Maritime)',
    createdByStaffId: 'usr-rpm-001',
    createdByName: 'Maria Elena Santos, RPM',
    createdAt: '2026-11-05T09:30:00Z',
    status: 'evp_approved',
    submissionNotes: 'Transcribed from verified physical logbooks in Records Room 102. Transferee admission clearances attached.',
    totalRecordsCount: 3,
    approvedByEvpId: 'usr-evp-001',
    approvedByEvpName: 'Dr. Carmela R. Villanueva',
    evpDecisionAt: '2026-11-06T14:15:00Z',
    evpRemarks: 'Verified against stamped Form 137 archives and Registrar cross-referencing. Transferee credit equivalence authorized.',
    evpDigitalSignatureHash: 'SHA256:7f9a2b8e4c1d6e8a0f3c5b7d9e1a3f5c7b9d1e3a5f7c9b1d3e5a7f9c1b3d5e7a',
    records: [
      {
        id: 'rec-mig-001',
        studentNumber: 'SCMBT-2024-00142',
        fullName: 'Del Rosario, Brandon Kyle',
        programCode: 'BS Marine Transportation (BSMT)',
        academicYear: 'AY 2024–2025',
        testType: 'Written Aptitude Battery (Physical Paper)',
        testDate: '2024-06-18',
        scorePct: 82.0,
        stanine: 7,
        recommendation: 'recommended',
        originalRpmName: 'A. Guinto, RPM',
        remarks: 'Transferee from PMMA. General aptitude validated.',
      },
      {
        id: 'rec-mig-002',
        studentNumber: 'SCMBT-2024-00188',
        fullName: 'Navarro, Patricia Nicole',
        programCode: 'BS Marine Engineering (BSMarE)',
        academicYear: 'AY 2024–2025',
        testType: 'SCMBT Freshman Entrance Exam (Legacy 80-Item Form)',
        testDate: '2024-07-02',
        scorePct: 76.5,
        stanine: 6,
        recommendation: 'recommended',
        originalRpmName: 'A. Guinto, RPM',
        remarks: 'Cross-enrollee returnee. Math diagnostic prerequisite met.',
      },
      {
        id: 'rec-mig-003',
        studentNumber: 'SCMBT-2024-00205',
        fullName: 'Magbanua, Joshua Caleb',
        programCode: 'BS Marine Transportation (BSMT)',
        academicYear: 'AY 2024–2025',
        testType: 'Written Aptitude Battery (Physical Paper)',
        testDate: '2024-07-14',
        scorePct: 69.0,
        stanine: 5,
        recommendation: 'conditional',
        originalRpmName: 'L. Santos, RPM',
        remarks: 'Conditional endorsement by Dean for bridge simulator lab.',
      },
    ],
  },
  {
    id: 'mig-batch-002',
    batchReference: 'MIG-BATCH-2026-002',
    sourceDescription: 'AY 2023–2024 College of Business & Maritime Logistics Paper Records',
    createdByStaffId: 'usr-rpm-001',
    createdByName: 'Maria Elena Santos, RPM',
    createdAt: '2026-11-15T10:00:00Z',
    status: 'pending_evp',
    submissionNotes: 'Historical entrance test scores encoded from signed Dean evaluation forms. Ready for Executive VP sign-off.',
    totalRecordsCount: 2,
    approvedByEvpId: null,
    approvedByEvpName: null,
    evpDecisionAt: null,
    evpRemarks: null,
    evpDigitalSignatureHash: null,
    records: [
      {
        id: 'rec-mig-004',
        studentNumber: 'SCMBT-2023-00912',
        fullName: 'Alcantara, Dominic Jose',
        programCode: 'BS Customs Administration (BSCA)',
        academicYear: 'AY 2023–2024',
        testType: 'Entrance Exam & IQ Diagnostic (Legacy Form)',
        testDate: '2023-08-04',
        scorePct: 88.0,
        stanine: 8,
        recommendation: 'recommended',
        originalRpmName: 'R. Ramos, RPM',
        remarks: 'Transferee with 32 units credited from DLSU-D.',
      },
      {
        id: 'rec-mig-005',
        studentNumber: 'SCMBT-2023-00955',
        fullName: 'Villafuerte, Sophia Andrea',
        programCode: 'BS Customs Administration (BSCA)',
        academicYear: 'AY 2023–2024',
        testType: 'Written Aptitude Battery (Physical Paper)',
        testDate: '2023-08-11',
        scorePct: 74.0,
        stanine: 6,
        recommendation: 'recommended',
        originalRpmName: 'R. Ramos, RPM',
        remarks: 'Returnee student reactivation. Clear disciplinary record.',
      },
    ],
  },
  {
    id: 'mig-batch-003',
    batchReference: 'MIG-BATCH-2026-003',
    sourceDescription: 'Late Filing Returnees AY 2022–2023 Batch Records',
    createdByStaffId: 'usr-rpm-001',
    createdByName: 'Maria Elena Santos, RPM',
    createdAt: '2026-11-17T14:30:00Z',
    status: 'draft',
    submissionNotes: 'Preliminary draft intake from old Registrar file cabinets. Awaiting Dean sign-off before submission to EVP.',
    totalRecordsCount: 1,
    approvedByEvpId: null,
    approvedByEvpName: null,
    evpDecisionAt: null,
    evpRemarks: null,
    evpDigitalSignatureHash: null,
    records: [
      {
        id: 'rec-mig-006',
        studentNumber: 'SCMBT-2022-00411',
        fullName: 'Tiu, Gabriel Lorenzo',
        programCode: 'BS Marine Transportation (BSMT)',
        academicYear: 'AY 2022–2023',
        testType: 'Physical Paper Aptitude Exam (Old 100-Item)',
        testDate: '2022-09-02',
        scorePct: 79.5,
        stanine: 6,
        recommendation: 'recommended',
        originalRpmName: 'L. Santos, RPM',
        remarks: 'Returning from leave of absence. Deck watchkeeping candidate.',
      },
    ],
  },
];

// Exam Versions Matrix for Version Control and Historical Retroactive Migration
export const EXAM_VERSIONS = [
  {
    id: 'v3.0',
    versionCode: 'v3.0',
    name: 'Version 3.0 (Current AY 2026 100-Item Standard Battery)',
    academicYear: 'AY 2026–2027',
    totalItems: 100,
    passingScorePct: 50,
    isCurrent: true,
    categories: [
      { id: 'math', name: 'Mathematics & Numerical', maxPoints: 25 },
      { id: 'verb', name: 'English & Verbal Aptitude', maxPoints: 25 },
      { id: 'spatial', name: 'Science & Mechanical', maxPoints: 25 },
      { id: 'intel', name: 'Intellectual & Abstract', maxPoints: 25 },
    ],
  },
  {
    id: 'v2.0',
    versionCode: 'v2.0',
    name: 'Version 2.0 (AY 2024–2025 Legacy 80-Item Form)',
    academicYear: 'AY 2024–2025',
    totalItems: 80,
    passingScorePct: 50,
    isCurrent: false,
    categories: [
      { id: 'math_v2', name: 'General Mathematics', maxPoints: 20 },
      { id: 'eng_v2', name: 'English Proficiency', maxPoints: 20 },
      { id: 'spatial_v2', name: 'Spatial & Mechanical Reasoning', maxPoints: 20 },
      { id: 'abstract_v2', name: 'Abstract Logic', maxPoints: 20 },
    ],
  },
  {
    id: 'v1.0',
    versionCode: 'v1.0',
    name: 'Version 1.0 (AY 2022–2023 Classic 60-Item Paper Battery)',
    academicYear: 'AY 2022–2023',
    totalItems: 60,
    passingScorePct: 50,
    isCurrent: false,
    categories: [
      { id: 'math_v1', name: 'Mathematics & Arithmetic', maxPoints: 20 },
      { id: 'read_v1', name: 'English Reading & Grammar', maxPoints: 20 },
      { id: 'cog_v1', name: 'General Cognitive Ability', maxPoints: 20 },
    ],
  },
];

// Single Table Student Migration Dataset (Freshman / Transferee / Returnee Accounts)
// Supports independent tracking of Entrance Exam vs Aptitude Test
export const INITIAL_MIGRATION_STUDENTS = [
  {
    id: 'stud-mig-001',
    studentId: '2024-00102',
    lastName: 'Dela Cruz',
    firstName: 'Juan',
    middleName: 'Santos',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    // 1. Entrance Exam Record (Academic Battery with Category Breakdown)
    entranceExam: {
      score: 81.9,
      totalRaw: 65.5,
      maxPoints: 80,
      examVersionId: 'v2.0',
      examVersionName: 'Version 2.0 (80-Item)',
      categoryScores: [
        { categoryId: 'math_v2', name: 'General Mathematics', score: 17, maxPoints: 20 },
        { categoryId: 'eng_v2', name: 'English Proficiency', score: 16, maxPoints: 20 },
        { categoryId: 'spatial_v2', name: 'Spatial & Mechanical Reasoning', score: 16, maxPoints: 20 },
        { categoryId: 'abstract_v2', name: 'Abstract Logic', score: 16.5, maxPoints: 20 },
      ],
      testDate: '2024-06-18',
      evaluator: 'Maria Elena Santos, RPM',
      correctionReason: null,
    },
    // 2. Aptitude Test Record (Guidance RPM Psychological Evaluation - RA 10029)
    aptitudeTest: {
      mode: 'mode_a',
      rawScore: 82,
      maxRawScore: 100,
      percentileRank: 82.5,
      stanine: 7,
      iqEquivalent: '115 (Above Average)',
      qualitativeInterpretation: 'Above Average (Stanine 7–8 / PR 77–95)',
      clinicalReport: 'Candidate demonstrates strong spatial orientation and situational readiness for deck watchkeeping duties.',
      recommendation: 'recommended',
      testDate: '2024-07-15',
      evaluator: 'Maria Elena Santos, RPM',
      correctionReason: null,
    },
    status: 'Approved',
    updatedAt: '2026-11-10T09:30:00Z',
  },
  {
    id: 'stud-mig-002',
    studentId: '2024-00188',
    lastName: 'Bautista',
    firstName: 'Maria Clara',
    middleName: 'Ramos',
    program: 'BS Marine Engineering (BSMarE)',
    academicYear: 'AY 2024–2025',
    entranceExam: null, // Pending Entrance Exam
    aptitudeTest: {
      mode: 'mode_a',
      rawScore: 74,
      maxRawScore: 100,
      percentileRank: 68.0,
      stanine: 6,
      iqEquivalent: '106 (Average)',
      qualitativeInterpretation: 'Average (Stanine 4–6 / PR 23–76)',
      clinicalReport: 'Shows balanced mechanical aptitude suitable for marine engine workshop prerequisites.',
      recommendation: 'recommended',
      testDate: '2024-07-20',
      evaluator: 'Maria Elena Santos, RPM',
      correctionReason: null,
    },
    status: 'Pending',
    updatedAt: '2026-11-12T10:00:00Z',
  },
  {
    id: 'stud-mig-003',
    studentId: '2024-00205',
    lastName: 'Magbanua',
    firstName: 'Joshua Caleb',
    middleName: 'Guinto',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    entranceExam: {
      score: 69.0,
      totalRaw: 55.2,
      maxPoints: 80,
      examVersionId: 'v2.0',
      examVersionName: 'Version 2.0 (80-Item)',
      categoryScores: [
        { categoryId: 'math_v2', name: 'General Mathematics', score: 13, maxPoints: 20 },
        { categoryId: 'eng_v2', name: 'English Proficiency', score: 14, maxPoints: 20 },
        { categoryId: 'spatial_v2', name: 'Spatial & Mechanical Reasoning', score: 14.2, maxPoints: 20 },
        { categoryId: 'abstract_v2', name: 'Abstract Logic', score: 14, maxPoints: 20 },
      ],
      testDate: '2024-07-14',
      evaluator: 'A. Guinto, RPM',
      correctionReason: null,
    },
    aptitudeTest: null, // Pending Guidance Aptitude Test
    status: 'Pending',
    updatedAt: '2026-11-13T11:20:00Z',
  },
  {
    id: 'stud-mig-004',
    studentId: '2023-00790',
    lastName: 'Tan',
    firstName: 'Alexander Miguel',
    middleName: 'Lim',
    program: 'BS Customs Administration (BSCA)',
    academicYear: 'AY 2023–2024',
    entranceExam: {
      score: 87.5,
      totalRaw: 52.5,
      maxPoints: 60,
      examVersionId: 'v1.0',
      examVersionName: 'Version 1.0 (60-Item)',
      categoryScores: [
        { categoryId: 'math_v1', name: 'Mathematics & Arithmetic', score: 18, maxPoints: 20 },
        { categoryId: 'read_v1', name: 'English Reading & Grammar', score: 17, maxPoints: 20 },
        { categoryId: 'cog_v1', name: 'General Cognitive Ability', score: 17.5, maxPoints: 20 },
      ],
      testDate: '2023-08-04',
      evaluator: 'R. Ramos, RPM',
      correctionReason: null,
    },
    aptitudeTest: {
      mode: 'mode_a',
      rawScore: 88,
      maxRawScore: 100,
      percentileRank: 91.0,
      stanine: 8,
      iqEquivalent: '122 (Superior)',
      qualitativeInterpretation: 'Superior (Stanine 8–9 / PR 89–100)',
      clinicalReport: 'Exemplary cognitive processing speed and administrative comprehension.',
      recommendation: 'recommended',
      testDate: '2023-08-11',
      evaluator: 'R. Ramos, RPM',
      correctionReason: null,
    },
    status: 'Approved',
    updatedAt: '2026-11-12T14:15:00Z',
  },
  {
    id: 'stud-mig-005',
    studentId: '2024-00244',
    lastName: 'Navarro',
    firstName: 'Patricia Nicole',
    middleName: 'Cruz',
    program: 'BS Marine Engineering (BSMarE)',
    academicYear: 'AY 2024–2025',
    entranceExam: null, // Pending Entrance Exam
    aptitudeTest: null, // Pending Guidance Aptitude Test
    status: 'Pending',
    updatedAt: null,
  },
  {
    id: 'stud-mig-006',
    studentId: '2024-00312',
    lastName: 'Dizon',
    firstName: 'Camille Rose',
    middleName: 'Mendoza',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    entranceExam: {
      score: 73.8,
      totalRaw: 59,
      maxPoints: 80,
      examVersionId: 'v2.0',
      examVersionName: 'Version 2.0 (80-Item)',
      categoryScores: [
        { categoryId: 'math_v2', name: 'General Mathematics', score: 14.5, maxPoints: 20 },
        { categoryId: 'eng_v2', name: 'English Proficiency', score: 15, maxPoints: 20 },
        { categoryId: 'spatial_v2', name: 'Spatial & Mechanical Reasoning', score: 15, maxPoints: 20 },
        { categoryId: 'abstract_v2', name: 'Abstract Logic', score: 14.5, maxPoints: 20 },
      ],
      testDate: '2024-07-02',
      evaluator: 'Maria Elena Santos, RPM',
      correctionReason: null,
    },
    aptitudeTest: {
      mode: 'mode_b', // Mode B: Clinical Narrative Psychological Report
      rawScore: null,
      maxRawScore: null,
      percentileRank: null,
      stanine: null,
      iqEquivalent: null,
      qualitativeInterpretation: 'Clinical Evaluation Enclosed',
      clinicalReport: 'The candidate exhibits moderate stress response during high-pressure timed simulations. Endorsed with mandatory faculty mentoring and periodic counseling during semester 1.',
      recommendation: 'conditional',
      testDate: '2024-07-11',
      evaluator: 'Maria Elena Santos, RPM',
      correctionReason: null,
    },
    status: 'Approved',
    updatedAt: '2026-11-14T11:00:00Z',
  },
  {
    id: 'stud-mig-007',
    studentId: '2024-00389',
    lastName: 'Mercado',
    firstName: 'Angelo James',
    middleName: 'Soriano',
    program: 'BS Customs Administration (BSCA)',
    academicYear: 'AY 2024–2025',
    entranceExam: {
      score: 77.5,
      totalRaw: 77.5,
      maxPoints: 100,
      examVersionId: 'v3.0',
      examVersionName: 'Version 3.0 (100-Item)',
      categoryScores: [
        { categoryId: 'math', name: 'Mathematics & Numerical', score: 19, maxPoints: 25 },
        { categoryId: 'verb', name: 'English & Verbal Aptitude', score: 20, maxPoints: 25 },
        { categoryId: 'spatial', name: 'Science & Mechanical', score: 18.5, maxPoints: 25 },
        { categoryId: 'intel', name: 'Intellectual & Abstract', score: 20, maxPoints: 25 },
      ],
      testDate: '2024-07-18',
      evaluator: 'L. Santos, RPM',
      correctionReason: null,
    },
    aptitudeTest: null, // Pending Guidance Aptitude Test
    status: 'Pending',
    updatedAt: '2026-11-15T09:15:00Z',
  },
  {
    id: 'stud-mig-008',
    studentId: '2023-00912',
    lastName: 'Alcantara',
    firstName: 'Dominic Jose',
    middleName: 'Villanueva',
    program: 'BS Customs Administration (BSCA)',
    academicYear: 'AY 2023–2024',
    entranceExam: {
      score: 90.8,
      totalRaw: 54.5,
      maxPoints: 60,
      examVersionId: 'v1.0',
      examVersionName: 'Version 1.0 (60-Item)',
      categoryScores: [
        { categoryId: 'math_v1', name: 'Mathematics & Arithmetic', score: 18, maxPoints: 20 },
        { categoryId: 'read_v1', name: 'English Reading & Grammar', score: 19, maxPoints: 20 },
        { categoryId: 'cog_v1', name: 'General Cognitive Ability', score: 17.5, maxPoints: 20 },
      ],
      testDate: '2023-08-11',
      evaluator: 'L. Santos, RPM',
      correctionReason: 'Recalculated from raw sheet: Reading & Grammar score corrected from 15 to 19.',
    },
    aptitudeTest: {
      mode: 'mode_a',
      rawScore: 89,
      maxRawScore: 100,
      percentileRank: 89.5,
      stanine: 8,
      iqEquivalent: '119 (Above Average)',
      qualitativeInterpretation: 'Above Average (Stanine 7–8 / PR 77–95)',
      clinicalReport: 'Validated analytical acumen and high compliance with standard institutional protocol.',
      recommendation: 'recommended',
      testDate: '2023-08-18',
      evaluator: 'L. Santos, RPM',
      correctionReason: null,
    },
    status: 'Approved',
    updatedAt: '2026-11-16T15:20:00Z',
  },
  {
    id: 'stud-mig-009',
    studentId: '2024-00455',
    lastName: 'Reyes',
    firstName: 'Bea Camille',
    middleName: 'Aquino',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    entranceExam: null, // Pending Entrance Exam
    aptitudeTest: {
      mode: 'mode_a',
      rawScore: 68,
      maxRawScore: 100,
      percentileRank: 54.0,
      stanine: 5,
      iqEquivalent: '101 (Average)',
      qualitativeInterpretation: 'Average (Stanine 4–6 / PR 23–76)',
      clinicalReport: 'Satisfactory baseline cognitive evaluation. Recommended for bridge watchkeeping simulator drill.',
      recommendation: 'recommended',
      testDate: '2024-07-22',
      evaluator: 'Maria Elena Santos, RPM',
      correctionReason: null,
    },
    status: 'Rejected',
    updatedAt: '2026-11-16T16:00:00Z',
  },
  {
    id: 'stud-mig-010',
    studentId: '2024-00299',
    lastName: 'Villanueva',
    firstName: 'Paolo Marco',
    middleName: 'Fernandez',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    entranceExam: {
      score: 81.3,
      totalRaw: 65,
      maxPoints: 80,
      examVersionId: 'v2.0',
      examVersionName: 'Version 2.0 (80-Item)',
      categoryScores: [
        { categoryId: 'math_v2', name: 'General Mathematics', score: 16.5, maxPoints: 20 },
        { categoryId: 'eng_v2', name: 'English Proficiency', score: 16, maxPoints: 20 },
        { categoryId: 'spatial_v2', name: 'Spatial & Mechanical Reasoning', score: 16, maxPoints: 20 },
        { categoryId: 'abstract_v2', name: 'Abstract Logic', score: 16.5, maxPoints: 20 },
      ],
      testDate: '2024-06-25',
      evaluator: 'A. Guinto, RPM',
      correctionReason: null,
    },
    aptitudeTest: null, // Pending Guidance Aptitude Test
    status: 'Pending',
    updatedAt: '2026-11-17T09:45:00Z',
  },
];

// ============================================================================
// GATES 7–15 SHARED FOUNDATION DATA MODELS
// Compliant with ASD-STE100 Approved Glossary & SCMBT Design Standards
// ============================================================================

/**
 * 1. SUBJECTS (Gate 7: Subject & Curriculum Master)
 */
export const subjects = [
  {
    id: 'subj-nav-101',
    code: 'NAV 101',
    title: 'Terrestrial Navigation 1',
    program: 'BS Marine Transportation (BSMT)',
    lectureUnits: 3,
    labUnits: 1,
    totalUnits: 4.0,
    prerequisites: [],
    corequisites: [],
    yearLevel: 1,
    semester: '1st Semester',
    description: 'Fundamentals of chart work, position fixing, terrestrial coordinates, and compass error computation.',
  },
  {
    id: 'subj-nav-102',
    code: 'NAV 102',
    title: 'Terrestrial Navigation 2',
    program: 'BS Marine Transportation (BSMT)',
    lectureUnits: 3,
    labUnits: 2,
    totalUnits: 5.0,
    prerequisites: ['NAV 101'],
    corequisites: [],
    yearLevel: 1,
    semester: '2nd Semester',
    description: 'Advanced coastal navigation, passage planning, tides, and navigational instruments.',
  },
  {
    id: 'subj-seam-101',
    code: 'SEAM 101',
    title: 'Ships, Ship Routines & Construction',
    program: 'BS Marine Transportation (BSMT)',
    lectureUnits: 3,
    labUnits: 0,
    totalUnits: 3.0,
    prerequisites: [],
    corequisites: [],
    yearLevel: 1,
    semester: '1st Semester',
    description: 'Ship construction, terminology, watchkeeping routines, and marine regulatory framework.',
  },
  {
    id: 'subj-seam-102',
    code: 'SEAM 102',
    title: 'Cargo Handling & Stowage 1',
    program: 'BS Marine Transportation (BSMT)',
    lectureUnits: 3,
    labUnits: 1,
    totalUnits: 4.0,
    prerequisites: ['SEAM 101'],
    corequisites: [],
    yearLevel: 1,
    semester: '2nd Semester',
    description: 'Inspection and preparation of holds, securing of dry cargo, and cargo gear safety.',
  },
  {
    id: 'subj-math-101',
    code: 'MATH 101',
    title: 'College Mathematics & Spherical Trigonometry',
    program: 'BS Marine Transportation (BSMT)',
    lectureUnits: 3,
    labUnits: 0,
    totalUnits: 3.0,
    prerequisites: [],
    corequisites: [],
    yearLevel: 1,
    semester: '1st Semester',
    description: 'Algebraic equations, spherical triangles, and celestial coordinate calculations.',
  },
  {
    id: 'subj-eng-101',
    code: 'ENG 101',
    title: 'Technical Maritime English',
    program: 'BS Marine Transportation (BSMT)',
    lectureUnits: 3,
    labUnits: 0,
    totalUnits: 3.0,
    prerequisites: [],
    corequisites: [],
    yearLevel: 1,
    semester: '1st Semester',
    description: 'IMO Standard Marine Communication Phrases (SMCP) and maritime correspondence.',
  },
  {
    id: 'subj-met-101',
    code: 'MET 101',
    title: 'Marine Meteorology & Oceanography',
    program: 'BS Marine Transportation (BSMT)',
    lectureUnits: 2,
    labUnits: 1,
    totalUnits: 3.0,
    prerequisites: [],
    corequisites: [],
    yearLevel: 1,
    semester: '2nd Semester',
    description: 'Synoptic weather observation, atmospheric pressure, ocean currents, and tropical cyclone avoidance.',
  },
  {
    id: 'subj-safety-101',
    code: 'SAFETY 101',
    title: 'Basic Safety Training (BST) & Survival Craft',
    program: 'BS Marine Transportation (BSMT)',
    lectureUnits: 2,
    labUnits: 1,
    totalUnits: 3.0,
    prerequisites: [],
    corequisites: [],
    yearLevel: 1,
    semester: '2nd Semester',
    description: 'STCW mandatory survival techniques, fire prevention, elementary first aid, and personal safety.',
  },
  {
    id: 'subj-mareng-101',
    code: 'MAR-ENG 101',
    title: 'Marine Power Plants & Auxiliaries',
    program: 'BS Marine Engineering (BSMarE)',
    lectureUnits: 3,
    labUnits: 1,
    totalUnits: 4.0,
    prerequisites: [],
    corequisites: [],
    yearLevel: 1,
    semester: '1st Semester',
    description: 'Principles of marine diesel engines, steam boilers, piping systems, and auxiliary machinery.',
  },
];

/**
 * 2. CURRICULA (Gate 7: Curriculum Master)
 */
export const curricula = [
  {
    id: 'cur-bsmt-2024',
    code: 'BSMT-CHED-2024',
    title: 'Bachelor of Science in Marine Transportation',
    program: 'BSMT',
    cmoReference: 'CMO No. 67, Series of 2017 / STCW 1978 as Amended',
    effectiveAcademicYear: 'AY 2024–2025',
    totalUnits: 172.0,
    status: 'Active',
    yearLevels: [
      {
        year: 1,
        semesters: [
          {
            semester: '1st Semester',
            units: 25.0,
            subjects: ['NAV 101', 'SEAM 101', 'MATH 101', 'ENG 101'],
          },
          {
            semester: '2nd Semester',
            units: 26.0,
            subjects: ['NAV 102', 'SEAM 102', 'MET 101', 'SAFETY 101'],
          },
        ],
      },
      {
        year: 2,
        semesters: [
          { semester: '1st Semester', units: 24.0, subjects: [] },
          { semester: '2nd Semester', units: 25.0, subjects: [] },
        ],
      },
      {
        year: 3,
        semesters: [
          { semester: 'Onboard Shipboard Training (OBT)', units: 40.0, subjects: [] },
        ],
      },
      {
        year: 4,
        semesters: [
          { semester: '1st Semester', units: 16.0, subjects: [] },
          { semester: '2nd Semester', units: 16.0, subjects: [] },
        ],
      },
    ],
  },
  {
    id: 'cur-bmare-2024',
    code: 'BSMarE-CHED-2024',
    title: 'Bachelor of Science in Marine Engineering',
    program: 'BSMarE',
    cmoReference: 'CMO No. 67, Series of 2017 / STCW 1978 as Amended',
    effectiveAcademicYear: 'AY 2024–2025',
    totalUnits: 176.0,
    status: 'Active',
  },
];

/**
 * 3. ENROLLMENT RUNS (Gate 8: Enrollment Runs)
 */
export const enrollmentRuns = [
  {
    id: 'run-2024-1s',
    runCode: 'ENRUN-2024-1S',
    title: 'AY 2024–2025 1st Semester Regular Run',
    academicYear: 'AY 2024–2025',
    semester: '1st Semester',
    startDate: '2024-07-15',
    endDate: '2024-08-30',
    status: 'Closed',
    targetPrograms: ['BSMT', 'BSMarE'],
    maxCadets: 450,
    enrolledCadets: 420,
    isPreferentialActive: false,
  },
  {
    id: 'run-2024-2s',
    runCode: 'ENRUN-2024-2S',
    title: 'AY 2024–2025 2nd Semester Regular Run',
    academicYear: 'AY 2024–2025',
    semester: '2nd Semester',
    startDate: '2024-12-01',
    endDate: '2025-01-20',
    status: 'Open',
    targetPrograms: ['BSMT', 'BSMarE'],
    maxCadets: 480,
    enrolledCadets: 312,
    isPreferentialActive: true,
  },
];

/**
 * 4. SECTIONS (Gate 8: Section Management & Preferential Slots)
 */
export const sections = [
  {
    id: 'sec-bsmt-1a',
    sectionCode: 'BSMT 1-Alpha',
    program: 'BS Marine Transportation (BSMT)',
    yearLevel: 1,
    semester: '2nd Semester',
    academicYear: 'AY 2024–2025',
    capacity: 40,
    enrolledCount: 32,
    availableSlots: 8,
    preferentialSlots: 5,
    preferentialTags: ['Honor Graduate', 'Maritime Scholarship', 'Company Sponsored'],
    room: 'Simulator Hall B',
    schedule: 'MWF 08:00 - 12:00',
    assignedInstructor: 'Capt. Eduardo Morales, MM',
    status: 'Open',
  },
  {
    id: 'sec-bsmt-1b',
    sectionCode: 'BSMT 1-Bravo',
    program: 'BS Marine Transportation (BSMT)',
    yearLevel: 1,
    semester: '2nd Semester',
    academicYear: 'AY 2024–2025',
    capacity: 40,
    enrolledCount: 38,
    availableSlots: 2,
    preferentialSlots: 2,
    preferentialTags: ['Early Bird', 'Officer Recommend'],
    room: 'Hall A-102',
    schedule: 'TThS 08:00 - 12:00',
    assignedInstructor: '2/M Danilo Santos',
    status: 'Open',
  },
  {
    id: 'sec-bmare-1a',
    sectionCode: 'BSMarE 1-Alpha',
    program: 'BS Marine Engineering (BSMarE)',
    yearLevel: 1,
    semester: '2nd Semester',
    academicYear: 'AY 2024–2025',
    capacity: 40,
    enrolledCount: 30,
    availableSlots: 10,
    preferentialSlots: 4,
    preferentialTags: ['Maritime Scholarship', 'Engine Cadet Grant'],
    room: 'Auxiliary Engine Lab 1',
    schedule: 'MWF 13:00 - 17:00',
    assignedInstructor: 'C/E Roberto Fernandez',
    status: 'Open',
  },
];

/**
 * 5. TUITION RATES (Gate 11: Tuition Assessment with Installment Charge)
 */
export const tuitionRates = [
  {
    id: 'tr-bsmt-2024',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    tuitionPerUnit: 650.00,
    labFeePerUnit: 1200.00,
    registrationFee: 1500.00,
    medicalDentalFee: 850.00,
    libraryFee: 600.00,
    athleticFee: 500.00,
    multimediaFee: 450.00,
    developmentFee: 750.00,
    simulatorHallFee: 3500.00,
    installmentCharge: 500.00, // per-course installment charge
    downpaymentMinimumPercent: 30,
    prelimPercent: 25,
    midtermPercent: 25,
    finalPercent: 20,
  },
  {
    id: 'tr-bmare-2024',
    program: 'BS Marine Engineering (BSMarE)',
    academicYear: 'AY 2024–2025',
    tuitionPerUnit: 670.00,
    labFeePerUnit: 1400.00,
    registrationFee: 1500.00,
    medicalDentalFee: 850.00,
    libraryFee: 600.00,
    athleticFee: 500.00,
    multimediaFee: 450.00,
    developmentFee: 750.00,
    simulatorHallFee: 3800.00,
    installmentCharge: 600.00, // per-course installment charge (distinct for BSMarE)
    downpaymentMinimumPercent: 30,
    prelimPercent: 25,
    midtermPercent: 25,
    finalPercent: 20,
  },
  {
    id: 'tr-bsca-2024',
    program: 'BS Customs Administration (BSCA)',
    academicYear: 'AY 2024–2025',
    tuitionPerUnit: 580.00,
    labFeePerUnit: 800.00,
    registrationFee: 1500.00,
    medicalDentalFee: 850.00,
    libraryFee: 600.00,
    athleticFee: 500.00,
    multimediaFee: 450.00,
    developmentFee: 750.00,
    simulatorHallFee: 0.00,
    installmentCharge: 450.00, // per-course installment charge (distinct for BSCA)
    downpaymentMinimumPercent: 30,
    prelimPercent: 25,
    midtermPercent: 25,
    finalPercent: 20,
  },
];

/**
 * 6. CLEARANCES (Gate 9: Cadet Academic Clearance)
 */
export const clearances = [
  {
    id: 'clr-2024-0891',
    cadetNumber: 'SCMBT-2024-0891',
    cadetName: 'Juan Santos Dela Cruz',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    semester: '2nd Semester',
    status: 'Cleared',
    clearanceDate: '2024-11-22T10:30:00Z',
    signatories: [
      { office: 'Library', status: 'Cleared', officer: 'M. Gomez', date: '2024-11-20' },
      { office: 'Commandant / Discipline', status: 'Cleared', officer: 'Lt. C. Ramos', date: '2024-11-21' },
      { office: 'Medical Clinic', status: 'Cleared', officer: 'Dr. A. Tan', date: '2024-11-21' },
      { office: 'Guidance Office', status: 'Cleared', officer: 'M. Santos, RPM', date: '2024-11-22' },
      { office: 'Accounting Officer', status: 'Cleared', officer: 'E. Cruz', date: '2024-11-22' },
    ],
    remarks: 'All institutional liabilities and disciplinary obligations cleared for 2nd semester enrollment.',
  },
  {
    id: 'clr-2024-0105',
    cadetNumber: 'SCMBT-2024-0105',
    cadetName: 'Mateo Gabriel Rossi',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    semester: '2nd Semester',
    status: 'Pending',
    clearanceDate: null,
    signatories: [
      { office: 'Library', status: 'Cleared', officer: 'M. Gomez', date: '2024-11-20' },
      { office: 'Commandant / Discipline', status: 'Pending', officer: null, date: null },
      { office: 'Medical Clinic', status: 'Cleared', officer: 'Dr. A. Tan', date: '2024-11-21' },
      { office: 'Guidance Office', status: 'Cleared', officer: 'M. Santos, RPM', date: '2024-11-22' },
      { office: 'Accounting Officer', status: 'Pending', officer: null, date: null },
    ],
    remarks: 'Awaiting uniform inspection sign-off from Commandant of Cadets.',
  },
];

/**
 * 7. INTERIM EVALUATIONS (Gate 10: Prerequisite & Academic Progress Evaluation)
 */
export const interimEvaluations = [
  {
    id: 'eval-2024-0891',
    cadetNumber: 'SCMBT-2024-0891',
    cadetName: 'Juan Santos Dela Cruz',
    evaluatorId: 'usr-eval-01',
    evaluatorName: 'Atty. Victoriano Alba (Evaluator)',
    evaluationDate: '2024-11-25T14:15:00Z',
    curriculumCode: 'BSMT-CHED-2024',
    academicYear: 'AY 2024–2025',
    semester: '2nd Semester',
    summaryStatus: 'Cleared for Regular Enrollment',
    totalEarnedUnits: 25.0,
    deficiencyCount: 0,
    evaluatedSubjects: [
      {
        code: 'NAV 101',
        title: 'Terrestrial Navigation 1',
        units: 4.0,
        status: 'Passed (Repeated)',
        attemptCount: 2,
        finalGrade: '2.25',
        prerequisiteSatisfiedFor: ['NAV 102'],
        remarks: 'Initial deficiency 5.00 resolved in retake. Cleared for NAV 102.',
      },
      {
        code: 'SEAM 101',
        title: 'Ships, Ship Routines & Construction',
        units: 3.0,
        status: 'Passed',
        attemptCount: 1,
        finalGrade: '1.75',
        prerequisiteSatisfiedFor: ['SEAM 102'],
        remarks: 'First take pass.',
      },
      {
        code: 'MATH 101',
        title: 'College Mathematics & Spherical Trigonometry',
        units: 3.0,
        status: 'Passed',
        attemptCount: 1,
        finalGrade: '2.00',
        prerequisiteSatisfiedFor: [],
        remarks: 'First take pass.',
      },
      {
        code: 'ENG 101',
        title: 'Technical Maritime English',
        units: 3.0,
        status: 'Passed',
        attemptCount: 1,
        finalGrade: '1.50',
        prerequisiteSatisfiedFor: [],
        remarks: 'First take pass.',
      },
    ],
    eligibleToEnroll: ['NAV 102', 'SEAM 102', 'MET 101', 'SAFETY 101'],
  },
];

/**
 * 8. ASSESSMENTS (Gate 11: Tuition & Fee Assessment)
 */
export const assessments = [
  {
    id: 'asm-2024-00891',
    assessmentNumber: 'ASM-2024-00891',
    cadetNumber: 'SCMBT-2024-0891',
    cadetName: 'Juan Santos Dela Cruz',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    semester: '2nd Semester',
    sectionCode: 'BSMT 1-Alpha',
    totalUnits: 26.0,
    tuitionFee: 16900.00,
    laboratoryFee: 7200.00,
    miscellaneousFees: 6450.00,
    installmentCharge: 500.00, // per-course installment charge
    totalAssessment: 31050.00,
    paymentPlan: 'Installment',
    paidAmount: 10000.00,
    balance: 21050.00,
    status: 'Partially Paid',
    assessmentDate: '2024-11-25T15:00:00Z',
    scheduleOfPayments: [
      { term: 'Downpayment', dueDate: '2024-11-26', amount: 10000.00, status: 'Paid' },
      { term: 'Prelim Exam', dueDate: '2025-01-15', amount: 7016.00, status: 'Unpaid' },
      { term: 'Midterm Exam', dueDate: '2025-02-28', amount: 7017.00, status: 'Unpaid' },
      { term: 'Final Exam', dueDate: '2025-04-10', amount: 7017.00, status: 'Unpaid' },
    ],
  },
];

/**
 * 9. RECEIPT SERIES (Gate 12: Cashier Receipt Series)
 */
export const receiptSeries = [
  {
    id: 'rs-2024-a',
    seriesPrefix: 'OR-2024-',
    startNumber: 10001,
    endNumber: 20000,
    currentNumber: 14129,
    cashierId: 'usr-cashier-01',
    cashierName: 'Lourdes Bautista (Cashier)',
    status: 'Active',
    allocatedDate: '2024-01-02',
  },
];

/**
 * 10. OFFICIAL RECEIPTS (Gate 12: Cashier Official Receipts)
 */
export const officialReceipts = [
  {
    id: 'or-2024-014128',
    receiptNumber: 'OR-2024-014128',
    receiptSeriesId: 'rs-2024-a',
    cadetNumber: 'SCMBT-2024-0891',
    cadetName: 'Juan Santos Dela Cruz',
    assessmentId: 'asm-2024-00891',
    paymentDate: '2024-11-26T09:42:00Z',
    amountPaid: 10000.00,
    paymentMode: 'Cash',
    paymentPurpose: 'Downpayment (AY 2024–2025 2nd Semester)',
    cashierId: 'usr-cashier-01',
    cashierName: 'Lourdes Bautista (Cashier)',
    status: 'Valid',
    examPermitIssued: true,
  },
];

/**
 * 11. SAMPLE HISTORY FOR CADET JUAN SANTOS DELA CRUZ (SCMBT-2024-0891)
 * Includes one repeated Subject (NAV 101) with two past grades (5.00 Failed -> 2.25 Passed)
 */
export const CADET_JUAN_DELA_CRUZ = {
  accountId: 'usr-student-0891',
  studentNumber: 'SCMBT-2024-0891',
  cadetNumber: 'SCMBT-2024-0891',
  fullName: 'Juan Santos Dela Cruz',
  program: 'BS Marine Transportation (BSMT)',
  studentTrackClassification: 'Maritime Cadet',
  curriculumCode: 'BSMT-CHED-2024',
  currentYearLevel: 1,
  currentSemester: '2nd Semester',
  academicStatus: 'Regular (Deficiency Cleared)',
  admissionDate: '2023-06-10',
  scholarshipTag: 'Preferential Maritime Scholar',
  clearanceStatus: 'Cleared',
  assessmentStatus: 'Partially Paid',
  examPermitStatus: 'Issued (Prelim Exam Permit Valid)',
  certificateOfEnrollmentStatus: 'Validated & Signed by Registrar',
  schoolIdStatus: 'Issued — Active AY 2024–2025',
  lmsProvisioningStatus: 'Provisioned (scmbt-lms: j.delacruz)',
  physicalExamStatus: 'Fit for Maritime Program (Clinic Cleared)',
  academicHistory: [
    {
      academicYear: 'AY 2023–2024',
      semester: '1st Semester',
      subjects: [
        {
          code: 'NAV 101',
          title: 'Terrestrial Navigation 1',
          units: 4.0,
          attempt: 1,
          grade: '5.00',
          gradeStatus: 'Failed',
          published: true,
          evaluatorRemarks: 'Deficiency: Incomplete navigational plotting exercises.',
          term: 'AY 2023–2024 1st Sem',
        },
        {
          code: 'SEAM 101',
          title: 'Ships, Ship Routines & Construction',
          units: 3.0,
          attempt: 1,
          grade: '1.75',
          gradeStatus: 'Passed',
          published: true,
          term: 'AY 2023–2024 1st Sem',
        },
        {
          code: 'MATH 101',
          title: 'College Mathematics & Spherical Trigonometry',
          units: 3.0,
          attempt: 1,
          grade: '2.00',
          gradeStatus: 'Passed',
          published: true,
          term: 'AY 2023–2024 1st Sem',
        },
        {
          code: 'ENG 101',
          title: 'Technical Maritime English',
          units: 3.0,
          attempt: 1,
          grade: '1.50',
          gradeStatus: 'Passed',
          published: true,
          term: 'AY 2023–2024 1st Sem',
        },
      ],
    },
    {
      academicYear: 'AY 2023–2024',
      semester: '2nd Semester',
      subjects: [
        {
          code: 'NAV 101', // REPEATED SUBJECT WITH SECOND GRADE
          title: 'Terrestrial Navigation 1',
          units: 4.0,
          attempt: 2,
          grade: '2.25',
          gradeStatus: 'Passed',
          published: true,
          evaluatorRemarks: 'Deficiency Cleared: Successful repeat with satisfactory bridge simulator mark.',
          term: 'AY 2023–2024 2nd Sem',
        },
        {
          code: 'MET 101',
          title: 'Marine Meteorology & Oceanography',
          units: 3.0,
          attempt: 1,
          grade: '1.75',
          gradeStatus: 'Passed',
          published: true,
          term: 'AY 2023–2024 2nd Sem',
        },
        {
          code: 'SAFETY 101',
          title: 'Basic Safety Training (BST) & Survival Craft',
          units: 3.0,
          attempt: 1,
          grade: '1.25',
          gradeStatus: 'Passed',
          published: true,
          term: 'AY 2023–2024 2nd Sem',
        },
      ],
    },
    {
      academicYear: 'AY 2024–2025',
      semester: '2nd Semester',
      subjects: [
        {
          code: 'NAV 102',
          title: 'Terrestrial Navigation 2 (Coastal & Electronic)',
          units: 4.0,
          attempt: 1,
          grade: '1.75',
          gradeStatus: 'Draft',
          published: false, // Unpublished draft — MUST NEVER be shown in Student Portal
          term: 'AY 2024–2025 2nd Sem',
        },
      ],
    },
  ],
  repeatedSubjectAudit: {
    subjectCode: 'NAV 101',
    subjectTitle: 'Terrestrial Navigation 1',
    units: 4.0,
    history: [
      {
        attempt: 1,
        term: 'AY 2023–2024 1st Semester',
        grade: '5.00',
        outcome: 'Failed',
        instructor: 'Capt. E. Morales, MM',
        remarks: 'Deficiency recorded by Registrar.',
      },
      {
        attempt: 2,
        term: 'AY 2023–2024 2nd Semester',
        grade: '2.25',
        outcome: 'Passed',
        instructor: 'Capt. E. Morales, MM',
        remarks: 'Cleared for prerequisite progression to NAV 102.',
      },
    ],
    status: 'Deficiency Cleared',
  },
};

export const STUDENT_JUAN_DELA_CRUZ = CADET_JUAN_DELA_CRUZ;

/**
 * 12. ROLE TAB MAPPINGS & SYSTEM ROLES (NAVIS V3 — 9 APPROVED BASELINE ROLES)
 * D-01: registrar, evaluator, accounting_officer, cashier, student, applicant, guidance, faculty, executive_vp
 * Maritime Cadet is preserved strictly as a student classification, not an authorization role.
 */
export const ROLE_TAB_MAP = {
  registrar: ['gate-7', 'gate-8', 'gate-9', 'gate-10', 'gate-15', 'gate-12', 'gate-13', 'gate-14a', 'gate-14b', 'faculty-roster', 'legacy-migration', 'home'],
  evaluator: ['gate-13', 'gate-12', 'gate-7', 'gate-8', 'gate-9', 'gate-10', 'faculty-roster'],
  accounting_officer: ['gate-11', 'gate-14b', 'gate-13', 'home'],
  cashier: ['gate-14b', 'gate-14a', 'gate-12', 'gate-13', 'home'],
  student: [
    'student-dashboard', 'student-enrollment-request', 'student-enrollment-progress',
    'student-assessment', 'student-cor', 'student-subjects', 'student-schedule',
    'student-grades', 'student-academic-record', 'student-curriculum-progress',
    'student-pay-assessment', 'student-statements', 'student-payment-history',
    'student-receipts', 'student-promissory-notes', 'student-exam-permits',
    'student-transcript-request', 'student-request-status', 'student-school-id',
    'student-profile',
  ],
  applicant: [
    'applicant-dashboard', 'applicant-biodata', 'applicant-requirements', 'applicant-status',
    'applicant-take-exam', 'applicant-exam-results', 'applicant-referral-slip', 'applicant-aptitude-schedule',
    'applicant-enrollment-progress', 'applicant-confirmed-subjects', 'applicant-schedule',
    'applicant-assessment', 'applicant-pay-assessment', 'applicant-payment-history',
    'applicant-curricula', 'applicant-profile',
  ],
  guidance: ['exam-bank', 'applicant-exam', 'referral-slip', 'aptitude-results', 'legacy-migration'],
  executive_vp: ['legacy-migration', 'home'],
  faculty: ['faculty-roster'],
};

export const SYSTEM_ROLES = [
  { id: 'registrar', label: 'Registrar', user: { name: 'Atty. F. Morales', tier: 'Registrar', avatar: '01' }, defaultTab: 'gate-7' },
  { id: 'evaluator', label: 'Evaluator', user: { name: 'Atty. V. Alba', tier: 'Evaluator', avatar: '01' }, defaultTab: 'gate-13' },
  { id: 'accounting_officer', label: 'Accounting Officer', user: { name: 'E. Cruz, CPA', tier: 'Accounting', avatar: '01' }, defaultTab: 'gate-11' },
  { id: 'cashier', label: 'Cashier', user: { name: 'L. Bautista', tier: 'Cashier', avatar: '01' }, defaultTab: 'gate-14b' },
  {
    id: 'student',
    label: 'Student',
    user: { name: 'Juan Dela Cruz', tier: 'Student', classification: 'Maritime Cadet', avatar: '01' },
    defaultTab: 'student-dashboard',
  },
  {
    id: 'applicant',
    label: 'Applicant',
    user: { name: 'Alex Rivera', tier: 'Applicant', classification: 'Maritime Applicant', avatar: '01' },
    defaultTab: 'applicant-dashboard',
  },
  { id: 'guidance', label: 'Guidance', user: { name: 'M. Santos, RPM', tier: 'Guidance', avatar: '01' }, defaultTab: 'aptitude-results' },
  { id: 'faculty', label: 'Faculty', user: { name: 'Capt. E. Morales', tier: 'Faculty', avatar: '01' }, defaultTab: 'faculty-roster' },
  { id: 'executive_vp', label: 'Executive VP', user: { name: 'Dr. C. Villanueva', tier: 'Exec VP', avatar: '01' }, defaultTab: 'legacy-migration' },
];

/**
 * 13. CRUD STATE HANDLERS (Spec 01: Registrar Subject & Curriculum Setup)
 */
let liveSubjects = [...subjects];
let liveCurricula = [...curricula];

const subjectListeners = new Set();
const curriculumListeners = new Set();

export function getSubjects() {
  return [...liveSubjects];
}

export function subscribeSubjects(callback) {
  subjectListeners.add(callback);
  return () => subjectListeners.delete(callback);
}

export function addSubject(subjectData) {
  const lecUnits = Number(subjectData.lecUnits ?? subjectData.lectureUnits ?? 0);
  const labUnits = Number(subjectData.labUnits ?? 0);
  const totalUnits = Number(subjectData.totalUnits ?? (lecUnits + labUnits));
  const code = (subjectData.subjectCode || subjectData.code || '').trim().toUpperCase();
  const title = (subjectData.subjectTitle || subjectData.title || '').trim();

  const newSubject = {
    id: subjectData.id || `subj-${code.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
    code,
    subjectCode: code,
    title,
    subjectTitle: title,
    lecUnits,
    lectureUnits: lecUnits,
    labUnits,
    totalUnits,
    prerequisites: Array.isArray(subjectData.prerequisites) ? subjectData.prerequisites : [],
    corequisites: Array.isArray(subjectData.corequisites) ? subjectData.corequisites : [],
    program: subjectData.program || 'BS Marine Transportation (BSMT)',
    yearLevel: Number(subjectData.yearLevel || 1),
    semester: subjectData.semester || '1st Semester',
    description: subjectData.description || '',
    createdAt: new Date().toISOString(),
  };

  liveSubjects = [newSubject, ...liveSubjects];
  subjectListeners.forEach((fn) => fn(liveSubjects));
  return newSubject;
}

export function updateSubject(id, updatedData) {
  liveSubjects = liveSubjects.map((s) => {
    if (s.id === id || s.code === id) {
      const lecUnits = Number(updatedData.lecUnits ?? updatedData.lectureUnits ?? s.lecUnits);
      const labUnits = Number(updatedData.labUnits ?? s.labUnits);
      const totalUnits = Number(updatedData.totalUnits ?? (lecUnits + labUnits));
      const code = (updatedData.subjectCode || updatedData.code || s.code).trim().toUpperCase();
      const title = (updatedData.subjectTitle || updatedData.title || s.title).trim();

      return {
        ...s,
        ...updatedData,
        code,
        subjectCode: code,
        title,
        subjectTitle: title,
        lecUnits,
        lectureUnits: lecUnits,
        labUnits,
        totalUnits,
        prerequisites: Array.isArray(updatedData.prerequisites) ? updatedData.prerequisites : s.prerequisites,
        updatedAt: new Date().toISOString(),
      };
    }
    return s;
  });

  subjectListeners.forEach((fn) => fn(liveSubjects));
  return liveSubjects.find((s) => s.id === id || s.code === id);
}

export function deleteSubject(id) {
  liveSubjects = liveSubjects.filter((s) => s.id !== id && s.code !== id);
  subjectListeners.forEach((fn) => fn(liveSubjects));
  return liveSubjects;
}

export function getCurricula() {
  return [...liveCurricula];
}

export function subscribeCurricula(callback) {
  curriculumListeners.add(callback);
  return () => curriculumListeners.delete(callback);
}

export function saveCurriculum(curriculumData) {
  const code = (curriculumData.code || curriculumData.curriculumCode || '').trim().toUpperCase();
  const existingIdx = liveCurricula.findIndex((c) => c.code === code || c.id === curriculumData.id);

  if (existingIdx >= 0) {
    liveCurricula[existingIdx] = {
      ...liveCurricula[existingIdx],
      ...curriculumData,
      code,
      updatedAt: new Date().toISOString(),
    };
  } else {
    const newCurriculum = {
      id: curriculumData.id || `cur-${Date.now()}`,
      ...curriculumData,
      code,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    liveCurricula = [newCurriculum, ...liveCurricula];
  }

  curriculumListeners.forEach((fn) => fn(liveCurricula));
  return [...liveCurricula];
}

/**
 * 14. ENROLLMENT RUN & SECTION MANAGEMENT (Spec 02: Gates 9 & 10)
 * Stores active Enrollment Run and Section schedules for Gate 13 conflict checks.
 */
let liveEnrollmentRuns = [
  {
    id: 'run-2024-2s',
    runCode: 'ENRUN-2024-2S',
    title: 'AY 2024–2025 2nd Semester Regular Run',
    academicYear: 'AY 2024–2025',
    semester: '2nd Semester',
    term: '2nd Semester',
    startDate: '2024-12-01',
    endDate: '2025-01-20',
    status: 'Open',
    targetPrograms: ['BSMT', 'BSMarE'],
    maxCadets: 480,
    enrolledCadets: 312,
    isPreferentialActive: true,
    offeredSubjectCodes: ['NAV 101', 'NAV 102', 'SEAM 101', 'SEAM 102', 'MET 101', 'SAFETY 101', 'MATH 101', 'ENG 101', 'MAR-ENG 101'],
  },
  {
    id: 'run-2024-1s',
    runCode: 'ENRUN-2024-1S',
    title: 'AY 2024–2025 1st Semester Regular Run',
    academicYear: 'AY 2024–2025',
    semester: '1st Semester',
    term: '1st Semester',
    startDate: '2024-07-15',
    endDate: '2024-08-30',
    status: 'Closed',
    targetPrograms: ['BSMT', 'BSMarE'],
    maxCadets: 450,
    enrolledCadets: 420,
    isPreferentialActive: false,
    offeredSubjectCodes: ['NAV 101', 'SEAM 101', 'MATH 101', 'ENG 101', 'MAR-ENG 101'],
  },
];

let liveSections = [
  {
    id: 'sec-bsmt-1a',
    sectionCode: 'BSMT 1-Alpha',
    sectionName: '1-Alpha',
    subjectCode: 'NAV 102',
    program: 'BS Marine Transportation (BSMT)',
    yearLevel: 1,
    semester: '2nd Semester',
    academicYear: 'AY 2024–2025',
    capacity: 40,
    totalCapacity: 40,
    enrolledCount: 32,
    availableSlots: 8,
    preferentialSlots: 5,
    preferentialTags: ['Honor Graduate', 'Maritime Scholarship', 'Company Sponsored'],
    room: 'Simulator Hall B',
    schedule: 'MWF 08:00 - 10:00',
    days: 'MWF',
    time: '08:00 - 10:00',
    assignedInstructor: 'Capt. Eduardo Morales, MM',
    status: 'Open',
  },
  {
    id: 'sec-bsmt-1b',
    sectionCode: 'BSMT 1-Bravo',
    sectionName: '1-Bravo',
    subjectCode: 'NAV 102',
    program: 'BS Marine Transportation (BSMT)',
    yearLevel: 1,
    semester: '2nd Semester',
    academicYear: 'AY 2024–2025',
    capacity: 40,
    totalCapacity: 40,
    enrolledCount: 38,
    availableSlots: 2,
    preferentialSlots: 2,
    preferentialTags: ['Early Bird', 'Officer Recommend'],
    room: 'Hall A-102',
    schedule: 'TThS 08:00 - 10:00',
    days: 'TThS',
    time: '08:00 - 10:00',
    assignedInstructor: '2/M Danilo Santos',
    status: 'Open',
  },
  {
    id: 'sec-bmare-1a',
    sectionCode: 'BSMarE 1-Alpha',
    sectionName: '1-Alpha',
    subjectCode: 'MAR-ENG 101',
    program: 'BS Marine Engineering (BSMarE)',
    yearLevel: 1,
    semester: '2nd Semester',
    academicYear: 'AY 2024–2025',
    capacity: 40,
    totalCapacity: 40,
    enrolledCount: 30,
    availableSlots: 10,
    preferentialSlots: 4,
    preferentialTags: ['Maritime Scholarship', 'Engine Cadet Grant'],
    room: 'Auxiliary Engine Lab 1',
    schedule: 'MWF 13:00 - 15:00',
    days: 'MWF',
    time: '13:00 - 15:00',
    assignedInstructor: 'C/E Roberto Fernandez',
    status: 'Open',
  },
  {
    id: 'sec-seam-102-1a',
    sectionCode: 'BSMT 1-Alpha',
    sectionName: '1-Alpha',
    subjectCode: 'SEAM 102',
    program: 'BS Marine Transportation (BSMT)',
    yearLevel: 1,
    semester: '2nd Semester',
    academicYear: 'AY 2024–2025',
    capacity: 40,
    totalCapacity: 40,
    enrolledCount: 32,
    availableSlots: 8,
    preferentialSlots: 5,
    preferentialTags: ['Honor Graduate', 'Maritime Scholarship'],
    room: 'Hall A-102',
    schedule: 'MWF 10:00 - 12:00',
    days: 'MWF',
    time: '10:00 - 12:00',
    assignedInstructor: 'Capt. Eduardo Morales, MM',
    status: 'Open',
  },
];

const enrollmentRunListeners = new Set();
const sectionListeners = new Set();

export function getEnrollmentRuns() {
  return [...liveEnrollmentRuns];
}

export function getActiveEnrollmentRun() {
  return liveEnrollmentRuns.find((r) => r.status === 'Open') || liveEnrollmentRuns[0];
}

export function subscribeEnrollmentRuns(callback) {
  enrollmentRunListeners.add(callback);
  return () => enrollmentRunListeners.delete(callback);
}

export function saveEnrollmentRun(runData) {
  const runCode = (runData.runCode || '').trim().toUpperCase();
  const existingIdx = liveEnrollmentRuns.findIndex((r) => r.runCode === runCode || r.id === runData.id);

  if (existingIdx >= 0) {
    liveEnrollmentRuns[existingIdx] = {
      ...liveEnrollmentRuns[existingIdx],
      ...runData,
      runCode,
      updatedAt: new Date().toISOString(),
    };
  } else {
    const newRun = {
      id: runData.id || `run-${Date.now()}`,
      ...runData,
      runCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    liveEnrollmentRuns = [newRun, ...liveEnrollmentRuns];
  }

  enrollmentRunListeners.forEach((fn) => fn(liveEnrollmentRuns));
  return [...liveEnrollmentRuns];
}

export function getSections() {
  return [...liveSections];
}

export function subscribeSections(callback) {
  sectionListeners.add(callback);
  return () => sectionListeners.delete(callback);
}

export function addSection(sectionData) {
  const cap = Number(sectionData.totalCapacity ?? sectionData.capacity ?? 40);
  const enrolled = Number(sectionData.enrolledCount ?? 0);
  const pref = Number(sectionData.preferentialSlots ?? 0);
  const sName = (sectionData.sectionName || sectionData.sectionCode || '1-Alpha').trim();

  const newSection = {
    id: sectionData.id || `sec-${Date.now()}`,
    sectionName: sName,
    sectionCode: sectionData.sectionCode || sName,
    subjectCode: (sectionData.subjectCode || 'NAV 102').trim().toUpperCase(),
    program: sectionData.program || 'BS Marine Transportation (BSMT)',
    yearLevel: Number(sectionData.yearLevel || 1),
    semester: sectionData.semester || '2nd Semester',
    academicYear: sectionData.academicYear || 'AY 2024–2025',
    capacity: cap,
    totalCapacity: cap,
    enrolledCount: enrolled,
    availableSlots: Math.max(0, cap - enrolled),
    preferentialSlots: pref,
    preferentialTags: Array.isArray(sectionData.preferentialTags) ? sectionData.preferentialTags : [],
    room: (sectionData.room || 'Simulator Hall B').trim(),
    schedule: (sectionData.schedule || 'MWF 08:00 - 10:00').trim(),
    days: sectionData.days || 'MWF',
    time: sectionData.time || '08:00 - 10:00',
    assignedInstructor: (sectionData.assignedInstructor || sectionData.instructor || 'Unassigned').trim(),
    status: sectionData.status || (enrolled >= cap ? 'Full' : 'Open'),
    createdAt: new Date().toISOString(),
  };

  liveSections = [newSection, ...liveSections];
  sectionListeners.forEach((fn) => fn(liveSections));
  return newSection;
}

export function updateSection(id, updatedData) {
  liveSections = liveSections.map((sec) => {
    if (sec.id === id) {
      const cap = Number(updatedData.totalCapacity ?? updatedData.capacity ?? sec.capacity);
      const enrolled = Number(updatedData.enrolledCount ?? sec.enrolledCount);
      const pref = Number(updatedData.preferentialSlots ?? sec.preferentialSlots);

      return {
        ...sec,
        ...updatedData,
        capacity: cap,
        totalCapacity: cap,
        enrolledCount: enrolled,
        availableSlots: Math.max(0, cap - enrolled),
        preferentialSlots: pref,
        preferentialTags: Array.isArray(updatedData.preferentialTags) ? updatedData.preferentialTags : sec.preferentialTags,
        updatedAt: new Date().toISOString(),
      };
    }
    return sec;
  });

  sectionListeners.forEach((fn) => fn(liveSections));
  return liveSections.find((s) => s.id === id);
}

export function deleteSection(id) {
  liveSections = liveSections.filter((s) => s.id !== id);
  sectionListeners.forEach((fn) => fn(liveSections));
  return liveSections;
}

/**
 * Schedule Conflict Checker (Supports Gate 13 Cadet Enrollment & Scheduling Checks)
 */
export function checkScheduleConflict(sec1, sec2) {
  if (!sec1 || !sec2 || sec1.id === sec2.id) return { hasConflict: false };

  // Check day overlap
  const days1 = (sec1.days || sec1.schedule || '').split('').filter((c) => ['M', 'T', 'W', 'H', 'F', 'S'].includes(c));
  const days2 = (sec2.days || sec2.schedule || '').split('').filter((c) => ['M', 'T', 'W', 'H', 'F', 'S'].includes(c));
  const hasDayOverlap = days1.some((d) => days2.includes(d));

  if (!hasDayOverlap) return { hasConflict: false };

  // Parse times e.g. "08:00 - 10:00"
  function parseTimeRange(str) {
    const match = str.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
    if (!match) return null;
    const startMin = parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
    const endMin = parseInt(match[3], 10) * 60 + parseInt(match[4], 10);
    return { start: startMin, end: endMin };
  }

  const t1 = parseTimeRange(sec1.time || sec1.schedule || '');
  const t2 = parseTimeRange(sec2.time || sec2.schedule || '');

  if (t1 && t2) {
    const isOverlapping = Math.max(t1.start, t2.start) < Math.min(t1.end, t2.end);
    if (isOverlapping) {
      return {
        hasConflict: true,
        reason: `Schedule conflict between ${sec1.sectionName || sec1.sectionCode} (${sec1.subjectCode}) and ${sec2.sectionName || sec2.sectionCode} (${sec2.subjectCode}) on ${sec1.days || sec1.schedule}.`,
      };
    }
  }

  return { hasConflict: false };
}

/**
 * 16. ACCOUNTING TUITION & INSTALLMENT CHARGE STORES (Spec 03: Gate 11)
 */
let liveTuitionRates = [...tuitionRates];
let liveAssessments = [...assessments];

const tuitionRateListeners = new Set();
const assessmentListeners = new Set();

export function getTuitionRates() {
  return [...liveTuitionRates];
}

export function subscribeTuitionRates(callback) {
  tuitionRateListeners.add(callback);
  return () => tuitionRateListeners.delete(callback);
}

export function getTuitionRateByProgram(programOrCode) {
  if (!programOrCode) return liveTuitionRates[0];
  const q = programOrCode.trim().toLowerCase();
  return (
    liveTuitionRates.find((r) => {
      const p = r.program.toLowerCase();
      const id = (r.id || '').toLowerCase();
      return p.includes(q) || q.includes(p) || id.includes(q);
    }) || liveTuitionRates[0]
  );
}

export function getCourseInstallmentCharge(programOrCode) {
  const rate = getTuitionRateByProgram(programOrCode);
  return rate ? Number(rate.installmentCharge || 500.0) : 500.0;
}

export function getAssessments() {
  return [...liveAssessments];
}

export function subscribeAssessments(callback) {
  assessmentListeners.add(callback);
  return () => assessmentListeners.delete(callback);
}

export function updateAssessmentsInstallmentCharge(program, newInstallmentCharge) {
  const progLower = program.toLowerCase();
  liveAssessments = liveAssessments.map((asm) => {
    const asmProg = asm.program.toLowerCase();
    if (asmProg.includes(progLower) || progLower.includes(asmProg)) {
      const prevCharge = Number(asm.installmentCharge || 500);
      const chargeDiff = newInstallmentCharge - prevCharge;
      const newTotal = asm.totalAssessment + chargeDiff;
      const newBalance = Math.max(0, newTotal - asm.paidAmount);
      return {
        ...asm,
        installmentCharge: newInstallmentCharge,
        totalAssessment: newTotal,
        balance: newBalance,
      };
    }
    return asm;
  });
  assessmentListeners.forEach((fn) => fn(liveAssessments));
}

export function saveTuitionRate(rateData) {
  const prog = (rateData.program || 'BS Marine Transportation (BSMT)').trim();
  const existingIdx = liveTuitionRates.findIndex(
    (r) => r.id === rateData.id || r.program.toLowerCase() === prog.toLowerCase()
  );

  const numeric = (val, fallback = 0) => {
    const num = Number(val);
    return Number.isFinite(num) ? num : fallback;
  };

  const updatedRate = {
    id: rateData.id || `tr-${Date.now()}`,
    program: prog,
    academicYear: rateData.academicYear || 'AY 2024–2025',
    tuitionPerUnit: numeric(rateData.tuitionPerUnit, 650.0),
    labFeePerUnit: numeric(rateData.labFeePerUnit, 1200.0),
    registrationFee: numeric(rateData.registrationFee, 1500.0),
    medicalDentalFee: numeric(rateData.medicalDentalFee, 850.0),
    libraryFee: numeric(rateData.libraryFee, 600.0),
    athleticFee: numeric(rateData.athleticFee, 500.0),
    multimediaFee: numeric(rateData.multimediaFee, 450.0),
    developmentFee: numeric(rateData.developmentFee, 750.0),
    simulatorHallFee: numeric(rateData.simulatorHallFee, 3500.0),
    installmentCharge: numeric(rateData.installmentCharge, 500.0), // Separate course Installment Charge
    downpaymentMinimumPercent: numeric(rateData.downpaymentMinimumPercent, 30),
    prelimPercent: numeric(rateData.prelimPercent, 25),
    midtermPercent: numeric(rateData.midtermPercent, 25),
    finalPercent: numeric(rateData.finalPercent, 20),
    updatedAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    liveTuitionRates[existingIdx] = {
      ...liveTuitionRates[existingIdx],
      ...updatedRate,
    };
  } else {
    liveTuitionRates = [...liveTuitionRates, updatedRate];
  }

  // Keep liveAssessments synchronized so cadet assessments reflect the course installment charge
  updateAssessmentsInstallmentCharge(updatedRate.program, updatedRate.installmentCharge);

  tuitionRateListeners.forEach((fn) => fn(liveTuitionRates));
  return updatedRate;
}

/**
 * Tab 3 of Interim Evaluation:
 * Reads course-specific installmentCharge and tuition rate dynamically from live configuration.
 */
export function getInterimEvaluationWithAssessment(evalId = 'eval-2024-0891') {
  const ev = interimEvaluations.find((e) => e.id === evalId) || interimEvaluations[0];
  const program = CADET_JUAN_DELA_CRUZ.program || 'BS Marine Transportation (BSMT)';
  const rateConfig = getTuitionRateByProgram(program);
  const courseInstallmentCharge = rateConfig ? rateConfig.installmentCharge : 500.0;

  const totalUnits = (ev.evaluatedSubjects || []).reduce((acc, s) => acc + (s.units || 0), 0);
  const tuitionPerUnit = rateConfig ? rateConfig.tuitionPerUnit : 650.0;
  const tuitionFee = totalUnits * tuitionPerUnit;

  const miscTotal = rateConfig
    ? rateConfig.registrationFee +
      rateConfig.medicalDentalFee +
      rateConfig.libraryFee +
      (rateConfig.athleticFee || 0) +
      (rateConfig.multimediaFee || 0) +
      (rateConfig.developmentFee || 0)
    : 4650.0;

  const labUnits = 4.0;
  const labFee = labUnits * (rateConfig ? rateConfig.labFeePerUnit : 1200.0) + (rateConfig ? rateConfig.simulatorHallFee : 3500.0);
  const totalAssessment = tuitionFee + miscTotal + labFee + courseInstallmentCharge;

  return {
    ...ev,
    cadetNumber: CADET_JUAN_DELA_CRUZ.cadetNumber,
    cadetName: CADET_JUAN_DELA_CRUZ.fullName,
    program,
    tab3Assessment: {
      program,
      academicYear: rateConfig ? rateConfig.academicYear : 'AY 2024–2025',
      tuitionPerUnit,
      totalUnits,
      tuitionFee,
      miscTotal,
      labFee,
      installmentCharge: courseInstallmentCharge, // Reads course-specific Installment Charge from Gate 11
      totalAssessment,
      downpaymentAmount: totalAssessment * ((rateConfig ? rateConfig.downpaymentMinimumPercent : 30) / 100),
      prelimAmount: totalAssessment * ((rateConfig ? rateConfig.prelimPercent : 25) / 100),
      midtermAmount: totalAssessment * ((rateConfig ? rateConfig.midtermPercent : 25) / 100),
      finalAmount: totalAssessment * ((rateConfig ? rateConfig.finalPercent : 20) / 100),
      paymentPlan: 'Installment',
    },
  };
}

/**
 * 17. PARALLEL CLEARANCE STORE (Gate 12)
 */
let liveClearances = [...clearances];
const clearanceListeners = new Set();

export function getClearances() {
  return [...liveClearances];
}

export function subscribeClearances(callback) {
  clearanceListeners.add(callback);
  return () => clearanceListeners.delete(callback);
}

export function approveClearance(clearanceId) {
  const now = new Date().toISOString().split('T')[0];
  liveClearances = liveClearances.map((c) => {
    if (c.id === clearanceId || c.cadetNumber === clearanceId) {
      const updatedSignatories = (c.signatories || []).map((s) => ({
        ...s,
        status: 'Cleared',
        date: s.date || now,
        officer: s.officer || 'Institutional Staff',
      }));
      return {
        ...c,
        status: 'Cleared',
        clearanceDate: new Date().toISOString(),
        signatories: updatedSignatories,
        remarks: 'All institutional liabilities and departmental clearance requirements approved.',
      };
    }
    return c;
  });
  clearanceListeners.forEach((fn) => fn(liveClearances));
  return liveClearances.find((c) => c.id === clearanceId || c.cadetNumber === clearanceId);
}

export function updateClearanceSignatory(clearanceId, office, newStatus, officerName, remarks) {
  liveClearances = liveClearances.map((c) => {
    if (c.id === clearanceId || c.cadetNumber === clearanceId) {
      const updatedSignatories = (c.signatories || []).map((s) => {
        if (s.office.toLowerCase() === office.toLowerCase()) {
          return {
            ...s,
            status: newStatus,
            officer: officerName || s.officer,
            date: new Date().toISOString().split('T')[0],
          };
        }
        return s;
      });

      const allCleared = updatedSignatories.every((s) => s.status === 'Cleared');
      const hasHold = updatedSignatories.some((s) => s.status === 'Hold');

      return {
        ...c,
        status: allCleared ? 'Cleared' : hasHold ? 'Hold' : 'Pending',
        signatories: updatedSignatories,
        remarks: remarks || c.remarks,
        clearanceDate: allCleared ? new Date().toISOString() : null,
      };
    }
    return c;
  });
  clearanceListeners.forEach((fn) => fn(liveClearances));
  return liveClearances.find((c) => c.id === clearanceId || c.cadetNumber === clearanceId);
}

/**
 * 18. INTERIM EVALUATION & ASSESSMENT STORE (Gate 13)
 * Saves generated Assessment records so Cashier POS can search them.
 */
export function addAssessment(newAssessmentData) {
  const newId = newAssessmentData.id || `asm-${Date.now()}`;
  const asmNumber = newAssessmentData.assessmentNumber || `ASM-2024-${String(Math.floor(10000 + Math.random() * 90000))}`;
  
  const savedAssessment = {
    id: newId,
    assessmentNumber: asmNumber,
    cadetNumber: newAssessmentData.cadetNumber || 'SCMBT-2024-0891',
    cadetName: newAssessmentData.cadetName || 'Juan Santos Dela Cruz',
    program: newAssessmentData.program || 'BS Marine Transportation (BSMT)',
    academicYear: newAssessmentData.academicYear || 'AY 2024–2025',
    semester: newAssessmentData.semester || '2nd Semester',
    sectionCode: newAssessmentData.sectionCode || 'BSMT 1-Alpha',
    totalUnits: Number(newAssessmentData.totalUnits ?? 26.0),
    tuitionFee: Number(newAssessmentData.tuitionFee ?? 16900.0),
    laboratoryFee: Number(newAssessmentData.laboratoryFee ?? 7200.0),
    miscellaneousFees: Number(newAssessmentData.miscellaneousFees ?? 4650.0),
    installmentCharge: Number(newAssessmentData.installmentCharge ?? 0),
    totalAssessment: Number(newAssessmentData.totalAssessment ?? 28750.0),
    paymentPlan: newAssessmentData.paymentPlan || 'Cash', // 'Cash' | 'Installment'
    paidAmount: Number(newAssessmentData.paidAmount ?? 0),
    balance: Number(newAssessmentData.balance ?? newAssessmentData.totalAssessment ?? 28750.0),
    status: newAssessmentData.status || 'Pending Payment',
    assessmentDate: new Date().toISOString(),
    scheduleOfPayments: Array.isArray(newAssessmentData.scheduleOfPayments)
      ? newAssessmentData.scheduleOfPayments
      : [
          { term: 'Full Cash Payment', dueDate: new Date().toISOString().split('T')[0], amount: Number(newAssessmentData.totalAssessment ?? 0), status: 'Unpaid' },
        ],
    selectedSubjects: newAssessmentData.selectedSubjects || [],
    assignedSections: newAssessmentData.assignedSections || [],
  };

  liveAssessments = [savedAssessment, ...liveAssessments];
  assessmentListeners.forEach((fn) => fn(liveAssessments));
  return savedAssessment;
}

/**
 * 19. CASHIER RECEIPT SERIES STORE (Gate 14A)
 */
let liveReceiptSeries = [...receiptSeries];
const receiptSeriesListeners = new Set();

export function getReceiptSeries() {
  return [...liveReceiptSeries];
}

export function subscribeReceiptSeries(callback) {
  receiptSeriesListeners.add(callback);
  return () => receiptSeriesListeners.delete(callback);
}

export function assignReceiptSeries(seriesData) {
  const startNum = parseInt(seriesData.startNumber, 10) || 10001;
  const endNum = parseInt(seriesData.endNumber, 10) || (startNum + 9999);
  const prefix = (seriesData.seriesPrefix || 'OR-2024-').trim();
  const cashierName = (seriesData.cashierName || 'Lourdes Bautista (Cashier)').trim();

  const newSeries = {
    id: seriesData.id || `rs-${Date.now()}`,
    seriesPrefix: prefix,
    startNumber: startNum,
    endNumber: endNum,
    currentNumber: startNum,
    cashierId: seriesData.cashierId || 'usr-cashier-01',
    cashierName,
    status: 'Active',
    allocatedDate: new Date().toISOString().split('T')[0],
    notes: seriesData.notes || 'Allocated Official Receipt booklet.',
  };

  liveReceiptSeries = [newSeries, ...liveReceiptSeries];
  receiptSeriesListeners.forEach((fn) => fn(liveReceiptSeries));
  return newSeries;
}

export function consumeNextReceiptNumber(cashierId = 'usr-cashier-01') {
  let activeSeries = liveReceiptSeries.find(
    (s) => s.status === 'Active' && (!cashierId || s.cashierId === cashierId)
  ) || liveReceiptSeries[0];

  if (!activeSeries) {
    activeSeries = {
      id: 'rs-fallback',
      seriesPrefix: 'OR-2024-',
      startNumber: 10001,
      endNumber: 99999,
      currentNumber: 14129,
      cashierName: 'Lourdes Bautista (Cashier)',
      status: 'Active',
    };
    liveReceiptSeries.push(activeSeries);
  }

  const issuedNum = activeSeries.currentNumber;
  const receiptNumber = `${activeSeries.seriesPrefix}${String(issuedNum).padStart(6, '0')}`;

  // Increment current number
  activeSeries.currentNumber += 1;
  if (activeSeries.currentNumber > activeSeries.endNumber) {
    activeSeries.status = 'Exhausted';
  }

  receiptSeriesListeners.forEach((fn) => fn(liveReceiptSeries));
  return { receiptNumber, seriesId: activeSeries.id, cashierName: activeSeries.cashierName };
}

/**
 * 20. CASHIER REGISTER POS & OFFICIAL RECEIPTS (Gate 14B)
 * Records payments, consumes receipts, updates assessments, and unlocks Exam Permits.
 */
let liveOfficialReceipts = [...officialReceipts];
const officialReceiptListeners = new Set();

export function getOfficialReceipts() {
  return [...liveOfficialReceipts];
}

export function subscribeOfficialReceipts(callback) {
  officialReceiptListeners.add(callback);
  return () => officialReceiptListeners.delete(callback);
}

export function postPaymentAndIssueReceipt(paymentData) {
  const cadetNum = paymentData.cadetNumber || 'SCMBT-2024-0891';
  const cadetName = paymentData.cadetName || 'Juan Santos Dela Cruz';
  const amountPaid = Number(paymentData.amountPaid || 10000.0);
  const paymentMode = paymentData.paymentMode || 'Cash';
  const paymentPurpose = paymentData.paymentPurpose || 'Downpayment (AY 2024–2025 2nd Semester)';
  const assessmentId = paymentData.assessmentId || 'asm-2024-00891';

  // Consume next pre-numbered receipt from active receipt series
  const { receiptNumber, seriesId, cashierName } = consumeNextReceiptNumber(paymentData.cashierId);

  const newReceipt = {
    id: `or-${Date.now()}`,
    receiptNumber,
    receiptSeriesId: seriesId,
    cadetNumber: cadetNum,
    cadetName,
    assessmentId,
    assessmentNumber: paymentData.assessmentNumber || 'ASM-2024-00891',
    program: paymentData.program || 'BS Marine Transportation (BSMT)',
    paymentDate: new Date().toISOString(),
    amountPaid,
    paymentMode,
    paymentPurpose,
    cashierId: paymentData.cashierId || 'usr-cashier-01',
    cashierName,
    status: 'Valid',
    examPermitIssued: true, // UNLOCK EXAM PERMIT UPON PAYMENT POSTING
    examPermitStatus: 'Eligible to Print',
    transactionHash: `TX-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
  };

  liveOfficialReceipts = [newReceipt, ...liveOfficialReceipts];

  // Update matching assessment record
  let updatedAssessment = null;
  liveAssessments = liveAssessments.map((asm) => {
    if (asm.id === assessmentId || asm.cadetNumber === cadetNum || asm.assessmentNumber === paymentData.assessmentNumber) {
      const newPaid = Number(asm.paidAmount || 0) + amountPaid;
      const newBal = Math.max(0, Number(asm.totalAssessment || 0) - newPaid);
      updatedAssessment = {
        ...asm,
        paidAmount: newPaid,
        balance: newBal,
        status: newBal <= 0 ? 'Fully Paid' : 'Partially Paid',
        examPermitStatus: 'Eligible to Print',
      };
      return updatedAssessment;
    }
    return asm;
  });

  // Also update Juan Dela Cruz mock object if matching
  if (cadetNum === CADET_JUAN_DELA_CRUZ.cadetNumber) {
    CADET_JUAN_DELA_CRUZ.assessmentStatus = updatedAssessment?.status || 'Partially Paid';
    CADET_JUAN_DELA_CRUZ.examPermitStatus = 'Eligible to Print (Receipt Verified)';
  }

  officialReceiptListeners.forEach((fn) => fn(liveOfficialReceipts));
  assessmentListeners.forEach((fn) => fn(liveAssessments));

  return { receipt: newReceipt, assessment: updatedAssessment };
}

/**
 * 21. REGISTRAR ENROLLMENT CONFIRMATION & COE (Gate 15)
 */
const initialEnrolledCadets = [
  {
    id: 'enr-2024-0891',
    cadetNumber: 'SCMBT-2024-0891',
    fullName: 'Juan Santos Dela Cruz',
    program: 'BS Marine Transportation (BSMT)',
    yearLevel: 'First Year (1st Year)',
    semester: '2nd Semester',
    academicYear: 'AY 2024–2025',
    sectionCode: 'BSMT 1-Alpha',
    totalUnits: 26.0,
    assessmentStatus: 'Partially Paid',
    latestReceiptNo: 'OR-2024-014128',
    amountPaid: 10000.0,
    enrollmentStatus: 'Pending Confirmation', // 'Pending Confirmation' | 'Officially Enrolled'
    confirmedDate: null,
    coeNumber: null,
    subjects: [
      { code: 'NAV 102', title: 'Terrestrial Navigation 2', units: 5.0, schedule: 'MWF 08:00 - 10:00', room: 'Simulator Hall B', instructor: 'Capt. E. Morales, MM' },
      { code: 'SEAM 102', title: 'Cargo Handling & Stowage 1', units: 4.0, schedule: 'MWF 10:00 - 12:00', room: 'Hall A-102', instructor: 'Chief Officer R. Diaz' },
      { code: 'MET 101', title: 'Marine Meteorology & Oceanography', units: 3.0, schedule: 'TTh 08:00 - 09:30', room: 'Sim Hall B', instructor: 'Engr. D. Ramos' },
      { code: 'MATH 102', title: 'Solid Mensuration & Navigation Geometry', units: 3.0, schedule: 'TTh 10:00 - 11:30', room: 'Hall B-201', instructor: 'Prof. L. Santos' },
      { code: 'ENG 102', title: 'Maritime Communications (SMCP)', units: 3.0, schedule: 'TTh 13:00 - 14:30', room: 'Language Lab', instructor: 'Dr. C. Navarro' },
      { code: 'SAFETY 101', title: 'Basic Safety Training (BST) & Survival Craft', units: 3.0, schedule: 'Sat 08:00 - 12:00', room: 'Boat Hall', instructor: 'Capt. A. Tolentino' },
    ],
  },
  {
    id: 'enr-2024-0105',
    cadetNumber: 'SCMBT-2024-0105',
    fullName: 'Mateo Gabriel Rossi',
    program: 'BS Marine Transportation (BSMT)',
    yearLevel: 'First Year (1st Year)',
    semester: '2nd Semester',
    academicYear: 'AY 2024–2025',
    sectionCode: 'BSMT 1-Bravo',
    totalUnits: 25.0,
    assessmentStatus: 'Pending Payment',
    latestReceiptNo: null,
    amountPaid: 0,
    enrollmentStatus: 'Hold (Clearance & Assessment Incomplete)',
    confirmedDate: null,
    coeNumber: null,
    subjects: [],
  },
];

let liveEnrolledCadets = [...initialEnrolledCadets];
const enrolledCadetsListeners = new Set();

export function getEnrolledCadets() {
  return [...liveEnrolledCadets];
}

export function subscribeEnrolledCadets(callback) {
  enrolledCadetsListeners.add(callback);
  return () => enrolledCadetsListeners.delete(callback);
}

export function confirmEnrollment(cadetNumber, coeData = {}) {
  const coeNumber = coeData.coeNumber || `COE-2024-${cadetNumber.replace(/[^0-9]/g, '')}`;
  const now = new Date().toISOString();

  liveEnrolledCadets = liveEnrolledCadets.map((c) => {
    if (c.cadetNumber === cadetNumber) {
      return {
        ...c,
        enrollmentStatus: 'Officially Enrolled',
        confirmedDate: now,
        coeNumber,
        registrarOfficer: 'Atty. Francisca Morales (Registrar)',
        ...coeData,
      };
    }
    return c;
  });

  if (cadetNumber === CADET_JUAN_DELA_CRUZ.cadetNumber) {
    CADET_JUAN_DELA_CRUZ.certificateOfEnrollmentStatus = `Validated & Signed (COE #${coeNumber})`;
  }

  enrolledCadetsListeners.forEach((fn) => fn(liveEnrolledCadets));
  return liveEnrolledCadets.find((c) => c.cadetNumber === cadetNumber);
}

/**
 * 18. V3 EVALUATOR SUBJECT RECOMMENDATIONS -> REGISTRAR CONFIRMATION STORE
 * Synthetic in-memory workflow store until Prompt 03 Supabase persistence.
 * Enforces Evaluator = Recommend only; Registrar = Validate & Confirm; Portal = Read-Only.
 */
let liveSubjectRecommendations = [
  {
    id: 'rec-2024-0891',
    studentNumber: 'SCMBT-2024-0891',
    studentName: 'Juan Santos Dela Cruz',
    studentTrackClassification: 'Maritime Cadet',
    program: 'BS Marine Transportation (BSMT)',
    academicYear: 'AY 2024–2025',
    semester: '2nd Semester',
    recommendedBy: 'Atty. V. Alba (Evaluator)',
    recommendedAt: '2024-11-26T09:15:00Z',
    status: 'recommended', // 'recommended' | 'confirmed' | 'returned'
    confirmedBy: null,
    confirmedAt: null,
    returnReason: null,
    totalUnits: 7.0,
    subjects: [
      { code: 'NAV 102', title: 'Terrestrial Navigation 2 (Coastal & Electronic)', sectionCode: '1-Alpha', schedule: 'MWF 08:00–09:30 • Bridge Sim 1', units: 4.0 },
      { code: 'SEAM 102', title: 'Cargo Handling & Stowage 1', sectionCode: '1-Alpha', schedule: 'TTh 10:00–11:30 • Rm 204', units: 3.0 },
    ],
  },
];
const recommendationListeners = new Set();

export function getSubjectRecommendations() {
  return [...liveSubjectRecommendations];
}

export function subscribeSubjectRecommendations(callback) {
  recommendationListeners.add(callback);
  return () => recommendationListeners.delete(callback);
}

export function submitSubjectRecommendation(recData) {
  const rec = {
    id: `rec-${Date.now()}`,
    studentNumber: recData.studentNumber || CADET_JUAN_DELA_CRUZ.studentNumber,
    studentName: recData.studentName || CADET_JUAN_DELA_CRUZ.fullName,
    studentTrackClassification: recData.studentTrackClassification || 'Maritime Cadet',
    program: recData.program || CADET_JUAN_DELA_CRUZ.program,
    academicYear: recData.academicYear || 'AY 2024–2025',
    semester: recData.semester || '2nd Semester',
    recommendedBy: recData.recommendedBy || 'Atty. V. Alba (Evaluator)',
    recommendedAt: new Date().toISOString(),
    status: 'recommended',
    confirmedBy: null,
    confirmedAt: null,
    returnReason: null,
    totalUnits: Number(recData.totalUnits || 0),
    subjects: Array.isArray(recData.subjects) ? recData.subjects : [],
  };
  liveSubjectRecommendations = [
    rec,
    ...liveSubjectRecommendations.filter((r) => r.studentNumber !== rec.studentNumber || r.status === 'confirmed'),
  ];
  recommendationListeners.forEach((fn) => fn(liveSubjectRecommendations));
  return rec;
}

export function confirmSubjectRecommendation(recId, confirmedBy = 'Atty. F. Morales (Registrar)') {
  const now = new Date().toISOString();
  let target = null;
  liveSubjectRecommendations = liveSubjectRecommendations.map((r) => {
    if (r.id === recId) {
      target = {
        ...r,
        status: 'confirmed',
        confirmedBy,
        confirmedAt: now,
        returnReason: null,
      };
      return target;
    }
    return r;
  });

  if (target) {
    liveEnrolledCadets = liveEnrolledCadets.map((c) => {
      if (c.cadetNumber === target.studentNumber) {
        return {
          ...c,
          totalUnits: target.totalUnits,
          subjects: target.subjects.map((s) => ({
            code: s.code,
            title: s.title,
            units: s.units,
            schedule: s.schedule || 'TBA',
            sectionCode: s.sectionCode || c.sectionCode,
          })),
        };
      }
      return c;
    });
    enrolledCadetsListeners.forEach((fn) => fn(liveEnrolledCadets));
  }

  recommendationListeners.forEach((fn) => fn(liveSubjectRecommendations));
  return target;
}

export function returnSubjectRecommendation(recId, reason = 'Schedule or unit revision required') {
  let target = null;
  liveSubjectRecommendations = liveSubjectRecommendations.map((r) => {
    if (r.id === recId) {
      target = {
        ...r,
        status: 'returned',
        returnReason: reason,
      };
      return target;
    }
    return r;
  });
  recommendationListeners.forEach((fn) => fn(liveSubjectRecommendations));
  return target;
}

/**
 * 19. V3 PORTAL SELF-SERVICE SYNTHETIC STORES (Student & Applicant)
 * Clearly synthetic until Prompt 03 Supabase persistence and Prompt 04 payment gateway.
 */
let liveEnrollmentRequests = [
  {
    id: 'enr-req-2024-001',
    studentNumber: 'SCMBT-2024-0891',
    termLabel: 'AY 2024–2025 • 2nd Semester',
    status: 'Processed — Cleared for Evaluation',
    submittedAt: '2024-11-20',
    remarks: 'Continuing BSMT student requesting 2nd Semester enrollment.',
  },
];
const enrollmentRequestListeners = new Set();

export function getEnrollmentRequests() {
  return [...liveEnrollmentRequests];
}
export function subscribeEnrollmentRequests(callback) {
  enrollmentRequestListeners.add(callback);
  return () => enrollmentRequestListeners.delete(callback);
}
export function submitEnrollmentRequest({ studentNumber = 'SCMBT-2024-0891', termLabel, remarks = '' }) {
  const entry = {
    id: `enr-req-${Date.now()}`,
    studentNumber,
    termLabel: termLabel || 'AY 2025–2026 • 1st Semester',
    status: 'Submitted (Pending Registrar Review)',
    submittedAt: new Date().toISOString().slice(0, 10),
    remarks: remarks.trim() || 'Student enrollment request submitted via portal.',
  };
  liveEnrollmentRequests = [entry, ...liveEnrollmentRequests];
  enrollmentRequestListeners.forEach((fn) => fn(liveEnrollmentRequests));
  return entry;
}

let liveTranscriptRequests = [
  {
    id: 'tr-2024-0014',
    studentNumber: 'SCMBT-2024-0891',
    documentType: 'Official Transcript of Records (TOR)',
    purpose: 'Maritime Scholarship Renewal',
    requestedAt: '2024-11-18',
    status: 'In Review (Registrar)',
    releaseChannel: 'Configurable Institutional Release Channel (Pending D-05)',
  },
];
const transcriptRequestListeners = new Set();

export function getTranscriptRequests() {
  return [...liveTranscriptRequests];
}
export function subscribeTranscriptRequests(callback) {
  transcriptRequestListeners.add(callback);
  return () => transcriptRequestListeners.delete(callback);
}
export function submitTranscriptRequest({ studentNumber = 'SCMBT-2024-0891', purpose, remarks = '' }) {
  const entry = {
    id: `tr-${Date.now().toString().slice(-6)}`,
    studentNumber,
    documentType: 'Official Transcript of Records (TOR)',
    purpose: purpose || 'Academic / Employment Reference',
    remarks: remarks.trim(),
    requestedAt: new Date().toISOString().slice(0, 10),
    status: 'Submitted (Pending Registrar Processing)',
    releaseChannel: 'Configurable Institutional Release Channel (Pending D-05)',
  };
  liveTranscriptRequests = [entry, ...liveTranscriptRequests];
  transcriptRequestListeners.forEach((fn) => fn(liveTranscriptRequests));
  return entry;
}

let livePromissoryNotes = [
  {
    id: 'pn-2024-0009',
    studentNumber: 'SCMBT-2024-0891',
    examPeriod: 'Prelim Examination',
    requestedAmount: 4500.0,
    submittedAt: '2024-11-22',
    status: 'Submitted (Policy-Driven Evaluation Pending D-04)',
    reason: 'Awaiting family maritime remittance.',
  },
];
const pnListeners = new Set();

export function getPromissoryNoteRequests() {
  return [...livePromissoryNotes];
}
export function subscribePromissoryNoteRequests(callback) {
  pnListeners.add(callback);
  return () => pnListeners.delete(callback);
}
export function submitPromissoryNoteRequest({ studentNumber = 'SCMBT-2024-0891', examPeriod, requestedAmount, reason }) {
  const entry = {
    id: `pn-${Date.now().toString().slice(-6)}`,
    studentNumber,
    examPeriod: examPeriod || 'Midterm Examination',
    requestedAmount: Number(requestedAmount || 0),
    submittedAt: new Date().toISOString().slice(0, 10),
    status: 'Submitted (Policy-Driven Evaluation Pending D-04)',
    reason: (reason || '').trim(),
  };
  livePromissoryNotes = [entry, ...livePromissoryNotes];
  pnListeners.forEach((fn) => fn(livePromissoryNotes));
  return entry;
}

let liveBiodataCorrections = [];
const correctionListeners = new Set();

export function getBiodataCorrectionRequests() {
  return [...liveBiodataCorrections];
}
export function subscribeBiodataCorrectionRequests(callback) {
  correctionListeners.add(callback);
  return () => correctionListeners.delete(callback);
}
export function submitBiodataCorrectionRequest({ studentNumber = 'SCMBT-2024-0891', fieldName, requestedValue, reason }) {
  const entry = {
    id: `cor-${Date.now().toString().slice(-6)}`,
    studentNumber,
    fieldName,
    requestedValue,
    reason,
    submittedAt: new Date().toISOString().slice(0, 10),
    status: 'Pending Registrar Review',
  };
  liveBiodataCorrections = [entry, ...liveBiodataCorrections];
  correctionListeners.forEach((fn) => fn(liveBiodataCorrections));
  return entry;
}

export const PORTAL_APPLICANT_PROFILE = {
  accountId: 'usr-applicant-2026-0142',
  applicantNumber: 'APP-2026-0142',
  fullName: 'Alex M. Rivera',
  email: 'alex.rivera@applicant.scmbt.local',
  intendedProgram: 'BS Marine Transportation (BSMT)',
  intendedTrackClassification: 'Maritime Cadet',
  admissionTerm: 'AY 2025–2026 • 1st Semester',
  applicationStatus: 'Requirements Verified — Ready for Enrollment Confirmation',
  accountConversionNote: 'Same authenticated account converts to Student upon Registrar confirmation (F85).',
  physicalExamStatus: 'Fit for Maritime Program (Clinic Cleared)',
  examOutcome: {
    status: 'Released — Passed',
    examTitle: 'SCMBT Institutional Freshman Entrance Examination',
    attemptNumber: 1,
    releasedAt: '2025-05-12',
    overallStanding: 'Qualified for Program Evaluation',
    referralRequired: false,
  },
  aptitudeAppointment: {
    status: 'Completed — Released Disposition: Qualified',
    scheduledDate: '2025-05-18 • 09:00 AM',
    venue: 'Guidance Testing Room B, Main Campus',
    note: 'Internal psychometric narratives remain strictly confidential to Guidance/RPM.',
  },
  confirmedSubjects: [
    { code: 'NAV 101', title: 'Terrestrial Navigation 1', sectionCode: 'BSMT 1-Alpha', schedule: 'MWF 08:00–09:30 • Bridge Sim 1', units: 4.0 },
    { code: 'SEAM 101', title: 'Ships, Ship Routines & Construction', sectionCode: 'BSMT 1-Alpha', schedule: 'TTh 09:00–10:30 • Rm 104', units: 3.0 },
    { code: 'MATH 101', title: 'College Mathematics & Spherical Trigonometry', sectionCode: 'BSMT 1-Alpha', schedule: 'MWF 10:00–11:00 • Rm 201', units: 3.0 },
    { code: 'ENG 101', title: 'Technical Maritime English', sectionCode: 'BSMT 1-Alpha', schedule: 'TTh 13:00–14:30 • Rm 108', units: 3.0 },
  ],
  assessment: {
    assessmentNumber: 'ASM-2025-APP-0142',
    academicYear: 'AY 2025–2026',
    semester: '1st Semester',
    totalUnits: 13.0,
    tuitionFee: 8450.0,
    laboratoryFee: 4700.0,
    miscellaneousFees: 4650.0,
    installmentCharge: 500.0,
    totalAssessment: 18300.0,
    paidAmount: 5500.0,
    balance: 12800.0,
    status: 'Partially Paid',
  },
  paymentHistory: [
    {
      receiptNumber: 'OR-2025-004210',
      date: '2025-05-24',
      channel: 'Cashier Window 1',
      referenceNo: 'CSH-2025-004210',
      amount: 5500.0,
      status: 'Verified & Released',
    },
  ],
};

let liveApplicantRequirements = [
  { code: 'sf9', label: 'High School Card (SF 9)', required: true, status: 'Verified', submitted: true },
  { code: 'psa', label: 'Original Birth Certificate (PSA)', required: true, status: 'Verified', submitted: true },
  { code: 'good_moral', label: 'Good Moral Certificate', required: true, status: 'Submitted', submitted: true },
  { code: 'id_photo', label: 'ID Picture (1x1 or 2x2)', required: true, status: 'Verified', submitted: true },
  { code: 'medical', label: 'Medical Certificate (DOH / MARINA)', required: true, status: 'Pending Upload', submitted: false },
];
const applicantReqListeners = new Set();

export function getApplicantRequirements() {
  return [...liveApplicantRequirements];
}
export function subscribeApplicantRequirements(callback) {
  applicantReqListeners.add(callback);
  return () => applicantReqListeners.delete(callback);
}
export function uploadApplicantRequirement(code) {
  liveApplicantRequirements = liveApplicantRequirements.map((r) =>
    r.code === code ? { ...r, submitted: true, status: 'Submitted (Pending Registrar Verification)' } : r
  );
  applicantReqListeners.forEach((fn) => fn(liveApplicantRequirements));
  return liveApplicantRequirements;
}

export const PUBLISHED_CURRICULA_CATALOG = [
  {
    code: 'BSMT-CHED-2024',
    program: 'BS Marine Transportation (BSMT)',
    classification: 'Maritime Cadet',
    version: '2024 Revision • Published',
    subjects: [
      { year: 1, term: 1, code: 'NAV 101', title: 'Terrestrial Navigation 1', lec: 3, lab: 1, req: '—' },
      { year: 1, term: 1, code: 'SEAM 101', title: 'Ships, Ship Routines & Construction', lec: 3, lab: 0, req: '—' },
      { year: 1, term: 1, code: 'MATH 101', title: 'College Mathematics & Spherical Trigonometry', lec: 3, lab: 0, req: '—' },
      { year: 1, term: 1, code: 'ENG 101', title: 'Technical Maritime English', lec: 3, lab: 0, req: '—' },
      { year: 1, term: 2, code: 'MET 101', title: 'Marine Meteorology & Oceanography', lec: 3, lab: 0, req: '—' },
      { year: 1, term: 2, code: 'SAFETY 101', title: 'Basic Safety Training (BST) & Survival Craft', lec: 2, lab: 1, req: '—' },
      { year: 1, term: 2, code: 'NAV 102', title: 'Terrestrial Navigation 2 (Coastal & Electronic)', lec: 3, lab: 1, req: 'NAV 101' },
      { year: 1, term: 2, code: 'SEAM 102', title: 'Cargo Handling & Stowage 1', lec: 3, lab: 0, req: 'SEAM 101' },
    ],
  },
  {
    code: 'BSMARE-CHED-2024',
    program: 'BS Marine Engineering (BSMarE)',
    classification: 'Maritime Cadet',
    version: '2024 Revision • Published',
    subjects: [
      { year: 1, term: 1, code: 'MECH 101', title: 'Marine Engineering Thermodynamics 1', lec: 3, lab: 1, req: '—' },
      { year: 1, term: 1, code: 'ELECT 101', title: 'Marine Electrotechnology Basics', lec: 2, lab: 1, req: '—' },
      { year: 1, term: 2, code: 'MACH 102', title: 'Auxiliary Machinery 1', lec: 3, lab: 1, req: 'MECH 101' },
    ],
  },
];







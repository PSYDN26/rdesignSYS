# NAVIS V3 screen matrix

87 logical features, not routed page counts. F01–F78 retain previous IDs; F79–F87 are extensions. S = system. Staff assignments not explicitly confirmed remain proposed. All access is scoped; approval authority TBD unless approved. No portal access to operational pages. Source: supplied architecture report and V2 matrix; not a current repository audit.

| ID | Module | Feature | Staff operation / system | Staff read-only | Portal action | Portal product / scope | Source / target status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F01 | Admission | Applicant registration | REG:review | — | APP:submit | Application status | New |
| F02 | Admission | Biodata | REG:review | — | APP:edit own,STU:request correction | Own profile | Profile |
| F03 | Admission | Document submission | REG:review | — | APP:upload,STU:upload requested | Own document status | Profile extension |
| F04 | Admission | Exam setup | GDN | — | — | None | Gate 1 |
| F05 | Admission | Question bank | GDN | — | — | None | Gate 1 |
| F06 | Admission | Exam revision publishing | GDN | — | — | None | Gate 1 |
| F07 | Admission | Entrance exam | GDN:administer | — | APP:take | Own exam status | Gate 2 |
| F08 | Admission | Exam results | S | GDN,EVL | APP:view | Released own result | Gate 2 extension |
| F09 | Admission | Referral slip | GDN,S | — | APP:view/print | Own referral slip | Gate 3 |
| F10 | Admission | Aptitude scheduling | GDN | — | APP:view | Own appointment | Gate 4 |
| F11 | Admission | Aptitude encoding | GDN | — | APP:view | Released disposition only | Gate 4 |
| F12 | Admission | Faculty result release | GDN | PROF | — | Released eligibility only | Gate 4 |
| F13 | Admission | Legacy migration | GDN | EVP,REG:status | — | Migration status | Gate 5 |
| F14 | Admission | Requirements evaluation | REG | EVL | APP:view | Acceptance status | New |
| F15 | Admission | Physical examination | CLN | REG:eligibility only | APP:view,STU:view | Own clearance status | New |
| F16 | Enrollment | Authentication | IT:account support | — | APP:sign in,STU:sign in | Own session | New |
| F17 | Enrollment | Parallel clearance | LIB,ACC,SA,LAB,REG | EVL | STU:view | Own office statuses | Gate 12 |
| F18 | Enrollment | Clearance consolidation | REG,S | EVL | STU:view | Own clearance result | Gate 12 extension |
| F19 | Enrollment | Grades evaluation | EVL | REG,DN | STU:view | Released evaluation status | Gate 13 tab 1 |
| F20 | Enrollment | Subject eligibility | EVL,S | REG | APP:view,STU:view | Released eligible subjects | Gate 13 tab 2 |
| F21 | Enrollment | Subject loading | EVL:recommend,REG:confirm | DN | APP:view,STU:view | Confirmed subjects only | Gate 13 tab 2 |
| F22 | Enrollment | Section assignment | EVL:recommend,REG:confirm | DN,PROF | APP:view,STU:view | Confirmed section | Gate 13 tab 2 |
| F23 | Enrollment | Schedule conflict checking | S | EVL,REG | APP:view,STU:view | Confirmed schedule | Gate 13 tab 2 |
| F24 | Enrollment | Assessment | ACC,S | EVL,REG,CSH | APP:view/pay,STU:view/pay | Issued assessment | Gate 13 tab 3 |
| F25 | Enrollment | Enrollment confirmation | REG | EVL | APP:view,STU:view | Enrollment status | Gate 15 |
| F26 | Enrollment | COR generation | REG,S | — | STU:view/print | Issued COR | Gate 15 adaptation |
| F27 | Enrollment | LMS account provisioning | IT,S | — | STU:view | Provisioning status | New |
| F28 | Enrollment | LMS subject listing | IT,S | REG,PROF | STU:view | Own LMS subjects | New |
| F29 | Enrollment | School ID | SA | REG | STU:view | Own ID status | New |
| F30 | Configuration | Subject classification | REG | DN,ACC | — | — | Gate 7 extension |
| F31 | Configuration | Subject master list | REG | DN,EVL,ACC,PROF | — | — | Gate 7 |
| F32 | Configuration | Subject requisites | REG | DN,EVL,PROF | — | — | Gate 7 |
| F33 | Configuration | Curriculum builder | REG | DN,EVL,PROF | — | — | Gate 8 |
| F34 | Configuration | Pass/fail criteria | DN | REG,EVL,PROF | — | — | New |
| F35 | Configuration | Curriculum approval | EVP:approve | REG,DN,EVL,PROF | — | — | New |
| F36 | Configuration | Enrollment run | REG | EVL,DN | — | — | Gate 9 |
| F37 | Configuration | Offered subjects | REG | EVL,DN,PROF | — | — | Gate 9 |
| F38 | Configuration | Section setup | REG | EVL,DN,PROF | — | — | Gate 10 |
| F39 | Configuration | Preferential slots | REG | EVL,DN | — | — | Gate 10 |
| F40 | Configuration | Enrollment dates | REG | ACC,DN | APP:view,STU:view | Published schedule | Gate 9 |
| F41 | Configuration | Tuition fees | ACC | REG | — | — | Gate 11 |
| F42 | Configuration | LEC/LAB classification rates | ACC | REG | — | — | Gate 11 extension |
| F43 | Configuration | Other charges | ACC | REG | — | — | Gate 11 extension |
| F44 | Configuration | Installments | ACC | REG,CSH | — | — | Gate 11 |
| F45 | Finance | Update charges | ACC | — | STU:view | Own posted charges | New |
| F46 | Finance | Statement of dues | ACC,S | CSH | STU:view | Own issued statement | New |
| F47 | Finance | Student account search | CSH | ACC | — | — | Gate 14B extension |
| F48 | Finance | Payment collection | CSH | ACC,REG:status | APP:pay,STU:pay | Own payment status | Gate 14B + gateway |
| F49 | Finance | Receipt series | ACC,CSH:assigned scope | — | — | — | Gate 14A |
| F50 | Finance | Official receipt issuance | CSH,S | ACC | APP:view/print,STU:view/print | Issued receipt | Gate 14B |
| F51 | Finance | Receipt release | CSH | ACC | APP:view,STU:view | Release status | Gate 14B extension |
| F52 | Finance | Promissory note request | ACC:receive | — | STU:request | Own request | New |
| F53 | Finance | Promissory note evaluation | ACC | — | STU:view | Own decision | New |
| F54 | Finance | Exam permit criteria | ACC | — | — | — | New |
| F55 | Finance | Exam permit issuance | ACC,S | — | STU:view/print | Own issued permit | New |
| F56 | Finance | Exam permit verification | PROF | — | STU:view | Own verification status | New |
| F57 | Finance | Financial history | — | ACC,CSH | APP:view,STU:view | Own payment history | New |
| F58 | Finance | Payment correction | ACC,CSH:request | — | APP:view,STU:view | Own corrected result | New |
| F59 | Grading | Faculty roster | — | PROF,REG,EVL | — | — | Gate 6 |
| F60 | Grading | Grading period setup | DN | REG,PROF | — | — | New |
| F61 | Grading | Grade composition | PROF | DN | — | — | New |
| F62 | Grading | Submission deadline & window control (`CR-003`) | REG (deadlines, auto/manual lock, unlock, late auth — individual & bulk; no grade edits) | PROF (view active window) | — | — | New (`Registrar Grade Submission Control`) |
| F63 | Grading | Grade encoding (`CR-003`) | PROF (exclusive while window open/late-authorized) | DN,REG (read-only summary; cannot edit grades) | — | — | New |
| F64 | Grading | Grade template export | PROF | — | — | — | New |
| F65 | Grading | Batch grade import (`CR-003`) | PROF (exclusive while window open/late-authorized) | DN | — | — | New |
| F66 | Grading | Conditional grades (`CR-003`) | PROF (exclusive while window open/late-authorized) | DN,REG (read-only) | STU:view | Published condition only | New |
| F67 | Grading | Grade submission & publishing (`CR-003`) | PROF (submit before deadline / publish verified grades) | DN,REG (read-only status) | STU:view | Published grades only | New |
| F68 | Grading | Published grade viewer | — | DN,REG,EVL | STU:view | Own published grades | New |
| F69 | Grading | Grade revision & window control audit history (`CR-003`) | PROF (grade revisions), REG (window control log) | DN,REG,PROF | STU:view | Current published grade only | New |
| F70 | System | User management | IT | EVP | — | — | Settings extension |
| F71 | System | Role and permission management | IT | EVP | — | — | Settings extension |
| F72 | System | Configuration manager | Authorized policy owner | IT | — | — | New |
| F73 | System | Configuration history | — | IT,authorized policy owner | — | — | New |
| F74 | System | Approval inbox | Assigned approver | — | — | — | New |
| F75 | System | Audit trail | — | IT,EVP:authorized scope | — | — | New |
| F76 | System | Executive dashboard | — | EVP | — | — | Home replacement |
| F77 | System | Navigation configuration | IT | — | — | — | Settings extension |
| F78 | System | Profile and preferences | All authenticated users | — | APP:edit preferences,STU:edit preferences | Own preferences | Profile extension |
| F79 | Enrollment | Enrollment request | REG:process | EVL | STU:request/view | Own request status | New |
| F80 | Academic records | Transcript-style academic record | — | REG,DN:authorized scope | STU:view | Own published academic record; no print action | New |
| F81 | Academic records | Official transcript request | REG:process | — | STU:request/view | Own request status | New |
| F82 | Academic records | Official transcript issuance | REG:issue | — | STU:view status | Official document via approved release channel | New |
| F83 | Academic records | Curriculum viewer | — | REG,DN,EVL,PROF | APP:view,STU:view | Published program or assigned curriculum | New |
| F84 | Academic records | Curriculum progress | — | REG,EVL,DN | STU:view | Own published progress | New |
| F85 | Enrollment | Applicant account conversion | REG:confirm,S | — | APP:view | Same account becomes Student | Gate 15 extension |
| F86 | Finance | Online checkout | S | ACC:status | APP:pay,STU:pay | Own checkout status | New |
| F87 | Finance | Gateway reconciliation | ACC,S | CSH:authorized scope | APP:view,STU:view | Own verified payment status | New |

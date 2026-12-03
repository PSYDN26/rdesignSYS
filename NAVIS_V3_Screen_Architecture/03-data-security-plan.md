# Data and security changes

Use existing 62-table migration baseline only after inspection. Names below are logical targets, not instructions to create duplicates. R = relational; H = relational plus JSONB; J = versioned JSONB configuration. Use UUID references, timestamptz events, numeric money and grades. Keep identity and authorization relational.

| Entity / change | Type | Typed data | JSONB / handling |
|---|---|---|---|
| Auth identity / institutional user | R | auth user ID, person ID, status | Preserve same account |
| Role assignments | R | user, role, scope, active dates | Migrate cadet to student; applicant role separate |
| Applications / students | H | person, application, student ID, status | custom profile fields; do not duplicate identity |
| Enrollment requests | H | student, term, status, submitted date | optional remarks / request metadata |
| Subject recommendations | H | evaluation, subject, section, evaluator, status | rule evidence snapshot |
| Enrollment subjects | R | enrollment, subject, section, confirmed by | only Registrar or authorized transaction writes |
| Curriculum versions | H | program, version, status, approval | policy snapshot |
| Curriculum subjects | R | curriculum version, subject, year, term, units | approved relationships |
| Student curriculum assignment | R | student, curriculum version, effective date | retain history |
| Academic grades | H | enrolled subject, final grade, publication status, policy version | dynamic period/component data; never expose unpublished values |
| Transcript requests | H | student, status, requested date, processor | request purpose, remarks |
| Official document issuance | H | request, issuer, issue date, reference, file ID | immutable document snapshot |
| Payment checkout | H | payer, assessment, amount, currency, provider, external session ID, status | sanitized gateway metadata |
| Gateway events | H | provider, event ID unique, received date, processing status | minimal sanitized event payload |
| Payments / allocations / receipts | R | payer, assessment, amount, date, external reference, receipt number | existing authoritative ledger; atomic posting |
| Gateway settings | J | version, scope, status | provider options, expiry, permitted methods; no secrets |
| Transcript / curriculum layout | J | version, scope, status | approved document fields, column order, labels |
| Navigation | J | role, version, status | hierarchical tree; not authority |

## Security rules
- Rename role without changing identity. Migrate existing role references, route guards, policies, fixtures, labels and tests; retain maritime cadet as a classification only. Convert applicant role after successful Registrar confirmation in an atomic database operation. Prevent self-promotion. Refresh session/claims and authorize from current database assignments; stale claims must not preserve revoked privileges.
- Evaluator may create recommendations only. Registrar confirms and commits subject enrollment after eligibility, capacity and schedule checks. Student and Applicant have no direct writes to subject assignments, grades, charges, receipt series, or published curricula.
- Portal reads use own-record RLS and narrow projections. RLS is row-level, not column-level: keep sensitive columns in private tables or expose explicitly authorized views/RPCs with safe invoker semantics and grants. Never expose answer keys, medical details, internal psychological narratives, unpublished grades or other students' records. Test direct API access, not only menus.
- Payment provider is not selected. Use provider-hosted checkout via a server function; server derives amount from issued assessment. Verify webhook signature against raw body; verify provider reference, currency, amount and successful settlement. Use unique provider event and transaction IDs, idempotent ledger posting, atomic allocation and receipt handling. Do not trust browser redirect. Reconcile failures/refunds; approval policy TBD. Never store card credentials. Use sandbox only until approved.
- Student academic record is view-only. Do not expose official PDF endpoint or print/export control. Browser screenshots and printing cannot be reliably prevented; print CSS is a deterrent, not a security boundary. Official issuance is Registrar-only, with approved release channel to be determined. Separate COR, receipts and permits can retain authorized print actions.
- Applicant may view published curricula; Student may view assigned curriculum and own published progress. Use version references; do not infer completion from unpublished grades. Repeated subjects remain distinct in transcript history.
- Index user/person, student/term, curriculum assignment, enrollment subject, published grade lookup, request status, provider event IDs and checkout references. Use selective GIN only for queried JSONB. Use connection pooling for direct server database connections.

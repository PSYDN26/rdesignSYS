# 10 — Responsive Design Standards (`10-RESPONSIVE-STANDARDS.md`)

## 1. Breakpoints & Shell Behavior
| Viewport | Layout Rules |
|---|---|
| **Desktop (`>= 1024px`)** | Full application shell with collapsible sidebar (`220px` expanded / `82px` floating capsule) independent of workspace width; single-line compact tables; horizontal `ConnectedStepper`. |
| **Tablet (`769px`–`1023px`)** | Right rail collapses gracefully; flex TopBar keeps `⌘K` search bar non-overlapping; toolbars wrap cleanly without app-level overflow. |
| **Mobile (`<= 768px`)** | Desktop sidebar hides; curved-notch `CircleBottomNav` + hierarchical More drawer activates (`padding: 8px 12px`, `gap: 8px`); TopBar shows compact monochrome search trigger on left + Support/Settings/Bell/Avatar on right; `ConnectedStepper` displays `.ui-stepper-mobile-summary` (`Step X of N • Current Label • Done Count`) over a locally scrollable track; tables scroll locally inside `.table-responsive-wrapper` without causing horizontal overflow across `.prod-app-shell`. |

## 2. Mobile Visual Verification
- Verified real `390×844` mobile screenshots in `UI_REFINEMENT/screenshots/before/` and `UI_REFINEMENT/screenshots/after/` (`01_subjects_mobile.png`, `07_evaluation_mobile.png`).

# 08 — Connected-Circle Stepper Standards (`08-STEPPER-STANDARDS.md`)

> **Reusable Component:** `src/components/ui/ConnectedStepper.jsx`  
> **Styles:** `src/components/ui/ui-kit.css` (`.ui-stepper*`)

## 1. Architecture & Configuration
- **Dynamic Step Definitions:** Accepts any structured `steps[]` array (`id`, `number`, `label`, `status`, `optional`, `note`, `clickable`) — supports 3-step (`InterimEvaluationHub`), 5-step (`StudentProfileForm`), 10-step, or administrator-configured workflows without hardcoding step counts.
- **Visual Anatomy:** `28×28px` circular step nodes aligned on a single horizontal centerline, linked by continuous `2px` connecting lines (`.ui-stepper-connector`) with concise single-line labels directly below each circle.
- **Workflow Truth:** Step state is derived directly from live workflow/form state (`selectedSubjectCodes`, `assignedSectionsMap`, `generatedAssessment`, `completedSteps`, `currentStep`). Mandatory steps cannot be skipped when `status === 'blocked'`.

## 2. Supported Visual States (Color + Icon/Number — Never Color Alone)
| State | Indicator Inside Circle | Visual Styling |
|---|---|---|
| `completed` | Checkmark icon (`Check`) | Solid Navy `#042A4E` fill, white check, Navy connector |
| `current` | Step number | White fill, Amber `#F98809` border + soft halo, bold Navy label |
| `pending` | Step number | White fill, Slate `#CBD5E1` border, muted label |
| `error` | Alert icon (`AlertCircle`) | Danger red border & fill + concise error note below label |
| `blocked` | Lock icon (`Lock`) | Disabled neutral circle + tooltip/note explaining unmet requirement |
| `optional` | Step number / state icon | Concise `Optional` sub-cue below step label |

## 3. Responsive Behavior (`<= 640px`)
Displays a compact progress header (`Step X of N • Current Label • Done Count`) above a locally horizontally scrollable connected-circle track so 5–10 step workflows never collapse into unreadable labels.

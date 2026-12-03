# 01 — Consolidated Design Tokens (`01-DESIGN-TOKENS.md`)

> **Source Files:** `src/index.css` (brand & spacing base tokens) + `src/components/ui/ui-kit.css` (consolidated typography, control heights, compact density, semantic status, and transition tokens).

## 1. Brand & Surface Palette (Preserved SCMBT Identity)
| Token | Value | Role |
|---|---|---|
| `--blue` | `#042A4E` | Primary institutional navy, headings, primary buttons, active nav |
| `--amber` | `#F98809` | Accent highlight, active stepper ring, utility icons |
| `--bg-canvas` / Shell | `#EEF2F6` / `#F0F4F8` | Master cool-grey application backdrop |
| `--bg-surface` | `#FFFFFF` | Cards, bond-paper forms, tables, modals |
| `--muted` | `#43556E` | Secondary text, labels, metadata |
| `--line` | `#CCD8E5` | Structural borders & dividers |

## 2. Semantic Status Tokens
| State | Background | Border | Foreground |
|---|---|---|---|
| Success (`cleared`, `paid`, `approved`, `published`) | `--status-success-bg: #ECFDF5` | `--status-success-border: #A7F3D0` | `--status-success-ink: #047857` |
| Warning (`pending`) | `--status-warning-bg: #FFFBEB` | `--status-warning-border: #FDE68A` | `--status-warning-ink: #B45309` |
| Danger (`rejected`, `unpaid`, `blocked`) | `--status-danger-bg: #FEF2F2` | `--status-danger-border: #FECACA` | `--status-danger-ink: #B91C1C` |
| Info | `--status-info-bg: #EFF6FF` | `--status-info-border: #BFDBFE` | `--status-info-ink: #1D4ED8` |
| Neutral (`draft`) | `--status-neutral-bg: #F1F5F9` | `--status-neutral-border: #CBD5E1` | `--status-neutral-ink: #475569` |

## 3. Control Heights, Icons, Radii & Transitions
| Category | Tokens | Values |
|---|---|---|
| Control Heights | `--control-h-sm`, `--control-h-md`, `--control-h-lg` | `32px`, `36px`, `40px` |
| Icon Sizes | `--icon-xs`, `--icon-sm`, `--icon-md`, `--icon-lg` | `14px`, `16px`, `18px`, `20px` |
| Border Radii | `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-full` | `8px`, `12px`, `16px`, `9999px` |
| Transitions | `--transition-fast`, `--transition-nav` | `150ms`, `220ms` |
| Density Mode | Compact default (`--density-table-row-h: 40px`, `--density-card-pad: 16px`, `--density-cell-py: 8px`, `--density-cell-px: 12px`) | Administrative workspace default |

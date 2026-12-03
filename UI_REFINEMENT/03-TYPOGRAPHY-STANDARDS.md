# 03 — Typography Standards (`03-TYPOGRAPHY-STANDARDS.md`)

> **Font Family:** `Plus Jakarta Sans`, system sans-serif fallback (`--font-sans`). Monospace (`JetBrains Mono`) reserved strictly for tabular codes/identifiers where needed.

| Role | Token | Size | Weight | Line Height |
|---|---|---:|---:|---:|
| Primary page title (`h1`) | `--text-page-title` | `20px` | `700` | `1.25` |
| Section title (`h2`) | `--text-section-title` | `16px` | `700` | `1.3` |
| Card title (`h3`) | `--text-card-title` | `14px` | `700` | `1.3` |
| Normal content | `--text-body` | `13.5px` | `400`–`500` | `1.45` |
| Table content (`td`) | `--text-table` | `13px` | `400`–`600` | `1.35` |
| Table header (`th`) | `--text-th` | `12px` | `600` | `1.25` |
| Input content | `--text-input` | `14px` | `400` | `1.4` |
| Input labels | `--text-label` | `12.5px` | `600` | `1.25` |
| Button labels | `--text-btn` | `13px` | `600` | `1.0` |
| Secondary information | `--text-secondary` | `12px` | `400`–`500` | `1.45` |
| Metadata & Status labels | `--text-meta` / `--text-status` | `11.5px` | `500`–`600` | `1.2` |

### Enforced Rules
- **Tabular Numerals:** `font-variant-numeric: tabular-nums` enforced on all unit counts, financial amounts, capacities, OR numbers, and metrics.
- **No Blanket Uppercase:** Form labels in `StudentProfileForm.css` normalized to sentence case; uppercase reserved strictly for compact section/category eyebrows (e.g., sidebar group header).
- **Single-Line Discipline:** Headers, short buttons, status badges, receipt IDs, and student numbers enforce `white-space: nowrap`; long titles truncate cleanly with full tooltip (`title`).

# 06 — Card & Metric Card Standards (`06-CARD-STANDARDS.md`)

> **Reusable Components:** `CompactCard`, `MetricCard`, `PageHeader` (`src/components/ui/UIPrimitives.jsx`)

## 1. Compact Card Rules
- **Padding:** `16px` standard (`.ui-card`), `12px` compact (`.ui-card--compact`).
- **Radius & Border:** `12px` (`--radius-md`) with crisp `1px solid #E2E8F0` border; no gratuitous nested shadows or decorative cards-inside-cards.
- **Header Row:** Card title (`14px` bold) and primary action share a single horizontal header row (`.ui-card-header`) with `12px` gap.
- **Flat Toolbar Consolidation:** Standalone floating filter cards (e.g., the previous separate `.confirm-toolbar-card` in `RegistrarEnrollmentConfirm.jsx`) are merged directly into the parent table card's `.ui-table-toolbar`.

## 2. Compact Metric Cards
- Contains strictly: short label (`11.5px` muted), `20px` bold tabular numeric value, and optional concise tone (`default`, `success`, `warning`, `danger`).
- No verbose marketing copy, no oversized decorative icons, and consistent card dimensions across metric rows (applied to `RegistrarEnrollmentConfirm` header metrics: `Total`, `Enrolled`, `Pending`).

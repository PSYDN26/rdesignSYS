# 02 — Four-Point Grid Spacing Standards (`02-SPACING-STANDARDS.md`)

All application spacing uses strict 4-point grid tokens defined in `src/index.css` and `src/components/ui/ui-kit.css`: `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `28px`, `32px`, `40px`, `48px`.

| Element | Token | Standard Value |
|---|---|---:|
| Label-to-input gap | `--density-label-gap` / `--space-1` | `4px` |
| Icon-to-label gap | `--space-2` | `8px` |
| Button gap & Toolbar item gap | `--density-toolbar-gap` / `--space-2` | `8px` |
| Table cell vertical padding | `--density-cell-py` / `--space-2` | `8px` |
| Table cell horizontal padding | `--density-cell-px` / `--space-3` | `12px` |
| Related field gap | `--density-field-gap` / `--space-3` | `12px` |
| Compact card padding | `--density-card-pad-compact` / `--space-3` | `12px` |
| Standard card internal padding | `--density-card-pad` / `--space-4` | `16px` |
| Form column gap | `--density-col-gap` / `--space-4` | `16px` |
| Card-to-card gap | `--space-3` or `--space-4` | `12px` / `16px` |
| Page content padding | `--space-4` or `--space-6` | `16px` / `24px` |
| Major section spacing | `--density-section-gap` / `--space-6` | `24px` |

### Documented Exceptions
- `1px` / `2px` borders and focus outlines.
- `3px`–`6px` optical padding inside compact pill badges and `kbd` keycaps.
- Verified off-grid fixes applied during refinement: `CashierSeriesManager.css` (`10px` -> `8px`) and `CircleBottomNav.css` (`6px`/`10px`/`14px` -> `8px`/`12px`).

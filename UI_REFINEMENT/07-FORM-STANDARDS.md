# 07 — Form Standards (`07-FORM-STANDARDS.md`)

## 1. Layout & Density Standards
- **Label Placement:** Above inputs with `4px` (`--density-label-gap`) vertical separation.
- **Label Typography:** Sentence case (`12.5px`, semibold `600`, `#334155`), required fields marked with `*` — normalized away from `ALL CAPS` in `StudentProfileForm.css`.
- **Field Spacing:** `12px` related vertical field gap (`--density-field-gap`), `16px` horizontal column gap (`--density-col-gap`).
- **Input Heights:** `36px`–`40px` desktop (`--control-h-md` / `--control-h-lg`), `14px` input font size, `8px` border radius (`--radius-sm`).
- **Bond-Paper Constraint:** Full multi-step operational forms (`StudentProfileForm.jsx`) remain inside the `816px` physical bond-paper document sheet rather than stretching edge-to-edge or being crammed into modal dialogs.
- **Modals:** Reserved exclusively for short record actions and confirmations (`Create/Edit Subject`, `Add Section`, `Manage Slots`, `Support`, `CommandSearchModal`).

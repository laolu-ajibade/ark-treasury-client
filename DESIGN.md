# DESIGN.md — Ark Treasury Design System Ground Truth

This document serves as the absolute ground truth for all UI, visual design, typography, color palettes, spacing, shapes, motion, and component patterns across `client/` (`ark-treasury-web`). Every AI agent and developer must read and adhere to these guidelines before generating or modifying UI code.

---

## 1. Aesthetic Direction & Brand DNA
* **System Name:** Ark Treasury — Modern Corporate Clarity (adapted from Grey Global Banking)
* **Style:** High-Trust Treasury & Liquidity Intelligence UI.
* **Mood:** Accessible, borderless, and confident. Crisp geometric typography paired with deep royal blue primary actions (`#003FB1` / `#1A56DB`), calm cool-tinted studio surfaces (`#F9F9FF`, `#F1F3FF`), pure white elevated cards (`#FFFFFF`), emerald health indicators (`#15803D`), and coral critical alerts (`#BA1A1A`).
* **Avoid:** Muddy warm-paper tones, serif fonts on operational UI, gradients (`bg-gradient-*`, `linear-gradient`, `radial-gradient`), `animate-pulse`, idle decorative dots, arbitrary hex code debt in JSX, and visual clutter.

---

## 2. Color Palette & Semantic Tokens

### Strict Tailwind CSS Utility Standard
Ark Treasury strictly follows a **Tailwind CSS utility-first** architecture with Tailwind v4 `@theme` integration (`src/app/globals.css`).
- **NEVER** hardcode arbitrary hex codes (`bg-[#...]`, `text-[#...]`, `border-[#...]`) in component JSX.
- All layouts, sidebars, headers, cards, grids, buttons, drawers, and tables must be composed directly in JSX using semantic Tailwind utility tokens.
- Use standard Tailwind breakpoint modifiers (`sm:`, `md:`, `lg:`, `xl:`, `max-lg:`) instead of arbitrary media queries.

### Semantic Color Tokens (`@theme`)

#### Accent & Status Tokens
| Token | Value / Hex | Purpose |
| :--- | :--- | :--- |
| `hero-slate` | `#8FA1C7` | Studio slate accent surface (solid color only) |
| `hero-slate-light` | `#B3C0DD` | Secondary studio slate tint |
| `success` | `#15803D` | Verified inflows, healthy liquidity, matched balances |

#### Light Theme Tokens (Default)
| Token | Utility Class | Value / Hex | Purpose |
| :--- | :--- | :--- | :--- |
| `primary` | `bg-primary`, `text-primary` | `#003FB1` | Accessible royal blue primary action & active nav |
| `on-primary` | `text-on-primary` | `#FFFFFF` | Text/icons on primary buttons |
| `primary-container` | `bg-primary-container` | `#1A56DB` | Primary CTA hover/highlight container |
| `on-primary-container` | `text-on-primary-container` | `#D4DCFF` | Text/icons on primary container |
| `secondary` | `bg-secondary`, `text-secondary` | `#4A5E85` | Muted slate-blue secondary actions |
| `on-secondary` | `text-on-secondary` | `#FFFFFF` | Text on secondary |
| `secondary-container` | `bg-secondary-container` | `#BDD2FF` | Subtle royal-tint badge/chip container |
| `on-secondary-container` | `text-on-secondary-container` | `#465A80` | Text on secondary container |
| `tertiary` | `bg-tertiary`, `text-tertiary` | `#852B00` | Warm amber-rust warning accent |
| `on-tertiary` | `text-on-tertiary` | `#FFFFFF` | Text on tertiary |
| `tertiary-container` | `bg-tertiary-container` | `#AD3B00` | Warning container accent |
| `on-tertiary-container` | `text-on-tertiary-container` | `#FFD4C5` | Text on tertiary container |
| `error` | `bg-error`, `text-error` | `#BA1A1A` | Coral red critical alerts, outflows, liquidity breaches |
| `on-error` | `text-on-error` | `#FFFFFF` | Text on error |
| `error-container` | `bg-error-container` | `#FFDAD6` | Soft coral surface for alert/exception rows |
| `on-error-container` | `text-on-error-container` | `#93000A` | High-contrast text inside error containers |
| `background` | `bg-background` | `#F9F9FF` | Global viewport background |
| `on-background` | `text-on-background` | `#181C24` | Primary deep charcoal ink |
| `surface` | `bg-surface` | `#F9F9FF` | Base page surface |
| `surface-dim` | `bg-surface-dim` | `#D7DAE6` | Dimmed surface / dividers |
| `surface-bright` | `bg-surface-bright` | `#F9F9FF` | Bright surface |
| `surface-container-lowest` | `bg-card`, `bg-surface-container-lowest` | `#FFFFFF` | Elevated cards, drawers, modals, tables |
| `surface-container-low` | `bg-surface-low`, `bg-surface-container-low` | `#F1F3FF` | Sidebar, table headers, well boxes |
| `surface-container` | `bg-surface-container` | `#EBEDFA` | Subtle nested containers |
| `surface-container-high` | `bg-surface-high`, `bg-surface-container-high` | `#E5E8F4` | Interactive chips, count surfaces, hover states |
| `surface-container-highest` | `bg-surface-container-highest` | `#DFE2EF` | Active subtle fills |
| `on-surface` | `text-on-surface` | `#181C24` | Primary dark headings, titles, metrics |
| `surface-variant` | `bg-surface-variant` | `#DFE1F3` | Alternate surface tint |
| `on-surface-variant` | `text-on-surface-variant` | `#434654` | Secondary text, table descriptions, subtitles |
| `outline` | `text-outline`, `border-outline` | `#737686` | Muted icons, empty state placeholders |
| `outline-variant` | `border-outline-variant`, `border-border-hairline` | `#C3C5D7` | Subtle `1px` structural borders & table hairlines |
| `inverse-surface` | `bg-inverse-surface` | `#2C303A` | Dark tooltips & high-contrast surfaces |
| `inverse-on-surface` | `text-inverse-on-surface` | `#EEF0FD` | Text on dark tooltips |
| `inverse-primary` | `text-inverse-primary` | `#B5C4FF` | Links/highlights on dark surfaces |

#### Dark Theme Tokens (Optional Dark Mode Support)
| Token | Value / Hex | Purpose |
| :--- | :--- | :--- |
| `primary` | `#B5C4FF` | Primary action on dark |
| `on-primary` | `#00297A` | Text on dark primary |
| `primary-container` | `#1A56DB` | Primary CTA container |
| `on-primary-container` | `#D4DCFF` | Text on primary container |
| `secondary` / `on-secondary` | `#B2C7F3` / `#1B3054` | Secondary action |
| `secondary-container` / `on-secondary-container` | `#35496F` / `#A4B9E5` | Secondary container |
| `tertiary` / `on-tertiary` | `#FFB59A` / `#5B1B00` | Warning accent |
| `error` / `on-error` | `#FFB4AB` / `#690005` | Error text & surfaces |
| `error-container` / `on-error-container` | `#93000A` / `#FFDAD6` | Alert container |
| `background` / `surface` | `#0F131C` | Dark viewport surface |
| `surface-container-lowest` | `#0A0E17` | Deepest card/well |
| `surface-container-low` | `#181C24` | Sidebar / table header |
| `surface-container` | `#1C2029` | Card surface |
| `surface-container-high` | `#262A33` | Hover / active chip |
| `surface-container-highest` | `#31353E` | Elevated interactive fill |
| `on-surface` / `on-surface-variant` | `#DFE2EF` / `#C3C5D7` | Primary & secondary dark-mode ink |
| `outline` / `outline-variant` | `#8D90A0` / `#434654` | Borders & muted icons |

---

## 3. Typography Standard

Ark Treasury uses Grey's exact typography stack (self-hosted via `@font-face` / `next/font/local` in `src/app/layout.tsx`, with `Arial, sans-serif` and `ui-monospace` fallbacks):

- **Primary UI & Headings (`font-sans`):** **Aeonik** (`300`, `400`, `500`, `600`, `700`) — used across body copy (`14px` / `20px` line-height), headings (`600` weight), table cells, metric labels, and buttons.
- **Monospace (`font-mono`):** **Aeonik Fono** (`300`, `400`, `500`, `700`) — used for transaction references, `Message-ID`s, masked account numbers (`*1234`, `*5678`), raw email headers, and `WAT` timestamps.
- **Display / Editorial Accent (Optional):** **Tomato Grotesk** (`100`–`900`) for large display titles, and **Instrument Serif** (`400`) strictly for non-financial editorial accents if needed (never on operational UI or numbers).

| Role | Font Family | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-lg` | Aeonik (or Tomato Grotesk) | `64px` (`32px` mobile) | `600` | `70px` (`38px` mobile) | `-1.5px` (`-0.5px` mobile) |
| `headline-lg` (`h1`) | Aeonik | `44px` (`28px` mobile) | `600` | `1.0`–`1.1` | `-0.75px` |
| `headline-md` (`h2`) | Aeonik | `32px` | `600` | `1.1` | `-0.5px` |
| `title-lg` | Aeonik | `22px` | `600` | `28px` | `-0.2px` |
| `title-md` | Aeonik | `18px` | `600` | `24px` | `0px` |
| `body-lg` | Aeonik | `16px`–`18px` | `400` | `1.4` | `0px` |
| `body-md` (`body`) | Aeonik | `14px` | `400` | `20px` | `0px` |
| `label-lg` | Aeonik | `14px`–`15px` | `600` | `20px` | `0px` |
| `label-md` | Aeonik | `13px` | `500` | `18px` | `0.1px` |
| `mono-md` | Aeonik Fono | `14px` | `500` | `20px` | `0px` |

### Strict Numeral Rule
- All Nigerian Naira (`₦` / `NGN`) currency figures, running balances, inflows/outflows, variance amounts, and exception counts **MUST** use `tabular-nums` (`font-bold tracking-tight tabular-nums`).
- Never use serif fonts for financial figures or currencies.

---

## 4. Layout, Spacing, Elevation & Shapes

- **Spacing Grid:** `8px` base spacing grid (`4px` xs, `8px` sm, `16px` md, `24px` lg, `32px` xl, `24px` page margin). Desktop content uses a centered max-width container (`1200px`–`1280px`) with `20px` horizontal margins on mobile.
- **Tonal Layering & Elevation:** Rely on tonal layering (`surface-container-low` `#F1F3FF` over `surface` `#F9F9FF`, and `surface-container-lowest` `#FFFFFF` cards) with subtle `1px` `outline-variant` (`#C3C5D7`) borders rather than heavy drop shadows. Modals, drawers, and floating popovers use soft diffused ambient shadows.
- **Border Radius (`rounded`):**
  - `sm`: `6px` (compact inputs, small tags)
  - `DEFAULT`: `10px`
  - `md`: `12px` (primary buttons, header actions, inputs)
  - `lg`: `16px` (metric cards, account panels, tables)
  - `xl`: `24px` (large showcase containers, upload dropzones)
  - `full`: `9999px` (avatars/icon buttons only)

---

## 5. Motion & Micro-Interaction

- **State Change (hover, active, focus transitions):** `120ms` `ease-out` (`duration-150 ease-out` or `120ms`).
- **Surface Enter (modals, drawers, Source Email Inspector):** `250ms` `cubic-bezier(0.2, 0, 0, 1)`.
- Respect `prefers-reduced-motion`. Never use `animate-pulse`.

---

## 6. Voice, Copy & Status Indicators

- **Tone of Voice:** Direct, clear financial language without internal plumbing jargon.
- **Capitalisation:** Sentence case for all headlines, subheads, table headers, and button labels.
- **Button Labels:** Action-oriented verb phrases (*"Upload export"*, *"Add account"*, *"Reprocess item"*, *"Acknowledge alert"*, *"Inspect source email"*).
- **Numbers & Currencies:** Always display `₦` (`NGN`) with `tabular-nums` and timestamps in `WAT (UTC+01:00)`.

### Status Indicators (`<StatusBadge />`)
All lifecycle, reconciliation, quarantine, and risk alert statuses use `<StatusBadge status={status} />` (`src/components/shared/status-badge.tsx`) without idle decorative dots:

| Meaning / Status Group | Semantic Surface & Text | Glyph |
| :--- | :--- | :--- |
| **Verified, Matched, Completed, Resolved, Credit** | `bg-secondary-container/40 text-success border-success/30` | `↗` |
| **Low Liquidity, Large Outgoing, Critical, Failed, Debit, Variance** | `bg-error-container text-on-error-container border-error/30` | `↘` |
| **Quarantined, Processing, Unmapped, Acknowledged, Dismissed** | `bg-surface-container-high text-on-surface-variant border-outline-variant` | `—` |

---

## 7. Standard Component Patterns

- **Metric Cards:** `bg-surface-container-lowest border border-outline-variant rounded-[16px] p-5 flex flex-col justify-between transition-colors duration-150 ease-out hover:border-primary/40`. Always distinguish **Estimated Balance** from **Bank-Reported Balance**.
- **Primary Button:** `inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-[12px] text-sm font-semibold transition-colors duration-150 ease-out cursor-pointer disabled:opacity-50`.
- **Secondary Button:** `inline-flex items-center justify-center gap-2 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface border border-outline-variant px-4 py-2.5 rounded-[12px] text-sm font-semibold transition-colors duration-150 ease-out cursor-pointer disabled:opacity-50`.
- **Tables:** Wrapped in `bg-surface-container-lowest border border-outline-variant rounded-[16px] overflow-hidden`, with `bg-surface-container-low text-on-surface-variant` headers and `border-b border-outline-variant` rows.
- **Charting (`CHART_THEME`):** Use explicit hex constants in SVG/Recharts (`primary: "#003FB1"`, `primaryContainer: "#1A56DB"`, `success: "#15803D"`, `error: "#BA1A1A"`, `grid: "#C3C5D7"`, `textMuted: "#434654"`, `tooltipBg: "#2C303A"`), and style tooltip containers with `bg-inverse-surface text-inverse-on-surface rounded-[12px]`.

---

## 8. Zero Hex Debt Rule

1. **Never introduce hardcoded hex colors in JSX:** Do not write `bg-[#003FB1]`, `text-[#181C24]`, or `border-[#C3C5D7]` in React components.
2. **Use Semantic Tokens:** Always map to `bg-background`, `bg-surface-container-lowest`, `bg-surface-container-low`, `border-outline-variant`, `text-on-surface`, `text-on-surface-variant`, `text-primary`, `text-success`, and `text-error`.

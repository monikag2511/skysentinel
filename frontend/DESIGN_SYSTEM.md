# SkySentinel Frontend Design System

**Direction:** Daylight Flight Deck — bright, calm, high-contrast air-traffic-control aesthetic on light surfaces (`color-scheme: light` only).

---

## 1. Colour Tokens (`src/styles/tokens.css`)

| Group | Token | Value | Usage |
|---|---|---|---|
| Surfaces | `--bg` | `#F4F7FB` | Page canvas with faint chart-paper grid |
| | `--bg-tint` | `#EAF1FA` | Aviation map canvas, tinted bands |
| | `--surface` | `#FFFFFF` | Elevated cards, sidebar, drawers |
| | `--surface-2` | `#F8FAFD` | Table headers, key-value tiles |
| | `--surface-sunken` | `#EEF3F9` | Progress tracks, neutral chips |
| | `--border` / `--border-strong` | `#E1E8F1` / `#CBD6E4` | 1 px hairline card and input borders |
| Ink | `--ink` / `--ink-2` | `#0E1A2B` / `#33445C` | Primary and secondary body text |
| | `--muted` / `--faint` | `#5D6E86` / `#8A99AE` | Captions, table metadata, placeholders |
| Brand | `--brand-600` / `--brand-700` | `#1D63D6` / `#1750B0` | Primary CTAs, active nav, mono eyebrows |
| Semantic | `--ok` / `--ok-soft` / `--ok-ink` | `#12A594` / `#E2F6F3` / `#0A6B5F` | Secure, normal, resolved states |
| | `--info` / `--info-soft` / `--info-ink` | `#1B9AD6` / `#E4F4FC` / `#0B6A99` | Hold / transition info |
| | `--warn` / `--warn-soft` / `--warn-ink` | `#F2A900` / `#FFF4D9` / `#8A5300` | Elevated, acknowledged, `[SIM]` badges |
| | `--high` / `--high-soft` / `--high-ink` | `#F97316` / `#FFEDE0` / `#A8420A` | High severity |
| | `--danger` / `--danger-soft` / `--danger-ink` | `#E5432D` / `#FDECE8` / `#B42318` | Spoofing, active threats, destructive CTAs |
| | `--critical` | `#D92D20` | Solid critical badge fill with `#FFFFFF` text |
| Map | `--route-expected` | `#0E9F8E` | Dashed teal planned flight corridor |
| | `--route-reported` | `#E5432D` | Vermilion reported GPS track |
| | `--route-other` | `#9AA9BD` | Non-selected fleet corridors |

**Rule:** Always pair `*-ink` text tokens on `*-soft` tinted surfaces; never place raw fill colours as text on soft backgrounds.

---

## 2. Typography (`src/styles/fonts.css`)

Self-hosted Latin variable WOFF2 fonts via `@fontsource-variable/*` (no external Google Fonts CDN calls; compliant with strict CSP `default-src 'self'`):

- **Display (`--font-display`)**: *Fraunces Variable* — page `<h1>` (`32px/38px`, weight `600`) and threat banner headline.
- **UI & Body (`--font-sans`)**: *Manrope Variable* — body (`14.5px/22px`), card titles (`17px/24px`, weight `700`), controls.
- **Instruments & Eyebrows (`--font-mono`)**: *JetBrains Mono Variable* with `font-variant-numeric: tabular-nums` — telemetry coordinates, KPI numerals, table timestamps, and `11px` uppercase eyebrow labels.

---

## 3. Component Library (`src/components/`)

- **Layout (`components/layout/`)**: `AppShell`, `Sidebar` (`<nav aria-label="Primary">` with 4 collapsible groups and `layoutId` active pill), `Topbar` (sticky glass header, live UTC clock, 8 s refresh progress bar, audio toggle), `PageHeader`, `ThreatBanner`, `Splash`, `Logo`.
- **UI Primitives (`components/ui/`)**: `Button`, `Card` (`.card` + `.ss-card`), `StatCard`, `Badge` / `SeverityBadge` / `StatusBadge` / `SimBadge`, `Field` / `Input` / `Select` / `SearchField` / `DateField` / `Checkbox` / `Switch`, `DataTable`, `Drawer` (focus-trapped), `Modal` / `ConfirmDialog`, `ToastRegion`, `Skeleton` / `SkeletonPage`, `EmptyState`, `Meter` / `RingGauge` / `Sparkline`, `Timeline`, `Stepper`, `Tabs`.
- **Charts (`components/charts/`)**: `TrendChart` (interactive SVG area/line + screen-reader table), `BarList`, `Donut`, `ConfusionMatrix`.
- **Map (`components/map/`)**: `FlightMap` (daylight aviation graticule, marching-ants expected route, vermilion reported track, ripple markers on suspicious fixes, rotating SVG aircraft badge, non-destructive layer updates).

---

## 4. Motion & Accessibility Rules

- Wrapped in `<MotionConfig reducedMotion="user">` (`src/App.tsx`).
- Only `transform` and `opacity` (and SVG `pathLength` / `stroke-dashoffset`) are animated; meters use `scaleX`.
- Polling refreshes (8 s / 4.5 s) do not re-animate existing rows or rebuild map layers; only newly inserted items slide in with a 1.6 s highlight.
- Infinite animations pause automatically when the browser tab is hidden (`[data-tab-hidden="true"]`) or under `prefers-reduced-motion: reduce`.
- Every interactive control supports keyboard focus (`--ring`), drawers/modals trap focus and close on `Esc`, and state is always conveyed with icon + text (never colour alone).

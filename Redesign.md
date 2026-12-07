# SkySentinel — Complete Frontend Redesign Brief

**Theme: Light only · Rich animation · Frontend-only change**
Repo: https://github.com/monikag2511/skysentinel (folder `frontend/`)

> Paste this whole file to the agent as the task. It was written after reading every frontend file, the README, PLAN.md, the e2e specs, the backend route list and the production CSP. Everything below is grounded in the real code, not assumptions.

---

## 0. Your role and how to work

You are a senior product designer and front-end engineer. Your job is to **completely renovate the UI of SkySentinel** (a drone cybersecurity / GPS-spoofing monitoring console) so it looks like a polished, modern, premium product, with a **light theme only** and **tasteful, purposeful animation** everywhere.

How to work:

1. Read this whole document before writing code.
2. Create a git branch `ui-redesign`. Commit at the end of every phase in section 14.
3. Work phase by phase. After each phase run `npm run build` (this runs `tsc --noEmit && vite build`) and fix every error.
4. Take screenshots at 1440 px, 820 px and 390 px widths for every page, before you start (baseline) and after you finish. Save them in `docs/redesign/before` and `docs/redesign/after`.
5. Do not ask the user questions unless something is truly blocked. Make the decisions in this document yourself.
6. At the end produce the deliverables in section 15.

---

## 1. Mission

Today the console works but looks basic: a dark navy theme, flat tables everywhere, emoji icons, text-only loading states, inline styles scattered across pages, and almost no motion. Replace the visual layer and interaction polish completely while **preserving every feature, every API call and the behaviour of the app**.

Target feeling: a bright, calm, "daylight air-traffic-control" product. Trustworthy, precise, airy, with instrument-style numerals, soft depth, and smooth motion that communicates state changes (new alert, drone moved, attack simulated, recovery executed).

`PLAN.md` in the repo already states the intended look: *"daylight aviation-chart palette, ink labels, pale blue graph paper, teal expected paths and vermilion reported deviations, serif editorial heading with instrument-style numerals."* The current build drifted to dark. This redesign restores and elevates that original intent.

---

## 2. Hard constraints (non-negotiable)

1. **Light theme only.** No dark mode, no `prefers-color-scheme: dark`, no theme toggle. Set `color-scheme: light` and `<meta name="color-scheme" content="light">`. Update `<meta name="theme-color">` in `index.html` (currently `#090e17`) to a light colour such as `#F4F7FB`. Native controls (date pickers, scrollbars, selects) must look light.
2. **Frontend only.** Do not edit anything under `backend/`. Do not change API paths, request bodies, response shapes, or the `X-Sky-Command: 1` header on mutating calls.
3. **Production CSP is strict.** `backend/production.py` sends: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`. Therefore:
   - **No Google Fonts, no CDN scripts/styles, no external images, no external map tiles.** Fonts must be installed from npm (`@fontsource…`) so Vite bundles them from the same origin.
   - **No inline `<script>`** in `index.html`.
   - Inline `style=""` attributes and `data:` SVG images are allowed.
   - Vite inlines assets under 4 KB as `data:` URIs, and `font-src` falls back to `'self'` (no `data:`), so set `build.assetsInlineLimit: 0` in `vite.config.js` (or exclude fonts) so fonts are never inlined.
4. **Preserve every feature** listed in section 3 and the per-page specs in section 9. Nothing may be dropped.
5. **Keep the e2e test contract (section 13).** The Playwright specs depend on specific text, roles, labels, element types and class names. Either keep those intact (preferred) or update the specs in the same commit and list what changed.
6. **Simulation honesty.** Everything in this product is simulated (README says so). Keep every `[SIMULATED]` / `SIMULATED` / `SIM` label, make them more visible, never remove them.
7. **Accessibility:** WCAG 2.2 AA contrast on light surfaces, visible focus rings, full keyboard operation, correct roles, `aria-live` for status/alerts.
8. **Reduced motion:** honour `prefers-reduced-motion`. The Playwright config forces `reducedMotion: "reduce"`, so the UI **must be fully visible and usable with animations disabled** (no element may depend on an animation finishing to become visible).
9. **No emoji as icons** (the current code uses ✈ 🔊 🔇 ⚠ ☰). Use SVG icons. **No fake/placeholder data** and no lorem ipsum.
10. **Performance:** animate only `transform` and `opacity` where possible; lazy-load heavy pages; initial JS ≤ ~300 KB gzip excluding Leaflet's own chunk.
11. **Keep React 19 + TypeScript + Vite.** Do not migrate frameworks. Do not add Tailwind, MUI, Ant Design or similar. Use hand-written CSS with design tokens (rationale: strict CSP, tiny bundle, full control of the visual identity).

---

## 3. Project analysis — what exists today

### 3.1 Stack
- Frontend: React 19, TypeScript 5.8, Vite 7, Leaflet 1.9 (only 3 runtime deps). Dev server on `127.0.0.1:5173` proxying `/api` → `127.0.0.1:8000` (`vite.config.js` is a 3-line file).
- Backend (do not touch): FastAPI, SQLAlchemy/Alembic, Neon Postgres, scikit-learn Random Forest, AES-256-GCM telemetry, PDF/CSV reports.
- Tests: Playwright (`e2e.spec.ts`, `production.spec.ts`), uses `baseURL` `http://127.0.0.1:5173`, `workers: 1`, `reducedMotion: "reduce"`, browser channel `msedge` locally / `chromium` when `CI` is set.
- Owner develops on Windows/PowerShell, so README commands use `npm.cmd` and `.\.venv\Scripts\python`.

### 3.2 File map (≈4,400 lines)

| File | Lines | Role |
|---|---|---|
| `src/main.tsx` | 579 | **Everything shell-related in one file**: data fetching, polling, critical-alert sound, patrol loop, sidebar, topbar, section switching, and the whole "Flight Watch" workspace (fleet chips, chart, flight strip, controls, incident ledger, detector evaluation) |
| `src/style.css` | 754 | One global stylesheet, dark navy theme, uses bare element selectors (`aside`, `li`, `ol`, `small`, `label`, `dt`, `time`) |
| `src/Chart.tsx` | 145 | Leaflet map, **no tile layer** (CSS graph-paper background), rebuilds all layers on every update |
| `src/Archive.tsx` | 57 | Paginated incident search inside `<details class="archive">` |
| `src/types.ts` | 142 | `Drone`, `Sample`, `Reading`, `EventRow`, `AlertRow`, `DroneHealth`, `DashboardData`, `Snapshot`, `NavSection` |
| `src/pages/*.tsx` | 14 files, ~2,500 lines | One file per section (see 3.4). Heavy inline `style={{…}}`, many `any` types, repeated table markup |
| `e2e.spec.ts`, `production.spec.ts` | | Browser tests (section 13) |

### 3.3 App shell behaviour that must be preserved

- **State**: `section` (14-value `NavSection` union), `navOpen` (mobile drawer), `snapshot` (fleet/history/role from `GET /api/watch`), `dashboard` (`GET /api/dashboard`), selected drone `id`, demo `scenario`, `busy`, `live` (continuous patrol), ledger `filter`, `notice`, `error`, `soundEnabled`, `evaluation`.
- **Polling**: `refresh()` runs on mount and every **8 s** (skipped while a command is pending or a refresh is in flight; stale responses discarded via a version ticket).
- **Continuous patrol**: when `live` is on and the drone's mode is `Patrol`, it calls `run("normal")` every **3.5 s**.
- **Commands**: `POST /api/drones/{id}/commands` with `{action, incident}`. Actions used: `normal`, `gps`, `unknown`, `duplicate`, `integrity`, `rate`, `ack`, `home`, `resume`.
- **Critical alert sound**: when a newer `Critical` + `Active` alert appears (and it is not the first load) and sound is enabled, play a 880 Hz triangle beep for 0.25 s via Web Audio. Keep this behaviour (move it to `lib/sound.ts`).
- **Roles**: `snapshot.role` is `"viewer"` or `"operator"`. Viewers see read-only UI: mutating buttons are disabled and a notice says so.
- **Cross-page navigation**: several pages call back into the shell: select a drone then jump to Live Tracking (`onSelectDrone`, `onSelectMap`, `onFocusMap`), KPI cards jump to pages, Simulation → Recovery (`onNavigateRecovery`), Admin quick links.
- **Navigation labels (exact, 14)**: Security Dashboard, Live GPS Tracking, Drone Management, ML & Spoofing Analysis, Flight Deviations, Network & Comms, Attack Simulation, Autonomous Recovery, Security Alerts, Multi-Drone Health, Security Analytics, Security Logs, Report Generation, Admin Management. The Security Alerts item shows a red badge with the active alert count.
- **Timestamps** are shown in UTC (`toLocaleTimeString("en-GB",{timeZone:"UTC"})`) on most tables and with `toLocaleString()` on alerts/logs/admin.
- Several pages re-fetch whenever `fleet` changes (i.e. every 8 s poll); Alerts additionally polls every **4.5 s**.

### 3.4 Page inventory

| `NavSection` | Component (file) | Data / endpoints | What it shows | Actions (role-gated unless noted) |
|---|---|---|---|---|
| `dashboard` | `DashboardOverview` (+ Flight Watch inline in `main.tsx`) | `/watch`, `/dashboard`, `/evaluation` | 7 KPI cards, recent attacks table, latest activity table, fleet chips, trajectory chart, flight strip, incident ledger, archive, detector evaluation | run scenario, patrol toggle, return/resume, acknowledge incident, filter ledger, evaluation toggle |
| `tracking` | `LiveTrackingPage` | uses `fleet` | multi-drone map, legend, live-fix `dl`, last 12 waypoints | show-all checkbox, focus select, click marker to select |
| `drones` | `DroneManagementPage` | `GET/POST /drones`, `PUT/DELETE /drones/{id}` | register form, detail inspector, edit form, registry table with search + status filter | register, edit, delete (disabled if only 1 drone), track on map |
| `ml` | `MlAnalysisPage` | `GET /ml/analysis` | 6 KPIs, confusion matrix, feature importance, prediction inspector, prediction history | filter by drone/classification, inspect |
| `deviations` | `DeviationsPage` | `GET /deviations` | deviation/GPS-jump table | filter drone/severity, highlight on map |
| `network` | `NetworkSecurityPage` | `GET /network/overview`, `POST /network/devices`, `…/{uid}/block|trust` | 4 KPIs, trusted/blocked device table, register-device form, packet traffic table | block/trust, add device, threats-only, direction filter |
| `simulation` | `SimulationPage` | `POST /simulations/run` | 7 attack cards, execution trace | pick target drone, run attack, open recovery |
| `recovery` | `RecoveryPage` | `GET /recoveries`, `POST /drones/{id}/recover` | active recommendations, per-drone controls (5 actions), history | execute recovery action |
| `alerts` | `AlertsPage` | `GET /alerts` (4.5 s poll), `POST /alerts/{id}/acknowledge|resolve` | filters, detail panel, alerts table | sound toggle, search/filters, details, ack, resolve |
| `health` | `FleetHealthPage` | `dashboard.drone_health`, `GET /drones/{id}/report` | per-drone health cards, per-drone report | open report, export JSON, focus on map |
| `analytics` | `AnalyticsPage` | `GET /analytics` | 3 KPIs, trend polyline, 4 bar distributions | drone/date filters, daily/weekly/monthly |
| `logs` | `LogsPage` (+ `Archive`) | `GET /logs`, `GET /archive` | filters, detail panel, logs table, archive | export JSON, inspect |
| `reports` | `ReportsPage` | `GET /reports/summary`, `GET /reports/export?format=pdf|csv` | 4 KPIs, attack stats, staged-record counts | download PDF/CSV |
| `admin` | `AdminPage` | `/auth/login|logout`, `GET/PUT /admin/settings`, `GET /admin/audit-logs` | session control, 6 thresholds, quick links, audit table | login/logout, save thresholds |

Full endpoint/field reference is in **Appendix A**.

### 3.5 Problems found (what the redesign must fix)

1. Dark navy theme (`color-scheme: dark`), which contradicts PLAN.md's daylight direction.
2. One 754-line global stylesheet with **bare element selectors** (`aside`, `li`, `ol`, `label`, `small`, `dt`). This causes leakage and forced hacks such as `style={{display:"list-item",border:0}}` on `<li>` in Simulation and Reports, and a `.card` with `padding:0` to host the Archive.
3. Heavy **inline styles** in every page; no component reuse (each page re-implements headers, filters, tables, KPI cards, detail panels).
4. **Emoji icons** (✈ 🔊 🔇 ⚠ ☰) and no real iconography or brand mark.
5. Feedback is a plain `<p class="notice">` / `<p class="error">`; loading states are bare text ("Connecting to flight control…", "Loading Random Forest…"). No skeletons, no toasts, no empty-state design.
6. Charts are minimal: Analytics trend is a single polyline, bars are plain divs, the confusion matrix is an unstyled table.
7. Navigation is a flat list of 14 items with no grouping and no URL state (refresh always returns to the dashboard; no back button).
8. The big "Flight watch." intro with "GROUND CONTROL / CHENNAI" renders above **every** page, even Admin or Reports.
9. `main.tsx` mixes data layer, side-effects (audio, polling) and a large UI in one 579-line component.
10. Map: `Chart.tsx` calls `clearLayers()` and rebuilds every polyline/marker on each refresh, so any animation would restart every 3.5–8 s. No tile layer (fine under CSP), but the graph-paper look is basic. Aircraft marker is a text `✈` glyph that never rotates.
11. Many `any` types in pages; no typed API responses.
12. `AdminPage` copy mentions the dev default password `skysentinel-admin` in the UI text. **Remove that from the UI copy** (replace with generic wording such as "Use the operator password configured for this environment").
13. Tables dominate every page; on mobile they rely on horizontal scrolling only.
14. Region is hard-coded as "CHENNAI" and "13° N · 80° E" in `main.tsx`.

### 3.6 Good things to keep
`aria-pressed` on fleet buttons, `aria-current="page"` on nav, `role="alert"`/`role="status"` messages, `prefers-reduced-motion` handling, `touch-action: manipulation`, ResizeObserver on the map, stale-response protection in `refresh()`, the viewer/operator gating, and the strong domain content (copy, labels, simulated-event tagging).

---

## 4. Design direction — "Daylight Flight Deck"

**Concept:** a modern air-traffic-control product in daylight. Pale chart-paper backgrounds, crisp white surfaces, ink-blue text, a confident sky-blue brand colour, teal for "safe / expected", vermilion for "deviation / danger". Editorial serif headlines for personality, precise monospaced numerals for instruments.

### 4.1 Colour tokens (put in `src/styles/tokens.css`)

```css
:root {
  color-scheme: light;

  /* Surfaces */
  --bg:            #F4F7FB;   /* page */
  --bg-tint:       #EAF1FA;   /* subtle bands, map paper */
  --surface:       #FFFFFF;   /* cards */
  --surface-2:     #F8FAFD;   /* nested panels, table header */
  --surface-sunken:#EEF3F9;   /* inputs, tracks */
  --border:        #E1E8F1;
  --border-strong: #CBD6E4;

  /* Ink */
  --ink:    #0E1A2B;
  --ink-2:  #33445C;
  --muted:  #5D6E86;
  --faint:  #8A99AE;

  /* Brand (sky blue) */
  --brand-50:  #EAF3FF;
  --brand-100: #D3E6FF;
  --brand-200: #A9CCFF;
  --brand-500: #2F7BEF;
  --brand-600: #1D63D6;   /* primary buttons, links (5.5:1 on white) */
  --brand-700: #1750B0;

  /* Semantic: fill / soft background / readable ink */
  --ok:        #12A594;  --ok-soft:     #E2F6F3;  --ok-ink:     #0A6B5F;
  --info:      #1B9AD6;  --info-soft:   #E4F4FC;  --info-ink:   #0B6A99;
  --warn:      #F2A900;  --warn-soft:   #FFF4D9;  --warn-ink:   #8A5300;
  --high:      #F97316;  --high-soft:   #FFEDE0;  --high-ink:   #A8420A;
  --danger:    #E5432D;  --danger-soft: #FDECE8;  --danger-ink: #B42318;
  --critical:  #D92D20;                            /* solid badge bg, white text */

  /* Map / chart semantics (from PLAN.md) */
  --route-expected: #0E9F8E;   /* teal dashed planned corridor */
  --route-reported: #E5432D;   /* vermilion reported GPS */
  --route-other:    #9AA9BD;   /* non-selected drones */
  --chart-1:#1D63D6; --chart-2:#12A594; --chart-3:#F97316; --chart-4:#7A5AF8; --chart-5:#F2A900; --chart-6:#8A99AE;

  /* Elevation */
  --shadow-1: 0 1px 2px rgba(16,35,63,.05), 0 1px 1px rgba(16,35,63,.03);
  --shadow-2: 0 1px 2px rgba(16,35,63,.04), 0 10px 28px -14px rgba(16,35,63,.16);
  --shadow-3: 0 2px 4px rgba(16,35,63,.05), 0 22px 48px -16px rgba(16,35,63,.22);
  --ring: 0 0 0 3px rgba(47,123,239,.35);

  /* Shape & spacing (4 px base) */
  --r-sm: 8px; --r-md: 12px; --r-lg: 16px; --r-xl: 24px; --r-pill: 999px;
  --space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px; --space-5:24px; --space-6:32px; --space-7:48px; --space-8:64px;

  /* Motion */
  --ease-out: cubic-bezier(.22,1,.36,1);
  --ease-in-out: cubic-bezier(.65,0,.35,1);
  --dur-fast: 140ms; --dur-base: 260ms; --dur-slow: 480ms;

  /* Layers */
  --z-sticky: 20; --z-sidebar: 40; --z-drawer: 60; --z-modal: 70; --z-toast: 80;
}
```

Verify every text/background pair reaches WCAG AA (4.5:1 body, 3:1 large text and UI components). Use the `*-ink` colours for text on `*-soft` tints, never the raw fill colour.

### 4.2 Severity and status mapping (single source of truth in `lib/semantics.ts`)

| Value | Style |
|---|---|
| Severity `Critical` | solid `--critical` badge, white text, pulsing dot |
| `High` | `--high-soft` bg, `--high-ink` text |
| `Medium` | `--warn-soft` bg, `--warn-ink` text |
| `Low` | `--ok-soft` bg, `--ok-ink` text |
| `Info` | `--surface-sunken` bg, `--ink-2` text |
| Alert status `Active` / `Acknowledged` / `Resolved` | danger-soft / warn-soft / ok-soft |
| Drone `security_status`: `Normal` / `GPS Spoofed` / `Network Warning` | ok / danger / warn |
| Mode `Patrol` | ok · `At base` / `Returned to base` → neutral · `Attitude hold` → warn · any hold/return in progress → info · unknown → neutral |
| GPS status `Under Attack` / `Alert` / else, Network `Compromised` / `Warning` / else | danger / warn / ok |
| `SIM` / `SIMULATED` | always a visible amber outlined badge with a small flask icon |

Every status must also carry a **text label and an icon**, never colour alone.

### 4.3 Typography (self-hosted via npm)

- **Display / page titles:** *Fraunces* (variable serif) — editorial personality, used for page `h1`, hero numbers on the threat banner.
- **UI / body:** *Manrope* (variable) — 14.5 px / 22 px body.
- **Instrument numerals, codes, coordinates, eyebrow labels:** *JetBrains Mono* with `font-variant-numeric: tabular-nums`.

Packages: `@fontsource-variable/fraunces`, `@fontsource-variable/manrope`, `@fontsource-variable/jetbrains-mono`. Check each package's README for the right CSS entry file, and fall back to `@fontsource/<name>` static weights if a variable build is unavailable. Import only Latin subsets. Use `font-display: swap`.

Scale: page title 32/38 (Fraunces 600) · card title 17/24 (Manrope 700) · eyebrow 11/16 mono, uppercase, letter-spacing .08em, colour `--brand-700` · KPI value 32/36 mono semibold · table text 13.5/20 · caption 12/16.

### 4.4 Layout, depth, texture
- Page background `--bg` with a very faint chart-paper grid in the top region (CSS gradient or inline `data:` SVG pattern, ≤ 4 % opacity) and two huge, blurred, low-opacity radial blobs (sky blue top-left, teal bottom-right) fixed behind content. Must never reduce text contrast.
- Cards: white, 1 px `--border`, radius 16, `--shadow-2`; hover lift only on interactive cards.
- Max content width 1440 px, gutters 24 px (16 px on mobile), 12-column grid, 20–24 px gaps.
- Use whitespace generously; reduce the number of tables on screen at once by using cards, lists, timelines and charts where they communicate better.

### 4.5 Iconography and brand
- Use **`lucide-react`** (tree-shaken, stroke 1.75). Examples: `LayoutDashboard`, `Radar`, `Plane`, `Cpu`, `Route`, `Network`, `FlaskConical`, `LifeBuoy`, `BellRing`, `HeartPulse`, `BarChart3`, `ScrollText`, `FileText`, `ShieldCheck`, `Lock`, `Volume2`, `VolumeX`, `Menu`, `X`, `Search`, `Download`, `AlertTriangle`, `CheckCircle2`, `ChevronDown`.
- Create an inline-SVG logo mark `components/layout/Logo.tsx`: a shield containing a small aircraft with two radar arcs, in brand blue → teal gradient. Wordmark "SkySentinel" in Fraunces. Replace the `✈` glyph in the sidebar brand.
- All decorative icons `aria-hidden`; icon-only buttons need `aria-label`.

---

## 5. Motion system

**Library:** `motion` (the Framer Motion successor; `import … from "motion/react"`). Wrap the app in `<MotionConfig reducedMotion="user">`.

### 5.1 Principles
- Motion explains cause and effect (something arrived, changed, completed). No gratuitous looping on content people are trying to read.
- Fast and light: micro-interactions 120–180 ms, standard transitions 240–320 ms, page/hero 400–500 ms. Use `--ease-out` for entrances and `--ease-in-out` for movement.
- Springs for physical things: `{ type: "spring", stiffness: 260, damping: 26 }`.
- Animate `transform` and `opacity` only. Never animate `width/height/top/left` on large trees (exception: bar/meter fills use `transform: scaleX` with `transform-origin: left`).
- **Do not re-animate everything on every 8 s poll.** Animate on first mount, and animate only *newly inserted* items afterwards (compare ids). Use stable `key`s.
- Cap simultaneous infinite animations (threat pulse, map ripples, "live" dot). Pause infinite animations when the tab is hidden.
- Reduced motion: `MotionConfig reducedMotion="user"` plus a CSS `@media (prefers-reduced-motion: reduce)` that removes loops, parallax, count-ups and large translations, keeping at most instant or 100 ms opacity changes. Content must be visible without any animation completing.

### 5.2 Catalogue (implement all)

| Where | Animation |
|---|---|
| First load | Branded splash: logo draws in (SVG `pathLength`), radar arc sweeps, then fades to the app. Keep a visually hidden `role="status"` text "Connecting to flight control…". |
| Page change | Content fades + rises 8 px over 320 ms (enter-only, no blocking exit), children stagger 40 ms (max 8 items). Scroll to top. |
| Sidebar | Active item has a pill background that **slides between items** with `layoutId`. Hover nudges icon 2 px. Alert badge "pops" (scale 1.25 → 1) when the count changes. Groups collapse/expand. Mobile drawer slides in with a scrim fade. |
| Topbar | "Live" dot gently pulses; a thin progress line under the topbar animates across during each 8 s refresh. UTC clock ticks. |
| KPI cards | Count-up (0 → value, 900 ms ease-out) on first mount and on value change; sparkline path draws; status ring colour cross-fades; hover lift 2 px + shadow. A KPI that turns `danger` gets one attention shake (4 px, 400 ms) then stays still. |
| Threat banner | `All clear`: slow breathing glow. `Elevated`: amber steady. `Under attack`: vermilion with expanding radar-pulse rings behind the shield icon. |
| Tables / lists | Row stagger on first load only. **New rows** (new alert, incident, packet) slide down + a background highlight that fades over 1.6 s. Removed rows collapse out. Hover row tint. |
| Toasts | Slide in from top-right with spring; progress bar for auto-dismiss; pause on hover; swipe/Esc to dismiss. |
| Buttons | Press scale .98, subtle ripple on primary, loading spinner replaces icon, success state morphs to a check for 1.2 s. |
| Forms | Focus ring grows in; field-level error shakes once; successful save flashes a green check at the submit button. |
| Drawers / modals | Slide (drawer) or scale-fade (modal) with backdrop blur-in; focus trap; `Esc` closes. |
| Charts | Bars grow from zero (600 ms, stagger 50 ms); trend line draws with `pathLength` then area fades in; donut sweeps; feature-importance bars grow; confusion matrix cells scale-in with count-up; hover crosshair + tooltip follows pointer with a spring. |
| Map | Expected route "marching ants" (dash offset loop); reported path draws in; spoofed fixes get expanding ripple rings; deviation segment flashes then settles; aircraft marker glides to its new position and **rotates to its heading** (transition 800 ms); selected drone halo pulses softly. |
| Flight strip | Instrument tiles cross-fade the value (no count-up here, tests compare text); signal and battery meters animate their fill; patrol-active state shows a thin animated progress ring around the aircraft chip with a 3.5 s cycle. |
| Simulation | Run button turns into a scanning shimmer; on completion the "execution trace" steps reveal one by one (160 ms stagger) with check icons; the card gets a brief amber outline pulse. |
| Recovery | Executing an action animates the drone's mode pill (cross-fade + scale) and drops a success toast. Recommended action button has a soft attention glow. |
| Loading | Skeleton shimmer blocks that match final layout (cards, rows, charts). Never show only bare text. Re-fetches after the first load must **not** flash skeletons (stale-while-revalidate, with a subtle "refreshing" indicator). |
| Empty states | Small illustrated SVG (e.g. a calm radar, an empty shield) with friendly copy and the next action button. |
| Command palette (stretch) | `Ctrl/Cmd+K` palette to jump to any page; scale-fade entrance; results highlight. |

Shared variants live in `src/lib/motion.ts` (`fadeUp`, `stagger`, `popIn`, `slideInRight`, `springSoft`) so every page uses the same feel.

---

## 6. Architecture and technical decisions

### 6.1 Dependencies to add (frontend only)
```
cd frontend
npm.cmd install motion lucide-react clsx @fontsource-variable/fraunces @fontsource-variable/manrope @fontsource-variable/jetbrains-mono
```
(On macOS/Linux use `npm`.) Keep `react`, `react-dom`, `leaflet`, `vite`, `typescript`, `@playwright/test`. Verify package names exist on npm before installing.

### 6.2 `vite.config.js`
Keep the dev proxy. Add:
```js
export default {
  server: { host: "127.0.0.1", proxy: { "/api": "http://127.0.0.1:8000" } },
  build: { assetsInlineLimit: 0 },   // fonts must stay same-origin files (CSP)
};
```
Keep the file working without new plugins. Lazy-load pages with `React.lazy` + `Suspense` (skeleton fallback) to keep the initial bundle small.

### 6.3 Proposed folder structure
```
frontend/src/
  main.tsx                     # bootstrap only: fonts, styles, <App/>
  App.tsx                      # providers + AppShell + section switch
  styles/
    tokens.css  base.css  layout.css  animations.css  leaflet-overrides.css
  lib/
    api.ts                     # request() (same behaviour as today), typed helpers
    format.ts                  # utcTime(), dateTime(), relativeTime(), pct(), n()
    semantics.ts               # severity/status -> {tone, icon, label}
    motion.ts                  # shared variants and easing
    sound.ts                   # critical beep (Web Audio, same params as today)
    hooks.ts                   # usePolling, useCountUp, useHashSection, useLiveRegion, useInView
    config.ts                  # OPS_REGION = "Chennai", default map centre label, etc.
  context/
    ApiContext.tsx  SessionContext.tsx  ToastContext.tsx
  components/
    layout/  AppShell, Sidebar, Topbar, PageHeader, ThreatBanner, Logo, Splash
    ui/      Button, Card, Badge, SeverityBadge, StatusBadge, SimBadge, StatCard,
             Field, Input, Select, Switch, Checkbox, SearchField, DateField,
             DataTable, Drawer, Modal, ConfirmDialog, Toast, Skeleton, EmptyState,
             Meter, RingGauge, Sparkline, Tabs, Tooltip, Timeline, Stepper
    charts/  TrendChart, BarList, Donut, ConfusionMatrix
    map/     FlightMap (replaces Chart.tsx), mapIcons.ts
  features/
    watch/   FleetChips, FlightStrip, ScenarioControls, IncidentLedger, DetectorEvaluation
  pages/     (keep the 14 existing files and their export names; redesign inside)
  Chart.tsx  # thin re-export of FlightMap so imports keep working
  Archive.tsx  # keep file + behaviour; restyle
  types.ts   # keep; extend with typed API response models (replace `any`)
```
Keep existing component export names (`DashboardOverview`, `FleetHealthPage`, `DroneManagementPage`, `LiveTrackingPage`, `DeviationsPage`, `MlAnalysisPage`, `NetworkSecurityPage`, `SimulationPage`, `RecoveryPage`, `AlertsPage`, `AnalyticsPage`, `LogsPage`, `ReportsPage`, `AdminPage`, `Chart`, `Archive`) so nothing else breaks.

### 6.4 Refactoring `main.tsx`
Extract, without changing behaviour:
- `lib/api.ts` → the existing `request()` (prefix `/api/`, error `body.detail || "Flight service unavailable"`).
- `useWatchData()` hook → snapshot + dashboard + 8 s polling + stale ticket logic + critical-alert sound trigger.
- `usePatrol()` hook → the 3.5 s continuous-patrol loop.
- `features/watch/*` → the Flight Watch workspace pieces.
- `App.tsx` → shell, section state, props passed to pages **exactly as today** (same prop names and callbacks).

### 6.5 Routing
Add lightweight **hash-based section sync** (`#/dashboard`, `#/alerts`, …) with a `useHashSection` hook: initial section from the hash (default `dashboard`), updates the hash when the section changes, supports back/forward. `page.goto("/")` must still land on the dashboard. No router library.

### 6.6 CSS approach
- Plain CSS with tokens. One CSS file per component group, imported by the component. Use class names with a prefix (`ss-card`, `ss-btn`, `ss-table`) — **no bare element selectors** except a small reset in `base.css`.
- Keep the class names that tests rely on (`card`, `archive`, see section 13). Apply them in addition to new classes, e.g. `className="ss-card card"`.
- No inline styles except dynamic values (CSS custom properties for percentages, colours, delays).

### 6.7 Data/feedback layer
- `ToastContext`: replaces `notice`/`error` paragraphs everywhere. Success/info/warn/error variants, `role="status"` (polite) or `role="alert"` (error), stacked, dismissible. Persistent page-level errors (e.g. "Retry") stay as an inline banner with `role="alert"` and the same Retry button.
- Stale-while-revalidate: keep previous data on screen while re-fetching; show a small "Updated 3 s ago" with a spinning refresh icon in the card header.
- Type the responses (Appendix A) and remove `any` where practical.

---

## 7. Component library spec

Build these once, then use them on every page. Each needs hover, focus-visible, active, disabled, loading and reduced-motion states.

| Component | Spec |
|---|---|
| `Button` | variants `primary` (brand-600 fill), `secondary` (white + border), `ghost`, `danger` (danger-soft + danger-ink, solid on hover), `icon`; sizes sm/md/lg; props `loading`, `icon`, `iconRight`; keeps native `<button>` + `disabled`; tooltip explaining *why* when disabled for viewers ("Operator login required") |
| `Card` | slots: `eyebrow`, `title`, `description`, `actions`, `footer`; variants `default`, `tinted` (danger/warn/ok left accent bar), `interactive` (hover lift); always includes class `card` |
| `StatCard` | eyebrow label (mono uppercase), animated value, sub-text, icon chip, optional sparkline, tone (`ok/warn/danger/neutral`), optional `onClick` (renders a real `<button>` when clickable) |
| `Badge` family | `Badge`, `SeverityBadge`, `StatusBadge`, `SimBadge`; pill, icon + text, tones per section 4.2 |
| `Field`/`Input`/`Select`/`SearchField`/`DateField` | label above, helper text, error text with `aria-describedby`; **native `<select>` and `<input>` underneath** (styled with `appearance:none` plus a chevron) so labels, `getByLabel` and `selectOption` keep working |
| `Switch`/`Checkbox` | accessible native checkbox inside, animated thumb/check; keep visible label text |
| `DataTable` | semantic `<table>` with `thead/tbody/tr`, sticky header, hover row, optional sticky first column, empty state, skeleton rows, `new row` highlight, horizontal scroll container that never causes page overflow; on ≤ 640 px optionally stacks cells as labelled blocks |
| `Drawer` | right slide-over (width 440 px, full width on mobile) for detail views; focus trap, Esc, backdrop |
| `Modal`/`ConfirmDialog` | centred, scale-fade; used for safety-critical actions (see Recovery) |
| `Toast` | section 6.7 |
| `Skeleton` | shimmer, variants text/card/row/chart |
| `EmptyState` | inline SVG illustration + title + description + optional action |
| `Meter`/`RingGauge`/`Sparkline` | battery, GPS signal, confidence, threat level; animated fill; colour shifts at thresholds (battery < `low_battery_pct`, default 25, turns danger) |
| `Timeline` | vertical list with severity rail, time, title, body, trailing action (used by incident ledger, threat feed, audit trail) |
| `Stepper` | animated sequential steps (simulation trace) |
| `Tabs`, `Tooltip` | accessible, keyboard operable |
| `PageHeader` | eyebrow, serif `h1`, description, right-aligned actions slot, optional "last updated" |

---

## 8. App shell spec

### 8.1 Wireframe (desktop ≥ 1200 px)

```
┌────────────────┬─────────────────────────────────────────────────────────────────┐
│ [logo] SkySent.│  Security Dashboard            GPS: Secure  NET: Secure  [sound]  │
│                │  ─────────────── refresh progress line ─────────────  UTC 14:02:11│
│ OPERATIONS     │                                                  ● Live   [role]  │
│  ▸ Dashboard   ├─────────────────────────────────────────────────────────────────┤
│    Live GPS    │  GROUND CONTROL / CHENNAI                                         │
│    Drones      │  Flight watch.                          3 aircraft on station     │
│    Fleet Health│                                                                   │
│ THREAT INTEL   │  ┌─ Threat level ───────────────┐ ┌KPI┐ ┌KPI┐ ┌KPI┐ ┌KPI┐ ┌KPI┐ │
│    ML & Spoof. │  │  (shield)  ALL CLEAR  ring   │ │   │ │   │ │   │ │   │ │   │ │
│    Deviations  │  └──────────────────────────────┘ └───┘ └───┘ └───┘ └───┘ └───┘ │
│    Network     │  ┌ Recent attack history ┐ ┌ Latest drone activity ┐              │
│    Alerts (3)  │  └───────────────────────┘ └───────────────────────┘              │
│ RESPONSE       │  ┌ fleet chips ─────────────────────────────────────────────────┐ │
│    Simulation  │  ┌ Map (large) ──────────────────────────┐ ┌ Flight strip ────┐  │
│    Recovery    │  │                                       │ │ instruments ×6   │  │
│ INSIGHTS/ADMIN │  │                                       │ │ controls         │  │
│    Analytics   │  └───────────────────────────────────────┘ └──────────────────┘  │
│    Logs        │  ┌ Incident ledger (timeline) ──────────────────────────────────┐ │
│    Reports     │  └ Archive · Detector evaluation ────────────────────────────────┘ │
│    Admin       │                                                                   │
│ ─ AES-256-GCM  │                                                                   │
│ ─ Role/Sim mode│                                                                   │
└────────────────┴─────────────────────────────────────────────────────────────────┘
```

### 8.2 Sidebar
- **Use `<nav aria-label="Primary">`, not `<aside>`** (the e2e spec uses `locator("aside")` for the flight strip; section 13). Width 264 px, white, right border, sticky full height, scrolls internally.
- Four labelled groups (labels are small mono eyebrows):
  - **Operations:** Security Dashboard, Live GPS Tracking, Drone Management, Multi-Drone Health
  - **Threat Intelligence:** ML & Spoofing Analysis, Flight Deviations, Network & Comms, Security Alerts
  - **Response:** Attack Simulation, Autonomous Recovery
  - **Insights & Admin:** Security Analytics, Security Logs, Report Generation, Admin Management
- Item labels **must be exactly the 14 existing strings**. Each item is a `<button>` with `aria-current="page"` when active, a Lucide icon, and (for Security Alerts) the red count badge.
- Brand block (logo + "SkySentinel") at top; clicking returns to the dashboard.
- Footer card: "AES-256-GCM Telemetry" with a lock icon and green dot, `Role: {snapshot.role ?? "connecting"}` as a role badge, and a small amber "Simulation environment" note.
- ≤ 960 px: becomes an off-canvas drawer (button with `aria-label="Toggle navigation"` in the topbar, as today), closes on selection, scrim, Esc, focus trap.

### 8.3 Topbar
Sticky, translucent white with blur, 1 px bottom border, height 64 px. Left: menu toggle (mobile) + breadcrumb ("SkySentinel / {current page}"). Right: GPS status pill (`GPS: {gps_security_status}`), NET status pill (`NET: {network_security_status}`), sound toggle button with `Volume2/VolumeX` icon and text "Alerts"/"Muted", live UTC clock, "Live" indicator, "Simulation" badge. Keep tooltip "Toggle critical alert audio". On ≤ 640 px hide pills (as today) but keep sound + menu.

### 8.4 Page header
Every page uses `PageHeader` (eyebrow + serif `h1` + description + actions). The dashboard keeps the exact heading **"Flight watch."** (see section 13) with the eyebrow "GROUND CONTROL / {OPS_REGION}" and "{n} aircraft on station" on the right. **Other pages must not repeat the Flight-watch intro**; they show their own title (use the nav label as `h1`). Page-level `h1` text must not duplicate any string in the test contract (e.g. don't make the h1 "Live Alerts & Notification History").

### 8.5 Global states
- Loading first data: `Splash` then skeleton layout.
- Error: inline banner (`role="alert"`) with the message and a **Retry** button, plus an error toast on mutation failure.
- Success notices → toasts (but see section 13 for strings that must appear in the DOM).

---

## 9. Page-by-page specification

For each page: keep all data + actions (section 3.4), keep the listed strings, and apply the new components and motion.

### 9.1 Security Dashboard (`dashboard`)
Composition (top → bottom):
1. **PageHeader**: eyebrow "GROUND CONTROL / CHENNAI" (from `config.ts`), `h1` **Flight watch.** (period styled in brand colour), right side "{fleet.length} aircraft on station" and "Updated Ns ago".
2. **Threat level hero** (spans 2 columns): shield icon with animated state, big Fraunces headline ("All systems secure" / "Elevated activity" / "Under attack"), derived from `gps_security_status` + `network_security_status`, with two status chips (GPS / NET) and a short sentence. Radar-pulse when under attack.
3. **KPI cards** — all seven, same labels and navigation targets, as real `<button>`s:
   REGISTERED DRONES → `drones` · CURRENTLY ACTIVE (sub: "{normal_drones} operating normally") → `health` · GPS SPOOFED DRONES (sub: "Hold / recovery active" or "All corridors clean") → `ml` · DETECTED CYBERATTACKS → `logs` · CRITICAL / HIGH ALERTS (sub: "{active_alerts} total active alerts") → `alerts` · NETWORK SECURITY → `network` · GPS SECURITY STATUS → `tracking`. Tone follows the same rules as the current `ok/warn/danger` classes. Add icon chips and count-up.
4. Two cards: **Recent attack history** (top 6 `recent_attacks`: alert code, `SIM` badge, drone, attack type, severity badge, status badge; button "Alert Centre" → `alerts`; empty state keeps the existing copy about using Attack Simulation) and **Latest drone activity** (top 6 `latest_activity`: UTC time, drone, event, status; button "All Logs" → `logs`). Render as `Timeline`/compact lists; keep these two headings verbatim.
5. **Flight Watch workspace** (below, same page — see 9.1.1).

#### 9.1.1 Flight Watch workspace (formerly inline in `main.tsx`)
- **Fleet chips** (`aria-label="Select aircraft"`): one `<button aria-pressed>` per drone showing code (`a.code ?? "DRN / 00"+(id+1)`), name, mode, plus a mini battery meter and mode dot. Selecting also stops live patrol and clears the notice (existing logic). Accessible name must still contain the drone name (e.g. `Beta-Rotor`).
- **Trajectory card**: eyebrow TRAJECTORY, title "Flight chart", stamp `13° N · 80° E` (from config), `FlightMap` (section 10), legend row: expected route, reported GPS, trusted fix (use proper line/marker swatches, not text glyphs).
- **Flight strip** — a single `<aside>` (the only `<aside>` on the page) containing:
  - eyebrow "FLIGHT STRIP / 00{id+1}" and **exactly one heading**, an `h2` with the drone name.
  - six instrument tiles inside **`<dl>` → `<div>` → `<dt>` + `<dd>`**: Speed (km/h), GPS signal (%), Acceleration (m/s²), Gyroscope (rad/s), Latitude (° N), Longitude (° E). Values from the last `track` sample (`toFixed(4)` for lat/lon, `1` otherwise, `0.0` when empty). Value uses mono numerals, unit in `<em>`. Signal tile gets a ring/meter.
  - viewer note: "Viewer access · flight controls locked" with a lock icon.
  - `<fieldset class="controls" disabled={role==="viewer"}>`: native `<select id="scenario">` with `<label for="scenario">Demo scenario</label>` (options by value/label: `normal` Normal flight, `gps` GPS deviation, `unknown` Unknown sender, `duplicate` Duplicate sequence, `integrity` Integrity failure, `rate` Traffic burst), primary button **Run scenario** (disabled when busy or mode ≠ `Patrol`), then **Start continuous patrol** / **Pause patrol** when mode is `Patrol`, otherwise **Resume patrol** (if mode is `At base`) / **Return to base**. Same `run()` semantics as today.
  - status line `role="status"`: "Updating flight record…" while busy, else the notice, else the mode.
- **Incident ledger**: eyebrow SECURITY HISTORY, title "Incident ledger", native `<select aria-label="Filter ledger">` with options `All aircraft` and `Selected aircraft`. Render as a `<ol>` of `<li>` timeline items: `UTC time`, **kind** (bold), `"{drone name} · {detail} Model score N%"`, severity badge, then an **Acknowledge** button when `status==="Open"` and role isn't viewer, else the status text. New incidents slide in with a highlight.
- **Archive** (`<details class="archive">`, summary text exactly **Investigate past incidents**): form with `<label>Search history</label>` input (placeholder "Aircraft, event or status", maxlength 100), severity select (All severities / Info / Medium / High), button **Search archive**, status line ("{n} records loaded" / "No matching incidents" / "Searching…"), results in `<ol>` of `<li>` (inside `.archive`), buttons **Load older records** and **Export loaded records** (downloads `skysentinel-incidents.json`). Restyle richly (animated open/close, chip-style filters) but keep behaviour and the strings.
- **Detector evaluation**: heading "Detector evaluation", button **View test results** / **Hide results** (`GET /api/evaluation`). When open, show metric chips (precision, recall, F1, train/held-out counts, animated) **and keep one plain sentence** in a single element: `"{train} training samples · {test} held-out samples · Precision {x}% · Recall {y}% · F1 {z}"` (e.g. contains "400 held-out samples"). Chips must not repeat that exact phrase.

### 9.2 Live GPS Tracking (`tracking`)
- Header card/section: eyebrow "LIVE GPS TRACKING & CORRIDOR COMPARISON", title **Multi-Drone Tactical Map**.
- **Map as the hero**, large (min-height 440 px desktop, ~60 vh), with **floating glass control panels** over it: top-left layer controls — a `Switch` whose label is exactly **"Show all drones simultaneously"** (default on; native checkbox) and a native `<select aria-label="Focus aircraft">` listing `{code ?? "DRN-00"+(id+1)} · {name}`; top-right legend (planned route, actual reported GPS, suspicious/deviated position in vermilion, trusted inertial fix); bottom-left live coordinate readout; bottom-right zoom + recentre buttons. Clicking a marker selects that drone (`onSelectDrone`).
- Below, two cards:
  - **"{name} Live Fix"** (eyebrow "SELECTED MARKER TELEMETRY · {code}"): `dl` with Reported Lat/Lon (5 dp), Expected Lat/Lon, Corridor Deviation (m, with a small meter against the deviation threshold), Classification (badge), Speed/Signal, GPS/Mode. Empty message "No telemetry history recorded yet."
  - **"Recent Waypoints ({n})"**: last 12 samples reversed, as a timeline/table with `#seq`, coordinates (4 dp), deviation bar, classification badge (`GPS Spoofed` danger).

### 9.3 Drone Management (`drones`)
- **Register New Drone** card (eyebrow FLEET PROVISIONING): fields Drone Name (required, placeholder **"e.g. Delta-Hawk"**), Unique Code (optional, placeholder "Auto (DRN-004)"), Airframe Model (default "Quad-Rotor UAV"), Battery % (0–100, step .5, default 98), Altitude m (0–5000, default 135), Base Latitude (default 13.05), Base Longitude (default 80.214). Submit button **Register Drone** (shows "Operator Login Required" and is disabled for viewers). Success message pattern kept: `Registered {name} ({code}) with ID {id}.`
- **Drone Detail Inspector** card: placeholder text until selected; then drone name + code, status badges, and tiles: Unique ID, Security Status, Battery (meter), Speed/Altitude, Latitude, Longitude, GPS Connectivity, Comms Link; buttons **Track on Live Map** (primary) and **Edit Details**.
- **Edit** card (slides open when editing): Name, Model, Battery %, Altitude, Active/Standby select, **Save Changes**, **Cancel**. Success pattern: `Updated {name}.`
- **All Registered Drones ({n})** card: search input (placeholder "Search name, code, model…", `aria-label="Search drones"`), status select (`aria-label="Filter drone status"`: All statuses / Normal / GPS Spoofed / Network Warning / Patrol / At base). **Keep a real `<table>`** with `<tr>` rows (e2e finds `tr` containing the drone name): columns ID/Code, Name + model, Status badge, Battery meter, Speed/Alt, Coordinates, GPS/Comms, Actions (**Details**, **Edit**, **Delete**). Delete stays a single click (disabled for viewers or if only one drone remains), the row animates out, success pattern `Deleted {name} ({code}).` An optional confirm step is allowed **only if you update the e2e spec** (default: keep single click).
- Filter changes re-fetch (`GET /drones?q&status`), debounce search 250 ms.

### 9.4 ML & Spoofing Analysis (`ml`)
- Loading: skeleton KPIs + cards (keep `role="status"` text "Loading Random Forest evaluation and telemetry classifications…" visually hidden).
- **6 KPIs**: MODEL ACCURACY (`accuracy×100`, sub "{train} train / {test} held-out"), PRECISION (SPOOFED) (sub "Random Forest (100 trees)"), RECALL (SPOOFED) (sub "Flight-level holdout"), F1-SCORE (4 dp, sub "Seed {seed}"), LIVE NORMAL PREDICTIONS (sub "Of {total} telemetry fixes"), LIVE SPOOFED PREDICTIONS (danger if > 0). Use ring gauges for the %-metrics.
- **Confusion Matrix** card (eyebrow "HELD-OUT EVALUATION (N={test})", title exactly **Confusion Matrix**): 2×2 heatmap, cells labelled TN/FP/FN/TP with counts that count-up, diagonal teal, off-diagonal amber, axis labels "Actual / Predicted". Keep it a semantic table.
- **Feature Importance** card (title exactly **Feature Importance**, eyebrow "SENSOR ATTRIBUTE WEIGHTS"): bars sorted descending, animated, percent labels.
- **Prediction Inspector** (opens as a `Drawer` or inline card): eyebrow `INDIVIDUAL PREDICTION INSPECTOR · SEQ #{seq}`, title "{drone_name} · {classification}", reason text (danger-ink if spoofed), tiles: ML Spoof Probability, Prediction Confidence, Threat Severity, Corridor Deviation, Speed/Accel/Gyro, GPS Signal Strength.
- **Prediction History & Sensor Comparison ({n})**: filters (drone select, classification select), table columns Time (UTC), Drone, Classification badge, Confidence "{c}% (ML {s}%)", Severity, Offset, Reason, **Details** button.

### 9.5 Flight Deviations (`deviations`)
Card eyebrow "FLIGHT PATH DEVIATION DETECTION", title "Route Deviation & GPS Jump History ({n})". Filters: drone select, severity select (All / Critical / High / Medium). Table: Time (UTC), Drone (+`SIM` badge), Expected, Detected (4 dp), **Offset / Jump** (bold `{distance_m} m` coloured by severity, sub "Thresh {threshold_m}m · Jump {jump_m}m" — add a tiny threshold-vs-offset bar), Reason, **Highlight** button → `onFocusMap(drone_id)`. Keep the existing empty-state copy and add an illustration.

### 9.6 Network & Comms (`network`)
- **4 KPIs**: AES-256-GCM ENCRYPTION (`encrypted_pct`%, sub "{total_packets} captured packets"), AUTH INTEGRITY RATE (sub "AAD & nonce verified"), TRUSTED / BLOCKED NODES (`trusted / blocked`), INJECTION / MITM FLAGS (`injection / mitm`, sub "Replay: {n} · Unauth: {n}", danger if sum > 0).
- Optional visual header: small **network topology diagram** (GCS controller ⇄ each device) built from `devices[]`, with animated packet dots along links; blocked nodes greyed with a lock; threat packets shown in vermilion. Decorative + `aria-hidden`; the tables stay the source of truth.
- **Trusted & Blocked Devices** (title exact; eyebrow "ACCESS CONTROL REGISTRY"): table Device UID (mono), Name + "ip · mac", status badge, **Block** (danger) / **Trust** (primary). Message `Device {uid} marked as Blocked|Trusted.`
- **Register Trusted Device** (eyebrow "WHITELIST PROVISIONING"): Device UID (placeholder "e.g. RELAY-NODE-04"), Device Label (placeholder "e.g. Field Relay Station"), IP Address (default `10.42.1.50`), button **Add Trusted Device**; message "Trusted device added."
- **Inbound & Outbound Traffic Stream ({n})** (eyebrow "SECURE COMMUNICATION & PACKET INSPECTOR"): **Threats only** checkbox, direction select (`aria-label="Filter traffic direction"`: All traffic / Inbound / Outbound). Table: Time (UTC), Dir (arrow icons), `src → dst`, device UID, `size B · protocol`, auth status badge (non-"Authenticated" = danger, with lock/alert icon), detail + `SIM` badge, **Block** for rows with a `threat_type` and `device_uid !== "GCS-CTRL-01"`.

### 9.7 Attack Simulation (`simulation`)
- Intro card: eyebrow "CONTROLLED CYBER RANGE · [SIMULATED EVENTS ONLY]", title **Attack Simulation Centre**, target-drone `<select aria-label="Simulation target drone">` (`{code} · {name} ({mode})`), and the existing explanation paragraph with **[SIMULATED]** emphasised. Add a persistent amber "Sandbox — no real aircraft are affected" strip.
- **7 attack cards** (3-column grid): key, label, severity, description (use the exact current texts): GPS Spoofing Attack (Critical), Unauthorized Device Access (High), Packet Injection Attempt (High), Replay Attack (Medium), Suspicious Network Traffic (Critical), Abnormal Drone Location Changes (Critical), Communication Interruption (Critical). Each has `SIMULATED` badge, severity badge, an icon, and a danger-style button whose accessible name is **"Simulate {label}"** (e.g. "Simulate GPS Spoofing Attack"; shows "Simulating…" while running; all disabled while one runs or for viewers).
- **Execution trace** card (amber border) after a run: eyebrow "[SIMULATED] EXECUTION TRACE", title **"Completed: {label}"**, steps revealed sequentially with check icons, button **Open Recovery Console** (primary) → `onNavigateRecovery`. Errors via toast + inline `role="alert"`.

### 9.8 Autonomous Recovery (`recovery`)
- Intro card: eyebrow "AUTONOMOUS RECOVERY SYSTEM · [SIMULATED FAIL-SAFE]", `h2` exactly **Incident Recovery & Operator Override**, existing disclaimer text.
- **Active Recovery Recommendations ({n})** (rendered only when `status==="Recommended"` items exist; **keep this exact title inside a `.card`**): one card per recommendation with drone name/code, recommended-action badge, reason, and four action buttons (Return to Home, Attitude Hold, Manual Override, Emergency Motor Disarm). The recommended one is `primary` with a soft glow; Emergency Motor Disarm is `danger` and **asks for confirmation** (`ConfirmDialog`) because it is safety-critical (this does not affect the tests). Calls `POST /drones/{id}/recover` with `{action, recovery_id, reason}`.
- **Per-Drone Recovery Controls**: one card per drone with name, mode badge, "GPS: … · Comms: …", and all five actions (Return to Home primary, Attitude Hold, Manual Override, Emergency Motor Disarm danger, Resume Patrol) with `title` tooltips = the current action descriptions.
- Success message exactly: `Simulated recovery '{action}' completed ({status}). Aircraft mode: {mode}.` (toast **and** make sure the text exists once in the DOM while visible).
- **Recovery History ({n})**: table/timeline with Time (UTC), Drone + `SIM`, Recommended, Selected (or "Pending"), Status badge (`Successful` ok, `Failed` danger, else warn), Reason/Outcome.

### 9.9 Security Alerts (`alerts`)
- Card eyebrow "REAL-TIME SECURITY ALERT CENTRE", title **"Live Alerts & Notification History ({n})"** (exact wording).
- Top: severity summary chips (Critical/High/Medium/Low counts, clickable to filter) + a pulsing "Live · refreshing every 4.5 s" indicator.
- Controls: sound toggle button (text **"Critical Sound: ON"/"Critical Sound: OFF"**, icon `Volume2/VolumeX`), search (`aria-label="Search alerts"`, placeholder "Search alert ID, drone, type…"), severity select (`aria-label="Filter alerts by severity"`), attack-type select (`aria-label="Filter alerts by attack type"`).
- Selected alert → **Drawer** with code, attack type, description, drone name (code), severity, confidence ("N/A" if null), time, status, and ack/resolve actions.
- Table: Alert ID (mono + `SIM`), Drone "name (code)", Attack Type, Severity badge, Confidence (`N%` or "—"), Date & Time, Status badge, Actions: **Details**, **Ack** (only if Active), **Resolve** (primary, only if not Resolved). New alert rows slide in with highlight; critical new alert also raises a toast and pulses the sidebar badge.

### 9.10 Multi-Drone Health (`health`)
- Card eyebrow "MULTI-DRONE & HEALTH MONITORING", title **Fleet Health & Security Matrix**, pill "{n} Drones Monitored".
- Grid of drone cards: code, name, model, security badge; **ring gauges for Battery (red under 25 %) and GPS Signal**, tiles for Altitude, Speed, GPS Status, Network/Comm, Sensor Status, Flight Status; warnings in an inline alert list with `AlertTriangle` icons; border/accent tone by danger/warn/ok as today; buttons **Security Report & Activity** (loading "Loading…") and **Focus on Map**.
- Report panel (opens below with animation): eyebrow `INDIVIDUAL DRONE REPORT · {code}`, title "{name} Activity & Security Report", **Export JSON Report** (downloads `{code-lowercase}-security-report.json`) and **Close**; two lists: "Recent Alerts ({n})" (first 8: code, attack, severity, status) and "Activity History ({n})" (first 8: UTC time, kind, detail).

### 9.11 Security Analytics (`analytics`)
- Filter bar (eyebrow "SECURITY ANALYTICS & VISUALIZATION", title **Threat Trends & Telemetry Distribution**): drone select (`aria-label="Filter analytics by drone"`), From/To date inputs (`aria-label="From date"`, `"To date"`), granularity as a segmented control **backed by a native `<select aria-label="Timeframe granularity">`** or a radio group (Daily/Weekly/Monthly).
- 3 KPIs: NORMAL GPS ACTIVITY (sub "{100-spoofPct}% of analyzed frames"), GPS SPOOFED ACTIVITY (sub "{spoofPct}% spoof rate"), NETWORK TRAFFIC (IN / OUT) (sub "{Threats} flagged threat packets"), plus a **donut** of normal vs spoofed.
- **Attack Frequency Over Time** (eyebrow "HISTORICAL SECURITY TREND ({PERIOD})"): smooth area/line chart with gradient fill, grid, axis labels (`label.slice(5)` style short dates), hover crosshair + tooltip, `role="img"` with an `aria-label`, plus a visually hidden data table for screen readers. Empty message "No historical trend points yet."
- Four ranked bar lists, each animated: ATTACK TYPE DISTRIBUTION, SEVERITY DISTRIBUTION (use severity colours), DRONE-WISE ATTACK STATISTICS, RECOVERY ACTION STATISTICS. Empty message "No data for selected filters."

### 9.11b Chart colours
Use the `--chart-*` tokens, ensure ≥ 3:1 contrast against white, never rely on colour only (labels/values always visible).

### 9.12 Security Logs (`logs`)
Card eyebrow "SECURITY LOGS & INCIDENT HISTORY", title **"Complete Audit & Security Log ({n})"**, primary button **Export Security History (JSON)** (downloads `skysentinel-security-logs.json`). Filter bar: search (`aria-label="Search logs"`), drone, category, event type selects, From/To dates (`aria-label="Log date from"` / `"Log date to"`) — render as a tidy chip/filter row with a "Clear filters" action. Table: Timestamp, Drone, Category (default "Telemetry"), Event/Attack (+`SIM`), Severity, Status, **Inspect** (→ Drawer: "Incident #{id} · {kind}", detail, drone, category, severity, status, time). Below: the Archive component in its own card.

### 9.13 Report Generation (`reports`)
Card eyebrow "REPORT GENERATION ENGINE", title **Executive Security & Compliance Reports**, buttons **Download PDF Report** (primary) and **Download CSV Report** with loading → success states (blob download as today, filenames `skysentinel-security-report.pdf|csv`), error via toast. Add a **document-preview visual**: a paper-style sheet illustrating the seven included sections (drone activity summary, GPS spoofing detection results, network security incidents, attack statistics, alert history, recovery history, Random Forest evaluation metrics). 4 KPIs: DRONE ACTIVITY ("{total_drones} Drones", sub "{active} active · {spoofed} spoofed"), GPS DETECTION RESULTS ("{normal} / {spoofed}", sub "Normal / Spoofed ({deviation_count} deviations)"), NETWORK INCIDENTS ("{threat_packets} Threats", sub "Of {total} packets · {blocked} blocked"), ML PERFORMANCE (accuracy %, "F1 {f1}"). Cards: **Attack Statistics** (ranked chips/bars from `attack_stats`; empty "No attacks recorded yet.") and **Latest Records Included** ("{alerts.length} alerts and {recoveries.length} recovery actions staged for export.").

### 9.14 Admin Management (`admin`)
- **Session control** card: eyebrow "ADMIN AUTHENTICATION & ACCESS CONTROL", title "Session Control ({Administrator Unlocked|Read-Only Viewer})" with a large animated lock/unlock icon and role badge. Form: username `<select>` (admin "admin (Full Control)", operator "operator (Full Control)", viewer "viewer (Read-Only)"), password input (required, placeholder "Enter role password"), buttons **Admin Login** and **Logout (Lock Controls)**. **Do not mention any default password in the copy** (finding 12). Messages: `Signed in as {username} ({role}).` and "Signed out. Sensitive operations are now restricted (viewer mode)."
- **Security & ML Thresholds** card (eyebrow "DETECTION THRESHOLD CONFIGURATION"): six numeric fields — Route Deviation (m) `deviation_threshold_m`, ML Spoof Score (0-1) `spoof_score_threshold` (min .1 max .99 step .05), Max Speed (km/h) `speed_threshold_kmh`, Max Accel (m/s²) `accel_threshold_ms2` (step .1), Packet Rate Limit (/s) `rate_limit_per_sec`, Low Battery Warning (%) `low_battery_pct`. Pair each number input with a synced range slider and helper text; button **Save Thresholds** (disabled for viewers); message "Detection thresholds updated across all monitoring modules."
- **Administrative quick links** card: four buttons (Manage Registered Drones → `drones`, Manage Trusted Devices → `network`, Manage Security Alerts → `alerts`, View Security Events → `logs`) as icon tiles.
- **Administrator & System Activity ({n})** audit trail: timeline/table with Time, Actor, Action (mono), Target, Detail.

---

## 10. Map component spec (`components/map/FlightMap.tsx`, re-exported as `Chart`)

Keep the public props: `fleet: Drone[]`, `selected: Drone`, `showAllDrones?: boolean`, `onSelectDrone?: (id) => void`. Keep `role="region"` and **`aria-label="Interactive flight trajectory chart"`** on the host element.

**Look (light, offline-safe):** no tile layer (CSP blocks external tiles). Build an "aviation chart" background: pale blue paper (`--bg-tint`), fine + major graticule lines, subtle sector rings centred on the selected drone's base, a compass rose and north arrow in a corner, light vignette. Leaflet scale control restyled. Tooltips: white card, 1 px border, shadow, mono text.

**Layers (light-theme colours):**
- Planned route: teal dashed (`--route-expected`), **marching-ants** animation via a CSS class on the path; non-selected drones in `--route-other`, thinner.
- Reported GPS path: solid vermilion for the selected drone (`--route-reported`), brand blue for others; draw-in on first render.
- Deviation segments (`classification === "GPS Spoofed"` or `deviation_m > 150`): red dashed line from expected to reported point plus a red circle marker with a **ripple** animation and the existing tooltip `"{name} · Suspicious fix ({n}m)"`.
- Latest reported marker per drone (red if spoofed / mode `Attitude hold`, else orange), tooltip `"{Reported GPS|name} · {lat}, {lon} ({speed} km/h)"`, click selects the drone.
- **Trusted-fix aircraft marker**: replace the `✈` glyph with an inline SVG aircraft in a white circular badge with a teal halo; rotate to heading (bearing from the last two reported points; keep last heading if stationary); permanent tooltip "{name} · trusted fix" below it.

**Behaviour to preserve:** `scrollWheelZoom: false` (enable zoom via +/- buttons and Ctrl+wheel if you want), `minZoom 11`, `maxZoom 19`, `zoomSnap .25`, ResizeObserver → `invalidateSize()`, `fitBounds(...pad(0.35), {animate:false})` only when the selected drone, `showAllDrones` or fleet length changes (not on every poll), cleanup on unmount.

**Performance/animation rule:** stop calling `clearLayers()` on every update. Keep layer objects keyed by drone id/sample seq and update them (`setLatLngs`, `setLatLng`) so CSS animations and marker glide transitions are not restarted every 3.5–8 s. Add new deviation markers only when they first appear.

---

## 11. Responsive spec

| Width | Behaviour |
|---|---|
| ≥ 1280 | Full sidebar + 12-column content, map beside flight strip |
| 961–1279 | Sidebar stays, KPI grid 3–4 columns, flight strip drops under the map |
| ≤ 960 | Sidebar becomes off-canvas drawer; `.workspace`/grids collapse to one column |
| ≤ 640 | 2-column KPI grid, fleet chips scroll horizontally, tables scroll inside their own container or stack, topbar pills hidden, cards padded 16 px, drawers full width, touch targets ≥ 44 px |

**Hard requirement:** at 390×844 there must be **no horizontal page scroll** (`document.documentElement.scrollWidth <= innerWidth`) and the map region must be visible. Test this on every page.

---

## 12. Accessibility spec
- Semantic landmarks: `<header>` (topbar), `<nav aria-label="Primary">`, `<main id="main">`, a "Skip to content" link (first focusable element).
- One `h1` per page; headings in order. Tables keep `<th scope>`.
- Focus ring: `--ring` (3 px brand glow + 2 px white offset) on every interactive element; never remove outlines without replacement.
- Status/feedback: toasts and notices use `role="status"`/`role="alert"`; new critical alerts announced via a polite live region; loading skeletons paired with visually hidden text.
- Forms: every control has a visible `<label>` (or `aria-label` where the existing code already uses one — keep those exact `aria-label`s, they are used by tests).
- Drawers/modals: focus trap, return focus on close, `Esc`.
- Don't convey state by colour only; icons + text always.
- Respect `prefers-reduced-motion` and `forced-colors`.
- Run an automated check (e.g. `@axe-core/playwright` or Lighthouse) on each page and fix serious/critical issues.

---

## 13. Test contract — must keep working

The Playwright specs (`frontend/e2e.spec.ts`, `frontend/production.spec.ts`) rely on the following. Keep them true, or update the spec in the same commit and mention it in the report.

| Needed by test | What must stay true |
|---|---|
| `page.locator("aside")` → flight strip | Exactly **one `<aside>`** in the DOM (the flight strip). Use `<nav>` for the sidebar. The `aside` has **one heading** (`h2` = drone name, e.g. "Alpha-Wing" is the default selection). `page.locator("aside h2")` must equal the selected drone's name. |
| Instrument values | Inside the `aside`: `dl div` rows whose text includes "Longitude" and a `dd` holding the value. It must change after a patrol tick (do not animate/freeze it; no count-up on these `dd`s). |
| Buttons in the aside | **Start continuous patrol**, **Pause patrol**, **Run scenario**, **Return to base**, **Resume patrol** (exact accessible names) |
| Native selects | `getByLabel("Demo scenario")` and `getByLabel("Filter ledger")` must be **native `<select>`** elements (tests call `selectOption`), with option values `duplicate`, `gps` and option labels `All aircraft` / `Selected aircraft` |
| Heading | `getByRole("heading",{name:"Flight watch."})` visible on the dashboard |
| Fleet chips | `getByRole("button",{name:/Beta-Rotor/})` |
| Ledger | `li` elements containing the event kind text (e.g. "Duplicate sequence") with an **Acknowledge** button |
| Mode text | an element whose full text is exactly **"Returned to base"** (the mode label) appears after the recover/resume flow and reload |
| Evaluation | button **View test results**; text matching `/400 held-out samples/` appears in a single element after clicking |
| Map | element labelled `"Interactive flight trajectory chart"` visible at 390 px; no horizontal overflow; no `pageerror`s |
| KPI | text **REGISTERED DRONES** visible on the dashboard (appears once) |
| Nav buttons | exact label strings of the 14 items (section 3.3); do not create other buttons whose accessible name contains the same label on the same page |
| Drone CRUD | placeholder **"e.g. Delta-Hawk"**, button **Register Drone**, text `Registered Echo-Scout…`, a **`<tr>`** containing "Echo-Scout" with a **Delete** button, text `Deleted Echo-Scout…` |
| Simulation | button named **Simulate GPS Spoofing Attack**, text `Completed: GPS Spoofing Attack`, button **Open Recovery Console** |
| Recovery | text **Incident Recovery & Operator Override**; a **`.card`** containing "Active Recovery Recommendations" with a **Return to Home** button; text `Simulated recovery 'Return to Home' completed` |
| Page strings (each must appear exactly once, visible) | **Confusion Matrix**, **Feature Importance**, **Trusted & Blocked Devices**, `Live Alerts & Notification History`, **Fleet Health & Security Matrix**, **Threat Trends & Telemetry Distribution**, `Complete Audit & Security Log`, button **Download PDF Report**, **Security & ML Thresholds** |
| Archive (production spec) | `<details class="archive">` with summary text **Investigate past incidents**; label **Search history**; button **Search archive**; `.archive li` rows; button **Export loaded records** (download name `skysentinel-incidents.json`); text **No matching incidents**; **Run scenario** disabled for the viewer role |
| Motion | With `reducedMotion: "reduce"`, everything above must be visible immediately |

Notes:
- Playwright `getByText(string)` is a case-insensitive substring match and fails in strict mode if more than one visible element matches. Don't duplicate these strings in headings, toasts, tooltips or visually-hidden text on the same page.
- Run tests with the backend (`uvicorn main:create_app --factory --host 127.0.0.1 --port 8000` from `backend/`) and `npm run dev`. Set the env var `CI=1` to use the bundled Chromium instead of Edge. Production spec needs `SKY_PRODUCTION_TEST=1`, `SKY_OPERATOR_PASSWORD`, `SKY_VIEWER_PASSWORD` and the production server.
- If the backend cannot run in your environment, create fixtures that match `types.ts` and Appendix A, loadable only in dev via `?mock=1` (guarded by `import.meta.env.DEV`, tree-shaken from production), so you can still visually verify every page and state.

---

## 14. Implementation plan (phases — commit after each)

**Phase 0 — Baseline.** Install deps, run backend + frontend, take "before" screenshots of all 14 sections at 3 widths, run `npm run build` and the Playwright suite to know the starting state.

**Phase 1 — Foundation.** Install new packages; add fonts; `styles/tokens.css`, `base.css`, `layout.css`, `animations.css`; light `color-scheme`; update `index.html` (title kept, theme-color, color-scheme meta, skip-link target); `vite.config.js` `assetsInlineLimit`; create `lib/*`, contexts; `MotionConfig`; Toast system; hash routing hook.

**Phase 2 — UI kit.** Build every component in section 7 with Storybook-like demo route or a hidden `#/kit` page (dev only) to review states. Include skeletons, empty states, badges, tables, drawer, modal.

**Phase 3 — Shell.** Refactor `main.tsx` into `App.tsx` + hooks; new Sidebar (grouped, `layoutId` pill), Topbar, PageHeader, ThreatBanner, Splash, global error banner. Keep all props/callbacks to pages unchanged.

**Phase 4 — Dashboard + Flight Watch.** KPI strip, threat hero, feeds, fleet chips, FlightStrip, ScenarioControls, IncidentLedger, Archive, DetectorEvaluation.

**Phase 5 — Map.** `FlightMap` with the aviation-chart look, aircraft SVG marker with heading rotation, animated routes/ripples, non-destructive layer updates. Then **Live GPS Tracking** page.

**Phase 6 — Remaining pages**, in this order: Drone Management → Fleet Health → Alerts → Simulation → Recovery → ML Analysis → Deviations → Network → Analytics → Logs → Reports → Admin.

**Phase 7 — Motion pass.** Apply section 5.2 catalogue consistently; check no animation restarts on every poll; verify reduced-motion mode.

**Phase 8 — Responsive + a11y pass.** Test 390/820/1440; fix overflow; axe/Lighthouse; keyboard-only walkthrough; focus management for drawers/modals; contrast audit script.

**Phase 9 — Verification.** `npm run build` clean (no TS errors); Playwright `e2e.spec.ts` green (updating only where justified); manual click-through of every action; after screenshots; bundle size check; production build served by `production.py` loads with **no CSP violations in the console** and fonts load from same origin.

---

## 15. Deliverables and definition of done

Deliverables:
1. The redesigned frontend on branch `ui-redesign` (clean commit history per phase).
2. `frontend/DESIGN_SYSTEM.md`: tokens, typography, components, motion catalogue, and usage rules.
3. `docs/redesign/before` and `docs/redesign/after` screenshots (3 widths × 14 pages).
4. A short `docs/redesign/REPORT.md`: what changed, any test-spec edits (with reasons), known limitations, bundle size before/after.
5. README section "UI" updated (light theme, how to run, fonts note).

Definition of done:
- [ ] Light theme only; zero dark-mode code or dark colours left in CSS.
- [ ] All 14 sections redesigned with the shared component library; no pages with raw inline-style layouts left.
- [ ] Every feature and API call from section 3.4 / Appendix A still works (viewer and operator roles).
- [ ] Animations from section 5.2 implemented, smooth (no jank), not replayed on every poll, fully disabled under reduced motion.
- [ ] `npm run build` passes; Playwright suite passes; no console errors/warnings; no CSP violations in production build.
- [ ] 390 px: no horizontal overflow on any page.
- [ ] WCAG AA contrast and keyboard access verified; axe has no serious/critical issues.
- [ ] No emoji icons, no external network requests (fonts/icons/images all bundled), no placeholder data, no default password text in the UI.
- [ ] `[SIMULATED]`/`SIM` labelling intact and prominent.

Stretch (only after everything above is done): command palette (`Ctrl/Cmd+K`), keyboard shortcuts (`g d`, `g a`…), network topology animation, "Updated Ns ago" relative timestamps everywhere, print-friendly report preview.

---

## Appendix A — Backend API reference (read-only; derived from the code)

All calls go through `request(path)` → `fetch("/api/"+path)`; mutating calls send `X-Sky-Command: 1` (and `Content-Type: application/json` when a body exists). Errors: JSON `{detail}` shown as the message, fallback "Flight service unavailable".

| Method + path | Used by | Key request / response fields |
|---|---|---|
| `GET watch` | shell (8 s) | `{fleet: Drone[], history: EventRow[], role: "viewer"\|"operator"}` |
| `GET dashboard` | shell | `{stats:{total_registered, active_drones, normal_drones, spoofed_drones, total_cyberattacks, critical_alerts, active_alerts, network_security_status, gps_security_status}, recent_attacks: AlertRow[], latest_activity: EventRow[], drone_health: DroneHealth[], thresholds}` |
| `GET evaluation` | dashboard | `{train, test, metrics:{"1":{precision, recall, "f1-score"}}}` |
| `POST drones/{id}/commands` | shell | body `{action, incident?}`; actions `normal, gps, unknown, duplicate, integrity, rate, ack, home, resume` |
| `GET archive?q&severity&before` | Archive | `{items:(EventRow & {aircraft})[], next: number\|null}` |
| `GET drones?q&status` | Drone Mgmt | `{items: DroneHealth[]}` |
| `POST drones` | Drone Mgmt | `{name, code?, model_type, battery, altitude, base_lat, base_lon}` → `{id, name, code}` |
| `PUT drones/{id}` / `DELETE drones/{id}` | Drone Mgmt | `{name, model_type, battery, altitude, is_active}` / none |
| `GET drones/{id}/report` | Health | `{drone:{code,name,…}, alerts: AlertRow[], events: EventRow[]}` |
| `GET ml/analysis?drone_id&classification` | ML | `{evaluation:{accuracy, train, test, seed, metrics:{"1":{precision,recall,"f1-score"}}, confusion_matrix:number[][], importance:Record<string,number>}, live_counts:{normal, spoofed, total}, predictions:[{id, seq, time, drone_name, classification, confidence, score, severity, deviation_m, reason, reading}]}` |
| `GET deviations?drone_id&severity` | Deviations | `{items:[{id, time, drone_id, drone_name, simulated, expected_lat, expected_lon, detected_lat, detected_lon, distance_m, threshold_m, jump_m, severity, reason}]}` |
| `GET network/overview?direction&threat_only` | Network | `{summary:{encrypted_pct, total_packets, auth_integrity_pct, trusted_count, blocked_count, threat_counts:{packet_injection, mitm_suspected, replay_attack, unauthorized}}, devices:[{id, device_uid, name, ip_address, mac_address, status}], packets:[{id, time, direction, src_addr, dst_addr, device_uid, packet_size, protocol, auth_status, detail, simulated, threat_type}]}` |
| `POST network/devices` | Network | `{device_uid, name, ip_address}` |
| `POST network/devices/{uid}/block` and `/trust` | Network | none |
| `POST simulations/run` | Simulation | `{drone_id, attack_type}` → `{attack_type, steps: string[]}`; keys `gps_spoofing, unauthorized_device, packet_injection, replay_attack, suspicious_traffic, abnormal_location, comm_interruption` |
| `GET alerts?q&severity&attack_type` | Alerts (4.5 s) | `{items: AlertRow[], attack_types: string[]}` |
| `POST alerts/{id}/acknowledge` and `/resolve` | Alerts | none |
| `GET recoveries` | Recovery | `{items:[{id, created_at, drone_id, drone_name, drone_code, simulated, recommended_action, recommendation_reason, selected_action, status, detail}]}` (status `Recommended`/`Successful`/`Failed`/other) |
| `POST drones/{id}/recover` | Recovery | `{action, recovery_id?, reason?}` → `{action, status, mode}`; actions `Return to Home, Attitude Hold, Manual Override, Emergency Motor Disarm, Resume Patrol` |
| `GET analytics?drone_id&date_from&date_to` | Analytics | `{gps_vs_normal:{Normal, "GPS Spoofed"}, network_traffic:{Inbound, Outbound, Threats}, daily, weekly, monthly: Bucket[], attack_distribution, severity_distribution, drone_attacks, recovery_actions: Bucket[]}` where `Bucket = {label, count}` |
| `GET logs?q&drone_id&attack_type&category&date_from&date_to` | Logs | `{items: EventRow[], kinds: string[], categories: string[]}` |
| `GET reports/summary` | Reports | `{overview:{total_drones, active_drones, spoofed_drones}, gps_detection:{normal_count, spoofed_count, deviation_count}, network:{threat_packets, total_packets, blocked_devices}, ml_performance:{accuracy, f1}, attack_stats: Record<string, number>, alerts: [], recoveries: []}` |
| `GET reports/export?format=pdf\|csv` | Reports | binary blob |
| `GET admin/settings` / `PUT admin/settings` | Admin | `{thresholds:{deviation_threshold_m, spoof_score_threshold, speed_threshold_kmh, accel_threshold_ms2, rate_limit_per_sec, low_battery_pct}}` |
| `GET admin/audit-logs` | Admin | `{items:[{id, time, actor, action, target, detail}]}` |
| `POST auth/login` / `POST auth/logout` / `GET auth/session` | Admin | `{username, password}` → `{username, role}` |
| `GET /health/live`, `/health/ready` | ops | not used by the UI |

Types already defined in `src/types.ts`: `Point`, `Reading`, `Sample`, `Drone`, `EventRow`, `AlertRow`, `DroneHealth`, `DashboardData`, `Snapshot`, `NavSection`. Extend this file with response types for the endpoints above that are currently `any`.

## Appendix B — Strings that appear in the UI and must stay verbatim

- Disclaimers: "[SIMULATED]", "SIMULATED", "SIM", "Viewer access · flight controls locked", the simulation and recovery explanatory paragraphs, "Operator Login Required".
- Empty states: "No cyberattacks detected yet. Use Attack Simulation or Flight Watch scenarios to test defenses.", "No telemetry history recorded yet.", "No route deviations exceeding threshold recorded yet. Run a GPS deviation or Abnormal location simulation to inspect path warnings.", "No historical trend points yet.", "No data for selected filters.", "No attacks recorded yet.", "No matching incidents".
- Loading (keep as accessible text): "Connecting to flight control…", "Loading Random Forest evaluation and telemetry classifications…", "Loading network telemetry & cipher state…", "Loading fleet health telemetry…", "Computing security analytics…", "Compiling security report preview…".
- Scenario labels, attack labels/descriptions, recovery action names/descriptions (from `SimulationPage.tsx` and `RecoveryPage.tsx`), and all KPI labels listed in section 9.

## Appendix C — Quick visual reference (what "good" looks like)

- White cards on a pale blue-grey page, 16 px radius, soft layered shadows, 1 px cool-grey borders.
- Serif page titles, mono uppercase eyebrow labels in deep brand blue, mono tabular numerals for all measurements.
- Primary actions in sky-blue (`--brand-600`), dangerous actions in vermilion tints, "safe" in teal.
- Map: pale blue chart paper, teal marching-ants planned corridor, vermilion reported path, ripple rings on suspicious fixes, a white aircraft badge that rotates with its heading.
- Everything that changes live (alerts, incidents, packets, aircraft position, KPIs) moves smoothly into place; nothing flickers or replays on each refresh.
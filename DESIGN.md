# Money Mind — Design System (DESIGN.md)

Followable spec for anyone (human or AI) designing or building Money Mind screens.
Source of truth in code: `assets/design.css` (+ `assets/motion.js` for behaviour).
If this file and the CSS disagree, the CSS wins — then fix this file.

## Briefing answers

- **What:** Money Mind — a complete accounting-cycle web app: journal → ledger →
  trial balance → income statement → balance sheet, with a live executive dashboard
  and a read-only QR visitor view (30-minute expiry). Two editions, one codebase:
  multi-user (private books per account) and company (shared workspace, invite-only).
- **Who:** accounting students presenting coursework, small-business owners keeping
  real books, and a university that may adopt it (possibly self-hosted offline).
  Secondary audience: QR visitors (audience/classmates) who only watch numbers.
- **Visitor action:** sign in (or create a verified account) and post a balanced
  journal entry; QR visitors scan and watch the dashboard/statements update live.
- **Feeling:** an expensive, authored ledger — editorial, calm, precise. Never
  "AI dashboard template".

## Identity

- **Logo:** "Ledger M" (`assets/logo.svg`) — cream M built from ledger columns with a
  brass coin dot on a deep-green rounded square (rx 22/100). Use as-is; never recolor,
  stretch, add effects, or put text inside it. Favicon = same SVG.
- **Wordmark:** "Money Mind" in serif display, eyebrow under it: `LEDGER · EST. 2026`.
- **Signature motifs:** accounting-paper ruling (faint hairlines + brass margin rule),
  folio numbering (nav 01–07, KPI tiles № 01…), stamped BALANCED badge (rotated −2°,
  bordered, uppercase; DISCREPANCY tilts the other way in red), double-rule grand
  totals on statements, DR/CR markers instead of generic icons where fitting.

## Palette

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#F7F4EE` | warm paper, app background (60%) |
| `--paper-2` | `#F1EBDF` | secondary paper |
| `--surface` | `#FFFFFF` | solid fallback surfaces |
| `--ink` | `#14201C` | primary text |
| `--ink-2` | `#3D4A44` | secondary text |
| `--ink-3` | `#46554D` | muted text (≥4.5:1 on paper/white) |
| `--line` / `--line-2` | `#E3DCCF` / `#EFE9DC` | hairlines |
| `--pine` | `#0E5B45` | ledger green, primary actions |
| `--pine-deep` | `#0A2E23` | dark panels |
| `--pine-ink` | `#06231B` | deepest ink-green, rail/header (30%) |
| `--pine-soft` | `#E7EFE9` | green tint fills |
| `--brass` | `#B98A2F` | accent, 10% max (coin dot, margin rule, corner tick, stamp) |
| brass text on paper | `#7C5A1D` | eyebrow labels (contrast-safe) |
| `--red` | `#B3402E` | errors, discrepancy, delete |
| backdrop | flat `--paper` | no gradient, no aurora, no glow |

**60-30-10:** paper 60 / pine+ink 30 / brass 10 max, every screen.

## Material — flat paper, glass once

Overhaul 2026-12-22 (6 reference reels, applied selectively, not 100%):
the liquid-glass-everywhere layer was removed. Surfaces are flat paper/
white with hairline borders and a 1px contact shadow. **Glass is used
exactly once: the login card** (`.mm-auth-card`, translucent paper +
blur over the solid pine-ink auth backdrop). Dock, top strip, menus,
modals, user bar: all solid. Print: solid white/ink as before.
QR code always on solid white (scannability beats style).

## Typography

- **Display/serif:** self-hosted Noto Serif 600/700 (`assets/serif.css`) — hero,
  statement titles, auth headings, wordmark, empty-state headlines.
- **UI:** Inter (self-hosted, `assets/inter.css`), system-ui fallback.
- **Numbers:** always tabular (`font-variant-numeric: tabular-nums`), money
  right-aligned, `direction:ltr` isolated even inside RTL user text.
- Scale: hero `clamp(26px,4vw,38px)`; view title 23px/800; KPI value 29px/800
  (hero tile 44px); auth title 28px serif; body 13–15px; eyebrow 11px/800,
  letter-spacing `.15em`, uppercase, brass-dark.
- Headings: letter-spacing `-.025em` to `-.035em`, line-height ~1.08.
- User text (names/descriptions): `overflow-wrap:anywhere`, `unicode-bidi:plaintext`
  so Arabic/RTL names render in their own direction inside the LTR shell;
  clamp to 2 lines in cards.

## Spacing, radius, layout

- One card style everywhere: 10px radius, hairline border, flat shadow,
  brass corner tick on panels. Buttons/inputs 8px. Chips/badges pill.
- Equal spacing: 16px between blocks, 20px panel padding. Left-aligned.
  One-line short titles, 1–2 word labels, names wrap never overlap.
- Shell: flat grid `240px pine rail + minmax(0,1fr)`, flat paper top
  strip with bottom hairline — nothing floats. Nav grouped
  Books / Reports / Setup with folio numbers 01–07, short labels
  (full names in aria-labels). Important actions top-right, one
  primary button per view.
- Mobile (≤700px; 701px breakpoint kept): solid bottom dock
  (icon+label, sliding ink pill, safe-area), 16px inputs (no focus
  zoom, keyboard-safe), CSV/Print in action sheet, QR one tap.
- Dashboard: compact ledger header strip (no welcome banner, no
  duplicate balance/QR) → KPI as one ruled ledger block (hairline
  cells, Net Income pine cell) → ratios as ruled cells → chart grid
  → recent-activity timeline.
- Journal = voucher cards (date chip, ID, description, total, DR/CR rows with
  indented credits). Ledger = account chips + movement timeline with running
  balance. Accounts = card grid. Statements = formal documents: centered head,
  double rule under title, single-rule subtotals, double-rule grand totals,
  dark balance-equation banner.

## Motion

- Easings: spring `cubic-bezier(.34,1.56,.64,1)`; out `cubic-bezier(.22,1,.36,1)`.
- Durations: press 140ms; hover 180–280ms; view transition 360ms (slides from
  right going forward in nav order, from left going back); modal grow
  scale .92→1, 420ms spring (bottom-sheet slide-up on mobile); staggered
  entrances 35–50ms apart, 500–550ms rise; count-up 800ms ease-out from
  previous value; icon morph rotate ±45°/300ms; delete card collapse 380ms
  with animated Undo restoring the exact row.
- Sliding indicators (nav, dock, segmented, visitor toggle): pill travels,
  stretches elastically (scale overshoot ≤1.35× proportional to distance),
  snaps after ~180ms. Never teleport.
- Desktop-only (pointer:fine): magnetic primary CTA (≤4px lean), mouse
  spotlight on KPI tiles, expanding icon buttons reveal labels on hover/focus.
- All transitions interruptible (CSS transitions, not keyframe locks).
- `prefers-reduced-motion`: stagger, magnetic all off.

## Components

- **Buttons:** one filled primary per screen (solid pine), ghost secondaries.
  Brass underline on primary hover. Pressed state on every button
  (translateY 1px + scale .985). Disabled = dimmed + tooltip saying *why*.
- **Inputs:** solid white, hairline border, pine focus ring; visible
  focus-visible outline everywhere (pine on light, brass on dark).
- **Dock:** solid white pill, ink active pill, pressed item warps slightly.
- **Toasts:** solid pine-ink; success = popping check; error lives longer;
  delete toast carries Undo (6.5s).
- **7 UI states, always designed:** empty (logo watermark + serif headline +
  next-step button), loading (skeleton shimmer + pulsing mark), error (cause +
  fix), success (confirm, prevent double-post), disabled (reason shown),
  offline (banner; changes save locally and sync on reconnect), skeleton
  (layout before content).
- **Charts:** pine/brass/red palette, hairline gridlines, gradient area fill
  (green→transparent only), rounded bars, direct labels at line ends/arcs
  instead of legend boxes, dark custom tooltips, staggered draw-in.
- **Auth:** split composition — solid pine aside (big mark, serif wordmark,
  "Every debit has its credit. Every book, balanced.") + the one glass card (form);
  stacked with lockup on mobile. Verify-email view matches.

## Do / Don't

**Do:** editorial hierarchy by size/weight; hairlines over boxes; brass once or
twice per screen; defaults pre-selected (entry date = today, business type
segmented); key actions first/last in menus; real empty/error/offline states;
escape all user text (`esc()`) before `innerHTML`; cap user text lengths
(company 80, tagline 160, account 80, description 200, line memo 120).

**Don't:** purple/indigo anything; gradients or glow (chart area fill in
JS excepted); glass anywhere except the login card; emoji as icons;
sparkle icons; dot grids; radial orbs; rainbow coloring; colored left
stripes on cards; floating panels; welcome banners; duplicate balance
rows; centered-everything; fake testimonials/countdowns; checkmark
bullets; external fonts/scripts/images (everything self-hosted, zero
third-party requests); weakening security
(email verification, database rules, invite, QR expiry, honeypot) for design.

## Accessibility floor

Focus-visible rings; aria-labels on icon-only buttons; decorative icons
aria-hidden; modals `role=dialog` + focus first field + Esc closes + Tab trap;
skip-to-content link; contrast ≥4.5:1 body text; huge system text must wrap,
not clip, critical buttons (min-height, no fixed heights on actions).

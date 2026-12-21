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
| `--paper` | `#F7F4EE` | warm paper, light glass tint base |
| `--paper-2` | `#F1EBDF` | secondary paper |
| `--surface` | `#FFFFFF` | solid fallback surfaces |
| `--ink` | `#14201C` | primary text |
| `--ink-2` | `#3D4A44` | secondary text |
| `--ink-3` | `#55655C` → `#3D4A44` on glass | muted text (≥4.5:1 on paper/white/glass) |
| `--line` / `--line-2` | `#E3DCCF` / `#EFE9DC` | hairlines |
| `--pine` | `#0E5B45` | ledger green, primary actions |
| `--pine-deep` | `#0A2E23` | dark panels |
| `--pine-ink` | `#06231B` | deepest ink-green, backdrop |
| `--pine-soft` | `#E7EFE9` | green tint fills |
| `--brass` | `#B98A2F` | accent, used sparingly (coin dot, margin rule, stamp) |
| brass text on paper | `#7C5A1D` / `#6B4E14` on glass | eyebrow labels (contrast-safe) |
| `--red` | `#B3402E` | errors, discrepancy, delete |
| backdrop | `linear-gradient(160deg,#0B3527,#06231B 55%,#04150F)` fixed | ambient base |

Aurora blobs over backdrop (slow 46s drift, off under reduced-motion):
green `rgba(20,140,105,.55)`, brass `rgba(185,138,47,.38)`,
teal `rgba(13,110,95,.50)`, pale brass `rgba(217,180,95,.26)` — radial, transparent-edged.

## Liquid glass material

Everything is glass over the ambient backdrop. Values (CSS variables):

- Light glass: `rgba(247,244,238,.60–.84)` by surface weight
- Dark glass: `--glass-dark: rgba(10,46,35,.58)`, strong `rgba(6,35,27,.72)`
- Primary glass: `--glass-green: rgba(14,91,69,.82)`
- Blur: `--glass-blur: blur(22px) saturate(175%)`; small elements
  `blur(14px) saturate(160%)`; large panels 16px blur on mobile (performance)
- Edge: `1px solid rgba(255,255,255,.55)` + specular inset highlights
  (`--glass-spec` / `--glass-spec-dark`: bright top edge, shaded bottom, side glints)
- Shadow: layered contact shadow — tight dark directly under, soft ambient beyond
  (`--glass-shadow`). Objects sit on a surface; nothing floats.
- Hover: specular sheen sweep. Press: compress `scale(.97)` + highlight shift.
- Fallbacks are mandatory: `@supports` without backdrop-filter → near-solid tints,
  fully readable. `@media print` → glass fully OFF, solid white/ink, no backdrop.
- Contrast rule: body text ≥4.5:1 against worst-case glass-over-backdrop.
  Raise glass opacity or darken text — never ship unreadable glass.
- QR code itself always on near-opaque white (scannability beats style).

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

- Radius scale (vary it — uniform radius reads generated): statement doc 6–18px,
  meta 10px, buttons 10px, entry/account cards 14–18px, KPI 18px, panels 22px,
  sidebar 26px, dock/chips/badges pill (999px).
- Shell: desktop grid `252px sidebar + minmax(0,1fr)`; main max-width 1280px,
  padding 26px 30px 44px. Sidebar is a floating glass panel (margin + 26px radius).
- Mobile (≤1023px): compact brand header + floating glass bottom dock
  (icon+label, sliding ink/glass pill, safe-area padding, journal count badge);
  CSV/Print collapse into a glass action sheet; QR stays one tap.
- Breakpoints in use: 1100, 1023, 760, 420, 380px. Must hold at 360px wide.
- Dashboard = asymmetric bento: dark hero panel → KPI bento (Revenue wide,
  Net Income dark hero tile, Equity/Status wide) → ratio strip → chart bento
  (unequal spans) → recent-activity timeline with date chips. No uniform card grid.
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
- `prefers-reduced-motion`: aurora, stagger, sheen, magnetic all off.

## Components

- **Buttons:** one filled primary per screen (green glass), ghost secondaries
  (paper glass). Brass underline accent on primary hover. Disabled = dimmed +
  tooltip saying *why* (updates live, e.g. entry difference amount).
- **Inputs:** glass wells, inner shadow, brass/pine focus ring; visible
  focus-visible outline everywhere (pine on light, brass on dark).
- **Dock:** glass pill, blur 26px saturate 185%, refraction-edge active pill,
  pressed item warps `scale(1.07,.9)` spring ("bending tab bar").
- **Toasts:** dark glass; success = popping check; error lives longer;
  delete toast carries Undo (6.5s).
- **7 UI states, always designed:** empty (logo watermark + serif headline +
  next-step button), loading (skeleton shimmer + pulsing mark), error (cause +
  fix), success (confirm, prevent double-post), disabled (reason shown),
  offline (banner; changes save locally and sync on reconnect), skeleton
  (layout before content).
- **Charts:** pine/brass/red palette, hairline gridlines, gradient area fill
  (green→transparent only), rounded bars, direct labels at line ends/arcs
  instead of legend boxes, dark custom tooltips, staggered draw-in.
- **Auth:** split composition — ink-glass aside (big mark, serif wordmark,
  "Every debit has its credit. Every book, balanced.") + paper-glass form;
  stacked with lockup on mobile. Verify-email view matches.

## Do / Don't

**Do:** editorial hierarchy by size/weight; hairlines over boxes; brass once or
twice per screen; defaults pre-selected (entry date = today, business type
segmented); key actions first/last in menus; real empty/error/offline states;
escape all user text (`esc()`) before `innerHTML`; cap user text lengths
(company 80, tagline 160, account 80, description 200, line memo 120).

**Don't:** purple/indigo anything; decorative gradients (aurora backdrop and
chart area fills excepted); emoji as icons; sparkle icons; dot grids; radial
orbs; rainbow coloring; colored left stripes on cards; uniform rounded-3xl
shadow cards; centered-everything; fake testimonials/countdowns; checkmark
bullets; external fonts/scripts/images (everything self-hosted, zero
third-party requests); glass so transparent text suffers; weakening security
(email verification, database rules, invite, QR expiry, honeypot) for design.

## Accessibility floor

Focus-visible rings; aria-labels on icon-only buttons; decorative icons
aria-hidden; modals `role=dialog` + focus first field + Esc closes + Tab trap;
skip-to-content link; contrast ≥4.5:1 body text; huge system text must wrap,
not clip, critical buttons (min-height, no fixed heights on actions).

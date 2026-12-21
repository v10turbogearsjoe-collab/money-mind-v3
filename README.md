# Money Mind v3 (NEW Firebase project — config placeholder, see Setup)
- `/` multi-user edition: every account has private books. `/company/` company edition: one shared workspace (first account = admin, shows an invite code bottom-right; staff sign up with it).
- `dashboard.html` needs no login: scan the QR from the main page. The link works for 30 minutes and shows live numbers.

## Setup
1. Create a NEW Firebase project for v3 (do not reuse the v1/v2 project). Paste its web config into the REPLACE_ME `FIREBASE_CONFIG` object at the top of `mm-cloud.js` AND `company/mm-cloud.js` (identical). Then Firebase console > Authentication > Sign-in method > Email/Password > Enable.
2. Realtime Database > Rules > paste `database.rules.json` > Publish.
3. Authentication > Settings > Authorized domains > Add `v10turbogearsjoe-collab.github.io`.
4. GitHub: New repository (public) > "uploading an existing file" > drag everything from this folder > Commit.
5. Repo > Settings > Pages > Deploy from branch `main` / root > Save.
6. Open `https://v10turbogearsjoe-collab.github.io/<repo-name>/` and create your account.

## Architecture (read this before editing)
One codebase, two editions. The edition is chosen by the `data-edition` attribute on the `mm-cloud.js` script tag (`multi` at the root, `company` in `/company/`). All logic is shared: both editions load the same `app.js` / `dashboard.js` / `mm-cloud.js` code, so a fix is made once. The HTML files are just page structure; the company copies differ only in relative paths (`../`) and the edition attribute.

| File | Role |
|---|---|
| `index.html` + `app.js` | The app: journal, ledger, trial balance, income statement, balance sheet, dashboard, chart of accounts. Page structure in the HTML; accounting logic in `app.js` (`computeAccountingState`, the `render*` functions), shared by both editions. |
| `dashboard.html` + `dashboard.js` | Read-only QR visitor page. Contains only the dashboard / income statement / balance sheet views — no journal, no editing code. |
| `mm-cloud.js` | The only file that talks to Firebase: login, email verification, cloud sync, company join/invite, QR sharing. To self-host, this is the one file to rewrite. |
| `database.rules.json` | Server-side permission rules. The file does nothing until published in the Firebase console. |
| `assets/` | Self-hosted fonts and libraries (Tailwind, Chart.js, QRCode, Font Awesome, Inter, Firebase SDK). Libraries/fonts are self-hosted; the only external connection is Firebase (auth + database). See `LIBRARIES.md` for versions/hashes. |
| `privacy.html` / `terms.html` | Privacy policy and terms; linked from the signup form. |

### Data model
- Multi edition: `users/<uid>/data` — private per account.
- Company edition: `company/data` — shared by members; `company/admin` is first-claim and cannot be overwritten; `company/inviteCode` is `{code, createdAt}`, admin-only to read, checked by the server when a member joins, and expires 7 days after creation/rotation. Admin can list/remove non-admin members from the user bar.
- QR sharing: `shared/<token>` — publicly readable only until its server-enforced `expiresAt` (30 minutes); only the owner can write or delete it.
- Each company type (trading / service / manufacturing) keeps its own books in `booksByType`; switching type and back restores that type's data. QR shares contain only the current type.

### Security rules of thumb
- Security is enforced by `database.rules.json` on the server, not by hiding things in the UI. Default is deny; every path must explicitly allow, and authenticated paths require a verified email.
- Never weaken a rule to unblock a problem without understanding what it protects — fix the app side instead (that's why the app has a verify-email screen).
- All user-entered text is escaped (`esc()`) before going into `innerHTML`. Keep it that way for any new render code.
- The Firebase web `apiKey` in `mm-cloud.js` is a public project identifier, not a password. It is restricted by HTTP referrer to the hosting domain; protection comes from the rules above.

## v2 design
This copy carries the v2 editorial redesign (warm paper, ledger green, brass): `assets/design.css` holds the design system, `assets/motion.js` the microinteractions (nav indicator, KPI count-up, view transitions). Accounting logic, data model, auth, and database rules are unchanged from v1.
## v2.1 structural redesign (2026-12-17)
Same accounting core, Firebase config, rules, auth and QR logic — only structure/presentation changed:
bento dashboard with dark hero tile, floating glass bottom dock on mobile (glass top bar + action sheet),
journal entries as cards, ledger account chips + movement timeline, accounts as card grid, formal
statement documents with double-rule totals, spring microinteractions (sliding indicators, count-ups,
staggered entrances), and all 7 UI states (empty / loading skeleton / error / success / disabled /
offline banner). Identity lives in `assets/design.css`; motion/shell behaviour in `assets/motion.js`.
Dark mode intentionally not added: the Tailwind utility classes in templates would need a full audit
to avoid breaking print and statement contrast.

## v2.4 liquid glass overhaul (2026-12-17)
Every surface converted to a liquid-glass material system in `assets/design.css` (appended layer):
deep ledger-green ambient backdrop with slow aurora + ledger ruling; translucent paper/ink glass
tints, backdrop blur + saturation, specular edges, hover sheen, glass buttons/inputs/modals/toasts/
auth/visitor/legal. `@supports` fallback keeps near-solid surfaces without backdrop-filter;
`@media print` disables glass entirely (solid paper/ink). Logo, folio numbering, logic, rules,
auth, QR and honeypot unchanged.

## Honeypot (decoy traps)
Added 2026-12-17. Fake bait lives at `honeypot/bait` (publicly readable, contains no real
data: a decoy invite code, a fake legacy admin email, a disabled-looking fake key). The real
app never reads it; a signed-in session seeds it once if absent. Detection is write-based,
because RTDB rules cannot log or alert on reads and there is no backend:
- Using the decoy invite code records `honeypot/trapMembers/<uid>` + `honeypot/alerts/invite`
  and is rejected like any invalid code. Trap records are deliberately NOT under
  `company/members` (the `company/data` rule checks member existence), so they grant zero access.
- Writing to guessed root paths `admin`, `config`, or `backup` is allowed create-only,
  shape/size-capped (whitelisted keys, primitive values ≤256 chars), and cannot be overwritten
  or deleted except by the company admin.
- `honeypot/alerts/*` slots are likewise create-only and size-capped; only the company admin
  can read traps, and the app shows the admin a red security banner (dismissible per trap,
  or clear traps) with what was touched and when.
Limits: reads of the bait cannot be detected without a backend; the alert appears only when
the admin next opens the app; a trap proves someone probed, not that they got in (they didn't —
traps grant nothing). No fake keys are planted in the repo/page source (secret scanners).
**Publishing `database.rules.json` in the Firebase console is still required** for any of this
to take effect (user signs in; Muse publishes with him). Until then the client code is inert:
seeding/trap writes simply fail silently and normal use is unaffected.

## Pre-deploy security checklist

Before every deploy, verify:

1. **Every library is real.** No package-manager installs in this project; libraries are self-hosted copies of well-known projects (Chart.js, Tailwind, QRCode, Firebase SDK). Never add a library an AI suggested without confirming it exists and is reputable — hallucinated package names get registered by attackers ("slopsquatting").
2. **Data isolation stays locked.** Firebase Realtime Database rules are the row-level security: verified users only, private books per account, invite-only company workspace, expiring read-only QR shares. Never open rules to silence an error. The only key in the frontend is the public Firebase project ID, HTTP-referrer restricted; no secret keys in client code.
3. **Least privilege for agents.** AI/agent access is scoped to this project only, pushes require owner approval, and console changes happen only with the owner signed in. Review AI-generated auth, permissions, and money-handling code before it ships.

## Break-test audit (2026-12-17)

Audited against a "20 ways to break your vibe-coded app" checklist.
Pass = already handled; Fixed = gap found and closed in this pass;
N/A = does not apply; Gap = needs an owner decision.

| # | Test | Result |
|---|---|---|
| 1 | Back/refresh mid-save | **Fixed.** Local edits save instantly; cloud push is debounced 400ms, so a refresh in that window used to let the stale cloud copy overwrite newer local books on next load. Now local-newer-than-cloud is detected (`mm_last_save` vs cloud `updatedAt`) and re-pushed instead of adopted over. Journal submit is synchronous + guarded, so no half/duplicate vouchers. |
| 2 | Double-tap sign-up/save | **Fixed.** Auth buttons disable while a sign-in/create request is in flight; journal submit has a re-entry guard; QR regeneration already had a build-token guard (newer QR supersedes). |
| 3 | Blank email | Pass. Required field + explicit check with message; forgot-password asks for email first. |
| 4 | Spaces-only password/name | **Fixed.** Spaces-only password rejected at account creation (real passphrases with spaces still allowed); company/account names are trimmed and blank-rejected; blank description falls back to "Journal Entry <id>". |
| 5 | Emoji in names/descriptions | Pass. Escaped on render, `overflow-wrap:anywhere`, 2-line clamp in cards — renders without breaking layout. |
| 6 | Apple hide-email | N/A. Email/password auth only; no Apple/Google sign-in. A relay address would work as a normal email if added later. |
| 7 | Quit halfway onboarding | Pass. Verify-email screen is recoverable: resend, "I verified — continue", and log out all present; unverified users land back on it, never in a dead end. |
| 8 | Deny permissions | N/A. App requests no device permissions (no camera/mic/location/notifications). Clipboard copy has a fallback. |
| 9 | 5000-word paste | **Fixed.** Length caps in UI + on save: company name 80, tagline 160, account name 80, entry description 200, line memo 120, invite code 32. Display clamps/wraps safely. |
| 10 | Airplane mode mid-save | **Fixed.** Offline banner exists; local save always happens first; cloud write failure surfaces an error toast; on reconnect the app now re-pushes automatically. Local-storage failure (full/blocked) now toasts instead of failing silently. |
| 11 | Slow data | Pass. Skeleton shimmer + pulsing logo while books load; auth loading bar; designed empty states. |
| 12 | Rotate / narrow screens | Pass. Responsive shell, glass dock on mobile, breakpoints at 1100/1023/760/420/380px. |
| 13 | Huge text size | **Fixed.** Critical buttons use min-height and wrap instead of clipping; layout is fluid. (px-based type scale, so OS text scaling applies via browser zoom; no fixed-height action bars.) |
| 14 | Arabic / RTL | Partial. Arabic names/descriptions render correctly in their own direction (`unicode-bidi:plaintext`), money stays LTR tabular. Full RTL layout flip is a known limit — the shell is LTR; flipping needs a dedicated pass to avoid breaking dock/bento/statement alignment. |
| 15 | Dark mode | Pass by design. The app is a dark-backdrop glass theme in both system modes; `prefers-color-scheme` is not consulted (one authored theme, print falls back to solid paper). |
| 16 | Timezone change | **Fixed.** Entry dates are `YYYY-MM-DD` strings parsed as local dates in reports (no month-boundary shifting). Default entry date now uses local today instead of UTC `valueAsDate`, which showed yesterday near midnight east of UTC. |
| 17 | Fold / 360px | Pass. Dock scrolls if needed; KPI/hero type steps down ≤380px; verified by CSS breakpoints (no device test). |
| 18 | Two devices | Pass, documented behaviour: live listener adopts remote changes, own-write echo ignored via device id, last-write-wins on simultaneous edits (no merge). Company edition: colleagues see updates live with a toast. |
| 19 | Delete account + re-signup | **Gap — owner decision.** No in-app account deletion exists. Deleting needs care: company admin/data ownership, books export, and Firebase Auth deletion (requires recent login). Not built without an explicit decision on what happens to company data. |
| 20 | Banned + re-signup | N/A. No ban system; access control is invite code (rotatable) + database rules. A removed member could rejoin only with a current invite code. |

Also fixed in this pass: verify-email screen now inserts the email via
`textContent` instead of `innerHTML` (defence in depth; Firebase already
validates addresses). Accounting logic unchanged — no test proved an
accounting bug; fixes are validation, sync-safety, and presentation only.


## v3 hardening (2026-12-21, from read-only audit)
Fresh repo + fresh Firebase project; v1/v2 untouched. Fixes: stored-XSS fields escaped + shared `mmValidateBook()` allowlist validation/quarantine on adopt/load; version-checked transactional writes with explicit conflict resolution (no silent overwrite); dirty-flag so remote updates never destroy a pending local edit; server timestamps + flush on hide/close; Balanced badge flags unknown-account/invalid records; role-aware rules with delete-denial for data nodes, server-side type/length/range validation, bounded `updatedAt`, QR `expiresAt` capped at 35 minutes server-side; CSV formula-injection encoder; UUID entry IDs; invite codes expire in 7 days with admin member list/removal; QR token rotates per generation and mirror failures surface; dead legacy dashboard path removed; honeypot alert/trap slots are authenticated-create-only. Deferred: CSP/Tailwind precompile, dashboard/app dedupe, pagination, App Check, audit log — see audit report.

### v3 must-fix round (2026-12-21 re-audit)
Speculative transaction echo no longer advances baseVersion (only the committed result does); quarantine warning counts `{accounts,entries}` correctly; empty-book adopt refused and other company types preserved on adopt; `openingBalance` allowed in rules (validator preserves it, no permanent PERMISSION_DENIED); UI rejects at validator caps (50 lines, 1e12 amount, 500 accounts, 10,000 entries, year 1900-2999) instead of save-then-vanish; logout flushes and warns before discarding unsaved work; rules enforce version exactly +1, `by === auth.uid`, and accounts + (entries or `entriesEmpty:true`, since Firebase cannot store `[]`) on data/shared/books; member removal rotates the invite code; QR is not issued if the live mirror write fails. **Deploy order:** push code and redeploy database rules back-to-back, then hard-refresh — old client + new rules (and vice versa) deny saves because `by`/`device` changed.

## Round-2 hardening (2026-12-21)
Edition-scoped cache/base/dirty keys (legacy ambiguous cache untrusted, cloud wins, confirm-import only if cloud absent); persisted dirty+fingerprint reload arbitration (no device clock); adopt refusal never advances base/clears dirty, empty-guard all types; rules whole-doc only (doc-level .write requires version+1, by=uid, fresh strictly-increasing updatedAt — partial child writes denied; invite createdAt refresh without new code denied; shared expiry cannot be extended); rules caps aligned to validator. Count caps (500 accounts/10000 entries/50 lines) cannot be enforced in RTDB rules (no numChildren) — validator truncates with counted warning on adopt. openingBalance computed (signed normal-direction, must net debit=credit or badge flags). Dead QR snapshot secret/fallback/view mode deleted; QR base URL https same-host only.
Deploy order: push code + redeploy rules back-to-back, hard-refresh; do not test between. Existing doc with future updatedAt: saves denied until server time passes it (minutes).

## Round-3 hardening (2026-12-21)
Member destructive guard (clear-all/reset admin-only in UI; rules deny a member emptying a non-empty journal) + backup/audit: every committed save writes a full history snapshot + meta + append-only audit record (who/when/action/version; audit create-only own-uid, no update/delete, admin/owner read); admin/owner History panel restores any of the last 20 snapshots as a new version. Cross-tab: per-tab dirty flag + full doc backup + presence heartbeat, storage/BroadcastChannel sync, adopt never clears another live tab's dirty, reload arbitration uses dirty.base before the shared base key. Fingerprint is post-validation canonical; dirty mismatch = conflict dialog, never clean adopt (backup restored when it matches). QR: deleted/expired tokens are tombstoned (rules refuse recreation by anyone), dashboard checks owner in link, edits/URL typing update the same token (no rotation kicking viewers), regeneration/mirror serialized. Quarantine: dropped records preserved in a local backup, cloud saving held until export/acknowledge; subCategory/statement pairing enforced in rules; 4.5MB doc-size guard. Other-type books sanitized before push (damaged type omitted + repair/reset path, never bricks saving). openingBalance: normal-balance flip and delete blocked while an opening balance exists. Offline enter from cache (cached role + edition cache), logout flush timeout with discard escape.
Known residuals: Feb-29 non-leap dates pass rules regex (validator quarantines + preserves, counted); count caps still impossible in RTDB rules (validator + quarantine + size guard); member with a plausible full doc can still overwrite company books — now attributed, audited, and restorable from history.
Deploy order: push code + redeploy rules back-to-back, hard-refresh; do not test between (new client writes history/audit/tombstone paths old rules deny; member clear-all denial is new in rules).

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

## Cycle-1 must-fix (2026-12-21 re-audit of round-3)
Quarantine hold is enforced in `attemptPush`/`flushPush`/`pushNow`/`mirror` — every
flush path (visibility/beforeunload/pagehide/online/logout/restore/remote/type-switch)
is blocked while held; type-switch `normalizeBook` drops and the load `emptyGuarded`/
damaged branches now preserve raw records and hold (accumulating, never overwriting an
earlier quarantine backup). No sanitized save or QR mirror overwrites quarantined
records without export/acknowledge (force-overwrite confirm explicitly acknowledges).
History/meta/audit use deterministic ids: the committed doc carries
`versionKey: "v<version>"` and snapshots live at `history/<versionKey>`,
`historyMeta/<versionKey>`, `audit/<versionKey>` (pre-versionKey docs migrate through
a one-time `legacy` slot, snapshotted by the new client before its first overwrite).
Rules bind each record to the current committed data node (id = its versionKey;
version/by/updatedAt must match it; meta/audit carry `snapshotBy` = writer), so
snapshots/audit cannot be forged or spammed — one create-only slot per committed
version. Non-save audit ids are deterministic too (`qr-<token>`, `invite-<createdAt>`,
`member-remove-<uid>`; invite/member actions admin-only in rules, QR bound to a real
shared token owned by the writer). Rules require the previous version's
history+meta+audit to exist before `data` can be overwritten, so even a raw REST
write cannot skip the snapshot of the version it replaces; the client also awaits
the snapshot before clearing dirty/reporting saved and pauses further overwrites
until a failed snapshot lands. Audit labels are bound to the exact content
fingerprint they were set for, so a failed/abandoned destructive op cannot mislabel
a later save. Prune reads newest 60 meta (`limitToLast`), verifies meta against
snapshot content (version/by/updatedAt/counts/fingerprint), keeps the newest 20
verified plus current, pre-destructive, legacy and all unverified pairs, and rules
forbid deleting snapshots newer than current-20 (except the current slot, admin-only,
for squat recovery). The History panel reads newest 50 meta, labels unverified
legacy slots, and restore verifies meta vs snapshot and warns before proceeding.
Shared/tombstone tokens must match `^[a-z0-9]{24}$` in rules (anti-squat);
tombstone `expiresAt` must equal the shared node's own `expiresAt` (server-bound,
not device clock); audit version is clamped at 0 (never -1); member/trap email must
equal `auth.token.email`; QR countdown shows the reused token's real expiry.
Deploy order: push code + redeploy rules back-to-back, hard-refresh; do not test
between (old client writes push-id history and no versionKey — new rules deny its
saves; new client against old rules writes versionKey/snapshotBy fields old rules
reject via `$other:false`).

### Honest remaining limits (count caps / storage DoS)
RTDB rules have NO `numChildren()` (deploy rejects it) and no subtree-equality or
size operator, so these cannot be enforced server-side: counts of accounts/entries/
lines/books, total document bytes, number of shared tokens, and exact snapshot
content equality with the committed doc. Mitigations in place: deterministic
one-per-version history/meta/audit and one-per-token tombstone/audit slots (spam
requires real version commits / real tokens), field length/range caps in rules,
client validator truncation + quarantine on adopt/load, 4.5MB client doc-size
guard, QR expiry (30 min, server-capped, non-extendable) + tombstones, panel/prune
`limitToLast` bounded reads, meta fingerprint/count verification on prune/restore.
Residuals: a member can still commit many legitimate-looking versions (each with a
full snapshot; prune keeps 20 verified), create many expiring QR tokens, or — via
raw REST — write a doc with far more than 500 accounts/10,000 entries than the
validator would keep (adopting clients truncate+quarantine+hold, and the previous
version remains restorable); a member who races the honest client's snapshot write
can squat the deterministic slot with bound-but-fake content, which fails closed
(saving pauses, meta fingerprint mismatch warns on restore, admin clears the slot).
True count/size/content enforcement needs a backend (Cloud Functions/App Check
with server validation), which this static app does not have.

## Cycle-2 must-fix (2026-12-21 re-audit of cycle-1)
H1: rules bind `data.versionKey === 'v' + data.version` in both editions
(`.write` + `.validate`), so a commit can no longer squat a future/past
snapshot slot. Already-poisoned slots are recoverable without opening
forgery: admin (company) / owner (multi) may delete a history/meta/audit
slot only when it is provably mismatched (slot id `v<digits>` !=
`'v'+stored version` — a legitimate slot always matches), plus the
current slot's audit row once its meta is gone or its `snapshotBy`
disagrees with the meta. The History panel surfaces poisoned rows and a
squatted next-version slot with Clear, and Clear + re-snapshot for the
current slot (re-snapshot is rules-bound to the current data node); a
poisoned next-slot meta also blocks the push client-side with a pointer
to that recovery instead of a bare permission error. No alternate-key
fallback: strict binding + admin clear keeps one canonical slot.
H2: a dirty flag/backup recovered at enter from a dead tab/session (the
one arbitration acted on, plus any flag already equal to the cloud doc)
is registered and cleared by its own key on successful push, clean
adopt, and conflict resolution — a live other tab's flag/backup is never
cleared — so its stale backup/base cannot resurrect behind the cloud.
H3: `historyMeta` accounts/entries counts are informational and no
longer upper-capped in rules (a huge doc cannot brick its own snapshot).
H4: panel/restore show author vs `snapshotBy` and warn on mismatch
(snapshotBy legitimately differs when the next saver snapshots the
previous version, so it is a shown warning, not a verify failure);
`ensureSnapshot` verifies history content and the audit row against
meta where readable (owner/admin) and fails closed on mismatch, while
company members (history not readable) proceed on meta-match instead of
deadlocking — admin Clear + re-snapshot is the recovery, no deadlock.
H5: member removal rotates the invite code FIRST, then removes, then
audits (invite-rotate + member-remove); partial failure is reported
exactly (rotate failed = not removed; remove failed = rotated but still
a member; audit failed = removed/rotated with warning).
Mediums: quarantine hold persisted per edition+uid and shared across
tabs/reloads (storage-event synced, cleared only by acknowledge/
force-overwrite, wiped on logout); stale `snapshotPending` cleared when
a newer doc is adopted; restore warns about unsaved local edits.
Deploy order: redeploy rules FIRST, then push code, then hard-refresh.
Cycle-1 clients already write `versionKey: "v<version>"`, so the new
binding does not break them, and the count-cap removal only loosens;
new code against old rules would fail slot-clear audit deletes and
still hit the count caps. After deploy, smoke-test one save (proves
RTDB `'v' + version` concatenation on the live rules; a denial is
fail-closed with no data loss — revert rules if it ever denied), open
History as admin to check for any poisoned/next slot, and only then
treat v3 as testable. No push/deploy was done by the cycle-2 fix itself.
Remaining limits: admin/owner can still clear the CURRENT slot and
re-snapshot (by design, for squat recovery; the re-snapshot is bound to
the current books, but the original current-slot audit row is replaced);
a squatted slot with only history/audit (no meta) is visible only in
the admin panel probe, not to members; count/size/content-equality
limits from cycle-1 are unchanged (no `numChildren()` in RTDB rules).

## Cycle-3 must-fix (2026-12-21 re-audit of cycle-2)
H1: history/meta/audit CREATE for a save slot (current `v<version>`
and the pre-versionKey `legacy` slot alike) is now rules-bound to
the committed doc's author (`auth.uid === data.by`) or the company
admin (the owner in multi). A member can no longer squat another
author's deterministic slot with bound-but-fake content. The honest
flow is unaffected: the author snapshots their own commit, the admin
can snapshot/re-snapshot anyone's version (History panel), restore
saves as the admin's own new version, and prune/slot-clear deletes
are unchanged (admin/owner). Trade-off, by design: if the author
committed but never snapshotted (crash/offline), the NEXT member's
save pauses as snapshot-held until the author signs in and saves or
the admin uses History → Clear + re-snapshot — it never overwrites
an unsnapshotted version and never lets a third party forge its
backup. QR/invite/member-remove audit creates are not save slots
and are unchanged.
H2: the PERMISSION_DENIED retry now checks `ensureSnapshot`'s
result: a failed snapshot returns `snapshot-held` (pending snapshot
registered, dirty kept, author/admin recovery named in the toast)
instead of blind-retrying the transaction into the same denial.
H3: the History panel probes the current slot (`legacy` when the
doc has no versionKey) for history/meta/audit existence and content
match, and shows Clear + re-snapshot when it is squatted, meta is
missing, any part is missing, or it was never snapshotted (no meta
row existed to hang the button on). A partial legacy slot beside a
versioned current doc is reported (it does not block saves; rules
only clear legacy while it is current). Slot-clear now probes
existence first, so absent parts no longer fail the clear and block
the re-snapshot.
Cheap mediums: tab-presence expiry widened 7s → 90s (background-tab
heartbeat throttling); a quarantine backup too large to store (or
storage full/blocked) now toasts a loud warning in both
`holdQuarantine` and `mmPreserveQuarantine` instead of silently
keeping only the earlier backup; the validator derives `statement`
from category always, counting missing/invalid/mismatched values as
a coercion instead of dropping the account or accepting a
category/statement mismatch the rules would deny (identical copy in
app.js/dashboard.js, fallback validator likewise); history
`.validate` accepts legacy version 0 (`>= 0`, matching its child
rule and meta/audit).
Deploy order: redeploy rules FIRST, then push code, then
hard-refresh. Rules-first is safe for cycle-2 clients (authors and
admin snapshot as before; a member snapshotting another author's
missing slot now fails closed into the paused state instead of
squatting it), and the new client against old rules would still
work but leave the squat hole open until rules land. After deploy,
smoke-test: author save (snapshot lands), a second member save
after it, admin History panel (current slot shows no warning), and
only then treat v3 as testable. No push/deploy was done by the
cycle-3 fix itself.
Remaining limits: a member whose predecessor never snapshotted is
paused until author/admin acts (deliberate, see H1); count/size/
content-equality limits from cycle-1 are unchanged (no
`numChildren()` in RTDB rules); admin/owner current-slot
clear + re-snapshot remains by design for squat recovery.

## Cycle-4 must-fix (2026-12-21 confirmation audit + live bugs)
Live bug 1: a cloud doc with `entriesEmpty:true` and no `versionKey`
(v2, 12 accounts, empty journal) quarantined 1 record on every load
because `adopt()` validated without `entriesEmpty`. Every
`validateBook` call site now passes it (whole-book calls already
carried it); a missing/mismatched `versionKey` is metadata only —
migrated silently through the `legacy` snapshot slot, never counted,
quarantined, or held. Quarantine toasts now name the first validator
reason(s). A quarantine backup too large to store (or storage
blocked) leaves a persisted incomplete flag: the warning repeats on
load/review, export is offered first, and acknowledging needs an
extra explicit confirm naming the records as NOT backed up
(force-overwrite likewise).
Live bug 2 (snapshot FAILED after a save): the post-commit snapshot
bound meta/history `updatedAt` to the transaction result's
client-estimated server time, which can differ by milliseconds from
the stored server value rules compare against, denying the snapshot
while the audit row landed. `attemptPush` now re-reads the committed
doc and `ensureSnapshot` aligns to the server-read doc before
writing, verifies any existing slot (meta fp, history content fp
where readable, audit action/fp) fail-closed, fills only missing
parts reusing the slot's action label, and surfaces the real write
error in the toast. Legacy v2 → v3 and fresh v1 → v2 both snapshot
before replace (client + rules) and no longer pause.
Forgery/deletion: the data doc carries content `fp`; rules bind
meta/audit/history `fp`, version, author, `updatedAt`, and
action/snapshotBy agreement where expressible, and snapshot-before-
replace now requires the previous slot's meta/audit to match the doc
being replaced (not mere existence). A matched CURRENT slot is
undeletable while current, so a multi-path update cannot delete the
backup in the same write that replaces the data (rules see pre-write
state); only a provably mismatched/incomplete current slot can be
cleared + re-snapshotted, and a content-forged slot under matched
meta needs the panel's export + allow-next-save path, after which it
is non-current and clearable. Admin/owner can clear any non-current,
next-version (matched-looking or not), legacy, or unverified slot
from the History panel — confirms name slot version/author — and
audit rows prune only after their history+meta are gone
(append-only otherwise); unverified snapshots are panel-verified and
clearable, never prune-immortal. Panel/restore/prune verify meta vs
content and audit action/fp.
Counts/timestamps/echo/QR: RTDB index-key regex caps accounts
0–499, entries 0–9999, lines 0–49 on every book node
(data/history/shared/books, both editions; meta counts capped too),
slot ids pattern-bound. Server-timestamp fields are bounded to
`now + 5000` (client writes all use server time; QR `expiresAt`
keeps its 35-minute cap; commit/mirror spacing keeps `updatedAt`
strictly increasing). Own-echo ignore requires device AND author
match. QR shared nodes carry `edition` (required on create): a
company QR stops being readable the moment its owner is removed and
a removed member cannot mirror-update it; old nodes without
`edition` stay readable until their 30-minute expiry. The token is
persisted per edition+uid, restored or revoked on reload, and
revoked (tombstone + delete) on logout; the company admin can
tombstone/delete any shared token.
Deploy order: redeploy rules FIRST, then push code immediately
back-to-back, then hard-refresh; do not test between. Brief window:
old clients' saves/QR creates are denied fail-closed (new rules
require data/audit `fp` and shared `edition`; new code against old
rules is likewise rejected by `$other:false`). Pre-existing
oversized docs (>500 accounts / >10,000 entries / >50 lines in any
book) will fail writes/snapshots until trimmed or exported — the
validator quarantines the excess on adopt. After deploy smoke-test:
legacy doc loads with no quarantine toast, one save (snapshot +
audit land, next save not paused), History panel shows the current
slot verified, QR scan-then-edit, logout kills the QR.
Remaining residuals (honest): rules cannot hash content, so an
author/admin who forges their own snapshot content AND meta/audit
`fp` consistently cannot be fully prevented without a backend —
detection happens on restore/prune/panel verification, the forged
slot cannot satisfy snapshot-before-replace once its meta/audit
disagree with the doc, and it is clearable once non-current (or via
export + allow while current). Admin/owner can still delete
non-current backups (panel confirm names the slot). A pre-cycle-4
QR node without `edition` survives member removal until expiry
(≤30 min). Count caps are index-key caps: sparse keys within range
are still possible, bounded by the 4.5MB client guard and validator.
No push/deploy was done by the cycle-4 fix itself.

## Cycle-5 must-fix (2026-12-21 re-audit cycle-2 HIGHs)
H1: company `history/$id` is readable by members (role admin/member;
no parent list read), audit stays admin/author (`by`/`snapshotBy`)
readable, multi owner reads own history as before. `attemptPush`
now verifies the current slot's history CONTENT fingerprint via
`ensureSnapshot` before EVERY overwrite (not only when
`snapshotPending` is set), fail-closed on unreadable/mismatch with
the admin History clear + re-snapshot / export + allow path named;
the transaction version check closes the race after verification
and existing slots are create-only. A forged slot under matched
meta therefore blocks a member overwrite instead of being silently
passed on meta alone. Trade-off: members can read past company
books in history (they can already read current books).
H2: `ensureSnapshot` snapshots the CANONICAL book — validator-clean
content and counts (over-cap names truncated, invalid-subCategory
accounts out, empty other-type books omitted), preserving
version/businessType and valid by/device/updatedAt; missing/invalid
by/device/updatedAt become placeholders (`legacy-unknown` /
2020-01-01 sentinel) that rules bind ONLY for the missing/invalid
case, and a wrong-`fp` doc migrates through the legacy slot.
`accountsEmpty` mirrors `entriesEmpty`: rules forbid
entries+entriesEmpty and accounts+accountsEmpty together on
data/books/shared/history (XOR everywhere), and empty accounts save
as `accountsEmpty:true`. Canonical snapshot therefore always
succeeds for author/admin/owner — no waiver slot needed; raw
dropped records remain protected by the quarantine hold
(export/acknowledge before any overwrite). A member still cannot
snapshot another author's (or a missing-author legacy) slot: that
pauses saving until author/admin acts, it never bricks.
H3: pre-edition QR nodes are dead — shared read requires `edition`
present, update requires existing edition equality (no relabel, no
adding edition to a pre-edition node), and read requires
`now < expiresAt <= now + 2100000` (far-future expiry sanity cap).
Cheap medium: company `data` read and company-QR owner check are
role admin/member, not member-node existence.
Deploy order: redeploy rules FIRST, then push code immediately
back-to-back, then hard-refresh; do not test between. Rules-first
is safe for cycle-4 clients (normal saves/QRs keep working;
pre-edition QRs die at rules deploy, by design). New code against
old rules fails closed (member history unreadable, placeholders/
accountsEmpty rejected). After deploy smoke-test: author save then
a second member save, legacy/no-versionKey doc save (no quarantine
toast, snapshot lands), admin History panel current slot verified,
new QR scan-then-edit, old pre-edition QR link dead.
Remaining residuals: a non-author member cannot read the audit row,
so a missing audit surfaces as a rules permission denial on
overwrite (snapshot-before-replace enforces it server-side) until
author/admin snapshots; canonical snapshots contain cleaned books,
not raw invalid records (quarantine backup is the raw copy);
admin/owner slot-clear authority and count/size/content-equality
limits from earlier cycles are unchanged. No push/deploy was done
by the cycle-5 fix itself.

## Cycle-6 must-fix (2026-12-21 re-audit cycle-3 HIGHs)
H1 legacy forge closed: history/meta/audit CREATE for the `legacy`
slot and the data-write/validate legacy branch are now rules-gated
to genuinely legacy docs only — version is not an integer 0..1e9
(non-integer/string/negative/>1e9 included) or `versionKey` is
missing/mismatched. The versioned slot is symmetric: its CREATE
and the data-write versioned branch require a valid integer
version with matching `versionKey`, so a planted mismatched slot
cannot satisfy an overwrite either. All legacy fp waivers are
removed: the trio fp binds to the committed doc's `fp` whenever it
is well-formed (waived only when missing/malformed), and the legacy
branch's fp clause is that same check instead of `true`. Slot-delete
fp exemptions for `legacy` are removed, so an fp-mismatched legacy
slot is clearable by admin/owner while current; a matched current
slot remains undeletable.
Client: `mmDocKey` keys on version/versionKey validity only and
ignores fp, so a wrong-fp doc stays on its versioned slot instead
of escaping to legacy. `ensureSnapshot` splits canonFp (canonical
content) from slotFp (stored doc fp when well-formed, else
canonFp): the trio carries slotFp over canonical content, and
`verifyExisting` accepts exactly the known meta-fp != content-fp
mismatch (content must hash to canonFp; forged content still
fails closed). The panel's metaMatches/recovery special-cases that
known mismatch — no Clear loop against a slot rules will not
delete — and the backup is marked UNVERIFIED in the panel and on
restore while migration completes; the next commit writes a
correct fp.
H2 version-jump brick closed in all 6 places (data `.write` +
`.validate` + version-child `.validate`, both editions): old
missing/non-numeric/negative/>1e9 -> new === 1; numeric float in
range -> floor+1 (`old - old%1 + 1`); valid int -> old+1; new is
capped at 1e9. At old = 1e9 no further save can commit by design:
the client stops with an explicit toast (the v1e9 snapshot still
lands, edits stay local), the panel shows the cap, and recovery is
export + project-owner reset of the data node in the Firebase
console (rules deny any in-app reset), then a fresh save as v1,
clearing any old v1 slot in History if it blocks.
H3: `mmDocKey` is legacy unless version is an integer 0..1e9 and
`versionKey === 'v'+version`; the rules legacy condition matches
exactly, including non-integer versions.
Cheap mediums: attemptPush/ensureSnapshot cloud reads time out
(8s/6s/4s) into the existing snapshot-held fail-closed path
instead of hanging offline; an edition-denied QR mirror (pre-edition
node, removed member, expired/revoked) clears the persisted token
so reloads stop resurrecting the dead link — a live same-edition
own node read back means the denial was something else and the
token is kept.
Deploy order: redeploy rules FIRST, then push code immediately
back-to-back, then hard-refresh; do not test between. Rules-first
is fail-closed for old clients (honest saves keep working; a
wrong-fp or fp-mismatched legacy snapshot pauses until the new
client lands). After deploy smoke-test: author save, second member
save, legacy/no-versionKey doc save (snapshot lands, next save not
paused), admin History panel current slot verified (or UNVERIFIED
wrong-fp note with no recovery loop), QR scan-then-edit, and a
fresh QR after any dead-link toast. No push/deploy was done by the
cycle-6 fix itself.
Remaining residuals: rules still cannot hash content, so an
author/admin forging their own snapshot content with meta/audit fp
bound to the doc fp is detected by client content verification
(ensureSnapshot/panel/restore), not prevented server-side; a
wrong-fp backup is UNVERIFIED by construction until the next
commit; count/size/content-equality limits from earlier cycles are
unchanged. Rules file is 217,956 bytes (< 256 KiB).

## Cycle-7 must-fix (2026-12-21 re-audit cycle-4 HIGH)
Validator ordering bug in app.js and dashboard.js (identical shared
validator): the `accountsEmpty`/`entriesEmpty` handling assigned
`rawAccounts = []` / `rawEntries = []` for the valid flag-only form
(Firebase cannot store `[]`) BEFORE the both-present check, so the
check `rawAccounts !== null && accountsEmpty` always fired on a valid
flag-only book — counting a coercion drop and triggering a quarantine
hold on clean empty books (e.g. the legacy 12-accounts/0-entries doc).
Fix: capture `accountsPresent` / `entriesPresent` before the flag-only
assignment and test presence, in both places in both files. Flag-only
now validates with dropped 0; container+flag together is still exactly
one counted coercion (rules forbid the pair); missing container with
no flag is still malformed. Cache-bust for app.js/dashboard.js bumped
to `?v=20261222a` in index.html, company/index.html, dashboard.html
and company/dashboard.html (design.css/UI overhaul untouched).
Regression simulation (real validator + mm-cloud adopt/canonicalDoc):
flag-only dropped 0, each container+flag dropped 1, legacy 12/0
no-versionKey adopt with no hold, empty and 12/0 save/reload with no
hold, empty / empty-journal snapshot restore with no hold; the
fully-empty-over-non-empty empty-book guard still blocks and holds by
design. No push/deploy was done by the cycle-7 fix itself.
Persisted phantom hold: a device that already stored a quarantine
hold from that false coercion auto-clears it on enter/adopt
(`tryAutoClearPhantomQuarantine` + pure
`mmPhantomQuarantineDecision` in both mm-cloud.js copies, cache-bust
`mm-cloud.js?v=20261222a`) ONLY when provably phantom: no
incomplete-backup flag, a complete accumulated backup chain in which
every node re-validates with the fixed validator at dropped=0 with
raw records identical to canonical (extra allowlist-stripped fields
fail), the newest backup's books match the current cloud books, the
cloud doc itself re-validates clean, and no other live tab for the
edition+uid could be quarantining real records concurrently
(deferred with a toast; close the other tab and refresh). Sources
that were never pure validator drops (empty/invalid cloud books,
damaged local cache), real invalid records, empty books, and
malformed/mismatched chains leave the hold for export/acknowledge.
The backup is kept after auto-clear. Regression simulation (real
validator/canonicalDoc/fingerprint/decision/wrapper/adopt extracted):
45/45 — phantom single/chain/local-cache/type-switch/damaged-books
clear; real invalid, coercion, extra-field, empty, incomplete,
mismatch, malformed, and other-live-tab cases stay held. No
push/deploy was done by this fix itself.

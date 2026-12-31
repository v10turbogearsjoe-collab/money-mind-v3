/* Money Mind - login + protected cloud sync.
   Edition comes from data-edition on the <script> tag: "multi" (every user has private books)
   or "company" (one shared workspace for one company's staff).
   v3 hardening (audit 2026-12-21): version-checked writes, dirty-flag defer,
   server timestamps, validated adopt, expiring invite codes.
   Round-2: edition-scoped keys, dirty+fingerprint arbitration, refused
   adopt never advances base. Round-3: history snapshots + append-only
   audit, per-tab dirty/backup (cross-tab safe), quarantine hold, QR
   tombstones + same-token updates, offline enter from cache.
   Cycle-1: quarantine hold enforced in attemptPush/flushPush/mirror
   (every path), deterministic history/meta/audit ids bound by rules
   to the committed doc (versionKey), snapshot-before-replace in
   rules, awaited snapshot before dirty clears, verified prune.
   Cycle-2: rules bind versionKey === 'v'+version; admin/owner can
   clear provably mismatched (poisoned) history/meta/audit slots and
   re-snapshot; recovered per-tab dirty/backup cleared by key once
   resolved; historyMeta counts uncapped; snapshotBy-vs-author shown
   and history content verified where readable; member removal
   rotates the invite FIRST; quarantine hold persisted/shared.
   Cycle-3: history/meta/audit CREATE for a save slot is rules-bound
   to the doc author or the company admin (owner in multi), legacy
   slot included — a member cannot squat another author's slot, and
   a missing snapshot pauses saving until author/admin snapshots it.
   Permission-retry checks ensureSnapshot and holds instead of blind
   retrying; History panel probes the current/legacy slot and offers
   Clear + re-snapshot when squatted/missing/never snapshotted.
   Cycle-4 (confirmation audit + live bugs): adopt passes entriesEmpty
   (empty journal is valid, never quarantined); missing/mismatched
   versionKey is metadata migrated via the legacy slot, never a hold;
   quarantine toasts name the validator reason and a too-large backup
   leaves a persisted incomplete flag that re-warns and needs an extra
   explicit acknowledge; data doc carries content fp, meta/audit fp
   are rules-bound to it, matched current slot is undeletable while
   current (multi-path backup deletion blocked), admin/owner can
   clear any non-current/next/unverified slot; ensureSnapshot aligns
   to the server-read committed doc (exact updatedAt) and verifies
   existing slot content fp fail-closed; QR carries edition (company
   QR dies on member removal), token persisted for revoke on
   reload/logout; own-echo requires device AND author match.
   Cycle-5 (re-audit cycle-2 HIGHs): company history content is
   member-readable (audit stays admin/author) and attemptPush
   verifies the current slot's history content fingerprint before
   EVERY overwrite, fail-closed; ensureSnapshot snapshots the
   CANONICAL book (validator-clean content/counts, accountsEmpty/
   entriesEmpty exclusive) with placeholder by/device/updatedAt
   bound in rules only when the doc field is missing/invalid, so a
   legacy/nonconforming doc always migrates; pre-edition QR nodes
   are dead (edition required to read, immutable on update, expiry
   sanity-capped on read).
   Cycle-6 (re-audit cycle-3 HIGHs): legacy slot CREATE and the
   data-write legacy branch are rules-gated to genuinely legacy docs
   (version not an integer 0..1e9, or versionKey missing/mismatched)
   and the trio fp binds to the doc fp whenever it is well-formed —
   a forged legacy trio can no longer bypass a valid doc's snapshot.
   A wrong-fp doc stays on its versioned slot: the trio carries the
   stored fp (slotFp) over canonical content (canonFp), verifies as
   exactly that known mismatch, and is marked UNVERIFIED in the
   panel/restore while migration completes. Version transitions are
   exact in rules (invalid old -> 1, float old -> floor+1, int old
   -> old+1, cap 1e9) so no jump can brick the books.
   Cycle-7: validator captures accounts/entries presence BEFORE
   substituting [] for the accountsEmpty/entriesEmpty flag, so a
   valid empty journal/chart is never counted as a coercion (app.js
   + dashboard.js, identical). A persisted quarantine hold left by
   that false coercion auto-clears on enter/adopt ONLY when provably
   phantom: every accumulated backup node re-validates dropped=0
   with raw records identical to canonical, no incomplete-backup
   flag, newest backup matches the current cloud books, the cloud
   doc itself re-validates clean, and no other live tab could be
   quarantining real records concurrently. Backup is kept. */
(function () {
  const ED = document.currentScript.dataset.edition === 'company' ? 'company' : 'multi';
  /* ===== CONFIG — Money Mind v3 Firebase project (money-mind-v3).
     This is the ONLY config object; both mm-cloud.js copies are identical.
     Old v1/v2 project untouched. ===== */
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyDjw1RBLJRiL-dtPG2fSjkWQZ9HJ_wipUQ",
    authDomain: "money-mind-v3.firebaseapp.com",
    databaseURL: "https://money-mind-v3-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "money-mind-v3",
    storageBucket: "money-mind-v3.firebasestorage.app",
    messagingSenderId: "561303952681",
    appId: "1:561303952681:web:a8f58460dcc890189bab38"
  };
  firebase.initializeApp(FIREBASE_CONFIG);
  const db = firebase.database();
  const isDash = typeof renderLiveDashboard === 'function';
  const auth = isDash ? null : firebase.auth();
  const $ = id => document.getElementById(id);
  const arr = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
  const me = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); // tab/device id, 128-bit
  let myRole = ''; window.mmRole = ''; window.mmQuarantineHold = false;
  let auditAction = 'save', auditActionFp = null; // app sets window.mmAuditAction for destructive/restore saves
  let snapshotPending = null; // committed doc whose snapshot/audit still must land before any overwrite
  let lastHoldToast = 0;
  const newCode = () => [...crypto.getRandomValues(new Uint8Array(10))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  const SV = () => firebase.database.ServerValue.TIMESTAMP; // server clock, never the device clock
  // Offline reads must not hang a save forever: a timed-out read is a
  // failed read, and every caller fails closed (snapshot-held).
  const mmWithTimeout = (p, ms) => Promise.race([p,
    new Promise((_, rej) => setTimeout(() => rej(new Error('offline-timeout')), ms))]);
  const verOf = d => { // legacy/invalid doc version = 0 (never negative/huge: rules cap at 1e9)
    if (!d || typeof d.version !== 'number' || !isFinite(d.version)) return 0;
    const v = Math.floor(d.version);
    return (v >= 0 && v <= 1000000000) ? v : 0;
  };
  const toast = (m, t, a) => { try { if (typeof showToast === 'function') showToast(m, t || 'info', a || null); } catch (e) {} };
  const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // invite codes expire 7 days after issue/rotation
  const inviteCodeOf = v => (typeof v === 'string' ? v : (v && typeof v.code === 'string' ? v.code : ''));
  const inviteExpiryOf = v => (v && typeof v.createdAt === 'number') ? v.createdAt + INVITE_TTL_MS : null;
  let ref = null, pushTimer = null, note = '';
  // Version this client last saw on the cloud doc (enter/adopt/own write).
  // A push only commits if the cloud is still at exactly this version.
  let baseVersion = 0, baseUpdatedAt = 0, baseBy = '';
  let pendingRemote = null;      // remote doc deferred while local edits are unsaved
  let refusedMemo = null;        // identical empty/invalid remote already refused; suppress re-toast without advancing base
  let snoozedVersion = null;     // conflict version the user chose to keep both sides of
  let pushPending = false;       // debounce timer armed
  let pushInFlight = false;
  let requestGen = 0, consumedGen = 0; // dedupe queued pushes after conflict resolution
  let pushChain = Promise.resolve();
  // Edition-scoped key scheme (round-2): every per-user localStorage key is
  // suffixed '@<edition>@<uid>' so multi and company can never share a cache,
  // base version, stamp, or dirty flag on the same browser/account.
  // STORAGE_KEYS values become '<base>@<edition>@<uid>'; app.js derives its
  // stamp suffix as '@' + ENTRIES.split('@').slice(1).join('@'), which yields
  // '@<edition>@<uid>', so its stamp is 'mm_last_save@<edition>@<uid>'.
  const sufFor = uid => '@' + ED + '@' + uid;
  const baseKeyFor = uid => 'mm_base_version' + sufFor(uid);
  // Round-3 cross-tab: dirty flag + full backup are PER TAB. Two tabs of
  // the same edition/account share the cache keys, so a single dirty key
  // let tab B's clean adopt clear tab A's unsaved-work flag and overwrite
  // its cache. Per-tab keys + a per-tab doc backup make that impossible:
  // a tab only ever clears its own flag, and its books survive in its
  // backup even if another tab overwrites the shared cache.
  const dirtyPrefixFor = uid => 'mm_dirty' + sufFor(uid);
  const dirtyKeyFor = uid => dirtyPrefixFor(uid) + '@' + me;
  const dirtyDocKeyFor = uid => 'mm_dirty_doc' + sufFor(uid) + '@' + me;
  const presenceKeyFor = (uid, tab) => 'mm_tab' + sufFor(uid) + '@' + tab;
  const quarantineKeyFor = uid => 'mm_quarantine' + sufFor(uid);
  const quarantineHoldKeyFor = uid => 'mm_quarantine_hold' + sufFor(uid);
  // Cycle-4: set when quarantined records could NOT be stored in the
  // local backup (too large / storage blocked). Persisted so the
  // warning repeats on load/review and acknowledge needs an extra
  // explicit confirm naming the records as NOT backed up.
  const quarantineIncompleteKeyFor = uid => 'mm_quarantine_incomplete' + sufFor(uid);
  const qrTokenKeyFor = uid => 'mm_qr_token' + sufFor(uid);
  const snapshotOverrideKeyFor = uid => 'mm_snapshot_override' + sufFor(uid);
  const roleKeyFor = uid => 'mm_role' + sufFor(uid);
  const isLiveTab = (uid, tab) => {
    if (!tab || tab === me) return false;
    // 90s expiry: background tabs throttle the 2s heartbeat; a live
    // tab must not look dead and lose its dirty-flag protection.
    try { const t = Number(localStorage.getItem(presenceKeyFor(uid, tab))); return t > 0 && Date.now() - t < 90000; }
    catch (e) { return false; }
  };
  // Original (unsuffixed) local-cache keys, captured before enter() suffixes them.
  // enter() must always derive suffixed keys from these, never append twice:
  // a second enter() used to double-suffix, load defaults, and (with a recent
  // mm_last_save) push those defaults over the real cloud books.
  const BASE_STORAGE_KEYS = (typeof STORAGE_KEYS !== 'undefined') ? { ...STORAGE_KEYS } : {};
  let enteredUid = null; // enter() runs once per uid per page load
  let failedUid = null; // uid whose enter() failed; error view shown, do not loop
  // persist=false: in-memory only. Used when adopt is REFUSED (empty/invalid
  // remote) and for the both-changed stale base — a refused adopt must never
  // advance or persist the base. The dashboard never persists a base either:
  // merely viewing the live dashboard must not move the app's arbitration base.
  function setBase(v, updatedAt, by, persist) {
    baseVersion = v;
    if (updatedAt != null) baseUpdatedAt = updatedAt;
    if (by != null) baseBy = by;
    // Persist so the next load can tell "cloud moved since my base" apart
    // from "my offline edits sit on top of the current cloud version",
    // without trusting either device's clock.
    if (persist !== false && !isDash && enteredUid) {
      try { localStorage.setItem(baseKeyFor(enteredUid), String(v)); } catch (e) {}
    }
  }

  window.onload = null; // the old start-up ran before login; start-up now happens after login
  // Public dashboard link (no login): random token + the QR's 30-minute window, mirrored to shared/<token>.
  let token = '', tokenExp = 0, tokenTimer = null, mirrorFailing = false;
  // ---- Quarantine hold (round-3) ----
  // Records the validator drops/truncates/coerces are preserved verbatim
  // in a local backup and cloud saving is HELD until the user exports or
  // explicitly acknowledges — the sanitized state must never silently
  // overwrite the cloud copy that still contains those records.
  function updateQuarantineBtn() {
    const held = quarantineHeld();
    const b = $('mm-quar');
    if (b) b.classList.toggle('hidden', !held);
    const badge = $('nav-profile-badge');
    if (badge) badge.classList.toggle('hidden', !held);
  }
  // Cycle-2: the hold is persisted per edition+uid and read live, so it
  // is shared across tabs and survives reload — a second tab (or a
  // refresh) can no longer save sanitized books over quarantined
  // records just because its in-memory flag started false. app.js sets
  // the same key when it preserves quarantined records at load.
  function setQuarantineHold(on) {
    window.mmQuarantineHold = !!on;
    try {
      if (enteredUid) {
        if (on) localStorage.setItem(quarantineHoldKeyFor(enteredUid), '1');
        else localStorage.removeItem(quarantineHoldKeyFor(enteredUid));
      }
    } catch (e) {}
    updateQuarantineBtn();
  }
  const quarantineHeld = () => {
    if (window.mmQuarantineHold) return true;
    try {
      if (enteredUid && localStorage.getItem(quarantineHoldKeyFor(enteredUid)) === '1') {
        window.mmQuarantineHold = true;
        return true;
      }
    } catch (e) {}
    return false;
  };
  const quarantineIncomplete = () => {
    try {
      if (!enteredUid) return null;
      const v = JSON.parse(localStorage.getItem(quarantineIncompleteKeyFor(enteredUid)) || 'null');
      return (v && typeof v === 'object') ? v : null;
    } catch (e) { return null; }
  };
  function setQuarantineIncomplete(info) {
    try {
      if (!enteredUid) return;
      if (info) localStorage.setItem(quarantineIncompleteKeyFor(enteredUid), JSON.stringify(info));
      else localStorage.removeItem(quarantineIncompleteKeyFor(enteredUid));
    } catch (e) {}
  }
  function holdToast() {
    if (Date.now() - lastHoldToast < 10000) return;
    lastHoldToast = Date.now();
    toast('Cloud saving and QR are paused by the quarantine hold. Export the quarantine backup first (Quarantine button on the Profile page) \u2014 never acknowledge without exporting, or the next save can permanently overwrite those records.', 'error',
      { label: 'Review', onClick: () => window.mmReviewQuarantine() });
  }
  function holdQuarantine(raw, dropped, source, errors) {
    if (isDash || !dropped) return;
    setQuarantineHold(true);
    let backupTooLarge = false, hadPrevious = false;
    try {
      if (enteredUid) {
        // Accumulate: a second quarantine must never overwrite the first
        // preserved backup. If the combined payload is too large, keep
        // the earlier backup (hold still applies either way) — but say
        // so loudly: these records are then NOT in any local backup.
        let previous = null;
        try { previous = JSON.parse(localStorage.getItem(quarantineKeyFor(enteredUid)) || 'null'); } catch (e) {}
        hadPrevious = !!previous;
        const payload = JSON.stringify(previous
          ? { at: Date.now(), source, dropped, raw, previous }
          : { at: Date.now(), source, dropped, raw });
        if (payload.length < 2000000) localStorage.setItem(quarantineKeyFor(enteredUid), payload);
        else backupTooLarge = true;
      }
    } catch (e) { backupTooLarge = true; } // quota/blocked storage: same warning
    if (backupTooLarge)
      setQuarantineIncomplete({ at: Date.now(), source, dropped,
        reason: (errors && errors[0]) || '' });
    updateQuarantineBtn();
    toast(dropped + ' invalid record(s) were quarantined (' + source + ').' +
      mmQuarantineReason(errors) +
      ' Cloud saving is paused so they are not permanently deleted. Export the quarantine backup first (Quarantine button on the Profile page) \u2014 do NOT acknowledge without exporting.' +
      (backupTooLarge
        ? ' WARNING: the quarantine backup was TOO LARGE to store on this device' +
          (hadPrevious ? ' (the earlier backup was kept; these newest records are not in it)' : ' (no local backup of these records exists)') +
          ' — do NOT acknowledge until the cloud copy is safely exported elsewhere.'
        : ''),
      'error', { label: 'Review', onClick: () => window.mmReviewQuarantine() });
  }
  window.mmExportQuarantine = function () {
    try {
      const raw = enteredUid && localStorage.getItem(quarantineKeyFor(enteredUid));
      if (!raw) { toast('No quarantine backup on this device.', 'info'); return false; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
      a.download = 'money-mind-quarantine-backup-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      return true;
    } catch (e) { toast('Quarantine export failed: ' + ((e && e.message) || e), 'error'); return false; }
  };
  window.mmReviewQuarantine = function () {
    const incomplete = quarantineIncomplete();
    const incompleteWarn = incomplete
      ? '\n\nWARNING: some quarantined records were NOT backed up on this device (' +
        (incomplete.source || 'quarantine') + ', ' + (incomplete.dropped || '?') +
        ' record(s) \u2014 the backup was too large or storage was blocked). ' +
        'Exporting below exports only what WAS stored; the rest exist only in the cloud copy until the next save overwrites it.'
      : '';
    let storedRaw = null;
    try { storedRaw = enteredUid && localStorage.getItem(quarantineKeyFor(enteredUid)); } catch (e) {}
    if (!storedRaw) {
      // No exportable backup on this device: acknowledging is blocked
      // unless the user attests the cloud copy was exported elsewhere.
      // Never acknowledge without an export.
      if (!incomplete) {
        toast('No quarantine backup is stored on this device, so there is nothing to export here and acknowledging is blocked. Do not log out or clear site data; screenshot this and ask for help before acknowledging.', 'error');
        return;
      }
      if (!confirm('Quarantined records were NOT backed up on this device, so there is nothing to export here.' + incompleteWarn +
          '\n\nAcknowledging without an export would permanently lose them on the next save, so it is blocked.' +
          '\n\nOK = I have ALREADY exported the cloud copy elsewhere and saved that file; continue.' +
          '\nCancel = Keep saving paused (recommended). Do not log out or clear site data.')) return;
      if (!confirm('FINAL WARNING: you are attesting the cloud copy is safely exported elsewhere.' +
          '\n\nOK = Acknowledge and resume saving; the next save overwrites the cloud books.' +
          '\nCancel = Keep saving paused.')) return;
      setQuarantineIncomplete(null);
      setQuarantineHold(false);
      toast('Quarantine acknowledged after external-export attestation. Cloud saving resumed.', 'info');
      if (typeof window.pushToCloud === 'function') window.pushToCloud();
      return;
    }
    // Step 1: export is the only way forward; Cancel keeps the hold.
    if (!confirm('Quarantined records are preserved in a local backup and cloud saving + QR are paused.' +
        incompleteWarn +
        '\n\nStep 1 of 3 \u2014 export first. Never acknowledge without exporting: the next save after acknowledging permanently overwrites the quarantined records in the cloud.' +
        '\n\nOK = Export the backup file now (money-mind-quarantine-backup-....json).' +
        '\nCancel = Keep saving paused. Do not log out or clear site data before exporting.')) return;
    if (!window.mmExportQuarantine()) {
      toast('Quarantine export failed, so acknowledging stays blocked. Keep saving paused and try exporting again via the Quarantine button.', 'error');
      return;
    }
    // Step 2: the browser cannot prove the download saved; require the
    // user to confirm the file is actually on disk before Step 3.
    if (!confirm('Step 2 of 3 \u2014 check the download.' +
        '\n\nOK = The money-mind-quarantine-backup-....json file downloaded and I can see it in my downloads/files.' +
        '\nCancel = I cannot see it / it did not save \u2014 keep saving paused and export again.')) return;
    // Step 3: acknowledge only now, after export + attestation.
    if (!confirm('Step 3 of 3 \u2014 acknowledge the quarantine and resume cloud saving?' +
        '\n\nThe next save will overwrite the cloud books with the cleaned books (quarantined records stay only in the exported backup file and the local backup).' +
        incompleteWarn +
        '\n\nOK = Acknowledge and resume saving.\nCancel = Keep saving paused.')) return;
    if (incomplete && !confirm('FINAL WARNING: some quarantined records were NOT backed up on this device, so the exported file does not contain them.' +
        '\n\nOK only if you have ALSO exported the cloud copy elsewhere and saved it \u2014 acknowledging now permanently overwrites those records in the cloud.' +
        '\nCancel = Keep saving paused and export the cloud copy elsewhere first.')) return;
    setQuarantineIncomplete(null);
    setQuarantineHold(false); // clears the shared/persisted hold for every tab
    toast('Quarantine acknowledged after export. Cloud saving resumed; local backup kept on this device.', 'info');
    if (typeof window.pushToCloud === 'function') window.pushToCloud();
  };
  // Cycle-7: another live tab could quarantine REAL records while
  // this tab decides the hold is phantom, so auto-clear defers
  // while any other tab for this edition+uid has a recent presence
  // heartbeat (10 min, background-tab timer throttling included).
  // Closing the other tab and refreshing then clears it.
  function hasOtherLiveTab(uid) {
    try {
      const prefix = 'mm_tab' + sufFor(uid) + '@';
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(prefix)) continue;
        const tab = k.slice(prefix.length);
        if (!tab || tab === me) continue;
        const t = Number(localStorage.getItem(k));
        if (t > 0 && Date.now() - t < 600000) return true;
      }
    } catch (e) { return true; } // storage unreadable: fail closed
    return false;
  }
  // Auto-clear a PROVABLY phantom persisted quarantine hold (the old
  // entriesEmpty ordering bug) so the user never has to acknowledge
  // a false alarm — acknowledging a real quarantine permanently
  // overwrites those records on the next save, so it must never be
  // the recovery path for a bug. The proof itself is
  // mmPhantomQuarantineDecision (pure, below); here we gate on live
  // tabs and re-read storage immediately before clearing. The
  // backup is KEPT (export/audit), and a real quarantine
  // accumulated later still holds. snap = current cloud doc.
  function tryAutoClearPhantomQuarantine(snap) {
    if (isDash || !enteredUid || !snap || !quarantineHeld()) return false;
    if (quarantineIncomplete()) return false;
    let backupRaw = null;
    try { backupRaw = localStorage.getItem(quarantineKeyFor(enteredUid)); }
    catch (e) { return false; }
    const decision = mmPhantomQuarantineDecision(backupRaw, null, snap,
      { validateBook, canonicalDoc, fpHash, bizTypes: BIZ_TYPES });
    if (!decision.clear) return false;
    if (hasOtherLiveTab(enteredUid)) {
      toast('A false quarantine hold was found, but another Money Mind tab is open on this device, so cloud saving stays paused for now. Close the other tab and refresh to clear it automatically \u2014 do not acknowledge it.', 'info');
      return false;
    }
    try {
      // Nothing may have changed under us: same backup, still no
      // incomplete flag, still no other live tab.
      if (localStorage.getItem(quarantineKeyFor(enteredUid)) !== backupRaw) return false;
      if (quarantineIncomplete()) return false;
      if (hasOtherLiveTab(enteredUid)) return false;
    } catch (e) { return false; }
    setQuarantineHold(false); // clears the shared/persisted hold for every tab
    toast('That quarantine was a false alarm from an old bug: your books re-check clean and match the cloud copy, so cloud saving has resumed automatically. The quarantine backup is kept on this device.', 'info');
    return true;
  }
  // Raw local doc (no sanitization) from globals.
  const rawDoc = () => JSON.parse(JSON.stringify({ businessType, companyInfo, accounts, entries,
    books: (typeof booksByType !== 'undefined' ? booksByType : {}),
    by: (auth && auth.currentUser) ? auth.currentUser.uid : '', device: me }));
  // Pure canonical form: every book run through the validator, invalid or
  // empty OTHER types omitted (they bricked every push when shipped
  // verbatim; omitting preserves the cloud copy and local raw book).
  // Returns {doc, dropped, badTypes:[...]}. No side effects.
  function canonicalDoc(doc) {
    const d = (doc && typeof doc === 'object') ? doc : {};
    let dropped = 0;
    const errors = [];
    const type = BIZ_TYPES.includes(d.businessType) ? d.businessType : 'trading';
    const cur = validateBook({ companyInfo: d.companyInfo, accounts: d.accounts, accountsEmpty: d.accountsEmpty, entries: d.entries, entriesEmpty: d.entriesEmpty });
    dropped += cur.dropped || 0;
    (cur.errors || []).forEach(e => errors.push(e));
    const out = { businessType: type,
      companyInfo: cur.book ? cur.book.companyInfo : { name: '', tagline: '' },
      accounts: cur.book ? cur.book.accounts : [],
      entries: cur.book ? cur.book.entries : [],
      books: {}, by: d.by || '', device: d.device || me };
    const badTypes = [];
    const rawBooks = (d.books && typeof d.books === 'object' && !Array.isArray(d.books)) ? d.books : {};
    Object.keys(rawBooks).forEach(k => {
      if (!BIZ_TYPES.includes(k)) { dropped++; errors.push('books.' + k + ': unknown business type'); return; }
      if (k === type) return; // top level is authoritative for current type
      const r = validateBook(rawBooks[k]); // whole book: entriesEmpty rides along
      dropped += r.dropped || 0;
      (r.errors || []).forEach(e => errors.push(k + ' books: ' + e));
      if (!r.book || !r.book.accounts.length) { badTypes.push(k); return; }
      out.books[k] = r.book;
    });
    if (out.accounts.length) out.books[type] = { companyInfo: out.companyInfo, accounts: out.accounts, entries: out.entries };
    // Firebase cannot store []: empty accounts/entries ride as
    // accountsEmpty/entriesEmpty, NEVER together with the container
    // (rules forbid both pairs on data/books/shared/history).
    const flagEmpty = b => {
      if (!b || typeof b !== 'object') return;
      if (!Array.isArray(b.entries) || !b.entries.length) { delete b.entries; b.entriesEmpty = true; }
      else delete b.entriesEmpty;
      if (!Array.isArray(b.accounts) || !b.accounts.length) { delete b.accounts; b.accountsEmpty = true; }
      else delete b.accountsEmpty;
    };
    flagEmpty(out);
    Object.values(out.books).forEach(flagEmpty);
    return { doc: out, dropped, badTypes, errors };
  }
  let otherTypeMemo = '';
  const cleanDoc = () => {
    const raw = rawDoc();
    const { doc, dropped, badTypes, errors } = canonicalDoc(raw);
    if (badTypes.length && !isDash && enteredUid) {
      const memo = badTypes.join(',') + ':' + dropped;
      if (memo !== otherTypeMemo) {
        otherTypeMemo = memo;
        holdQuarantine(raw.books, dropped || badTypes.length, 'damaged ' + badTypes.join('/') + ' books', errors);
        toast('Your saved ' + badTypes.join(' and ') + ' books are damaged and were left out of the cloud save so they cannot brick saving. Switch to that type to repair, or reset it from the quarantine review.',
          'error', { label: 'Reset type', onClick: () => window.mmRepairOtherType(badTypes[0]) });
      }
    }
    return doc;
  };
  // Recovery path for a damaged other-type book: replace ONLY that type
  // with its template after explicit confirm; raw stays in quarantine.
  window.mmRepairOtherType = function (type) {
    if (!BIZ_TYPES.includes(type) || typeof BUSINESS_TEMPLATES === 'undefined') return;
    if (!confirm('Reset the damaged ' + type + ' books to the sample template?\n\nThe damaged copy stays in the local quarantine backup. Your other books are untouched.')) return;
    const tpl = BUSINESS_TEMPLATES[type];
    booksByType[type] = JSON.parse(JSON.stringify({ companyInfo: { name: tpl.companyName, tagline: tpl.tagline }, accounts: tpl.accounts, entries: tpl.entries }));
    otherTypeMemo = '';
    if (typeof saveSystemData === 'function') saveSystemData();
    toast(type + ' books reset to the sample template.', 'info');
  };
  // Fingerprint over the POST-VALIDATION canonical doc (round-3): load-time
  // transforms (trims, coercions, name fill) no longer change the hash, so
  // a dirty flag written before reload still matches after it.
  const canon = v => Array.isArray(v) ? v.map(canon)
    : (v && typeof v === 'object')
      ? Object.keys(v).sort().reduce((o, k) => { if (v[k] !== undefined) o[k] = canon(v[k]); return o; }, {})
      : v;
  const normBook = b => ({
    companyInfo: { name: String((b && b.companyInfo && b.companyInfo.name) || ''),
      tagline: String((b && b.companyInfo && b.companyInfo.tagline) || '') },
    accounts: arr(b && b.accounts), entries: arr(b && b.entries) });
  const fingerprint = doc => {
    const c = canonicalDoc(doc).doc;
    return JSON.stringify(canon({ businessType: c.businessType, ...normBook(c),
      books: Object.keys(c.books || {}).sort()
        .reduce((o, k) => { o[k] = normBook(c.books[k]); return o; }, {}) }));
  };
  const fpHash = doc => {
    const str = fingerprint(doc);
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  };
  const MAX_DOC_BYTES = 4500000; // doc-size guard: localStorage/RTDB safety
  const docTooBig = doc => { try { return JSON.stringify(doc).length > MAX_DOC_BYTES; } catch (e) { return true; } };
  /* Per-tab persisted dirty (round-3): {fp, base, tab} under this tab's
     own key, plus a full doc backup under this tab's key. Cleared ONLY
     by this tab on a committed push of exactly that fingerprint (or a
     clean adopt when no live other tab is dirty). */
  let bc = null;
  try { bc = new BroadcastChannel('mm-' + ED); } catch (e) {}
  const broadcast = msg => { try { if (bc) bc.postMessage({ ...msg, tab: me }); } catch (e) {} };
  function persistDirty() {
    if (isDash || !enteredUid) return;
    try {
      const doc = cleanDoc();
      localStorage.setItem(dirtyKeyFor(enteredUid),
        JSON.stringify({ fp: fpHash(doc), base: baseVersion, tab: me, at: Date.now() }));
      const payload = JSON.stringify(doc);
      if (payload.length < 2000000) localStorage.setItem(dirtyDocKeyFor(enteredUid), payload);
      broadcast({ type: 'dirty' });
    } catch (e) {}
  }
  function readAllPersistedDirty(uid) {
    const out = [];
    try {
      const prefix = dirtyPrefixFor(uid);
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || (k !== prefix && !k.startsWith(prefix + '@'))) continue;
        try {
          const r = JSON.parse(localStorage.getItem(k) || 'null');
          if (r && typeof r.fp === 'string') out.push({ ...r, key: k, tab: r.tab || k.slice(prefix.length + 1) || '' });
        } catch (e) {}
      }
    } catch (e) {}
    return out;
  }
  function readPersistedDirty(uid) {
    const all = readAllPersistedDirty(uid);
    return all.find(r => r.tab === me) || all[0] || null;
  }
  const otherLiveDirty = uid => readAllPersistedDirty(uid || enteredUid)
    .filter(r => isLiveTab(uid || enteredUid, r.tab));
  // Cycle-2 H2: a dirty flag/backup RECOVERED at enter from a dead
  // tab/session (chosen by arbitration, mismatch-flagged, or already
  // equal to the cloud) must be cleared BY ITS OWN KEY once resolved —
  // successful push, clean adopt, or conflict resolution. Leaving it
  // meant the next reload resurrected its stale backup/base behind
  // the cloud. A flag belonging to a LIVE other tab is never cleared
  // here; that tab owns it.
  let recoveredDirty = []; // [{key, tab, fp}]
  function registerRecoveredDirty(rec) {
    if (!rec || !rec.key || rec.tab === me) return;
    if (!recoveredDirty.some(r => r.key === rec.key))
      recoveredDirty.push({ key: rec.key, tab: rec.tab || '', fp: rec.fp || '' });
  }
  function clearRecoveredDirty() {
    if (!enteredUid || !recoveredDirty.length) return;
    try {
      const live = new Set(readAllPersistedDirty(enteredUid)
        .filter(r => isLiveTab(enteredUid, r.tab)).map(r => r.tab));
      const { clear, keep } = mmRecoveredToClear(recoveredDirty, live);
      clear.forEach(r => {
        localStorage.removeItem(r.key);
        if (r.tab) localStorage.removeItem('mm_dirty_doc' + sufFor(enteredUid) + '@' + r.tab);
      });
      recoveredDirty = keep;
      if (clear.length) broadcast({ type: 'clean' });
    } catch (e) {}
  }
  function clearPersistedDirty(onlyFp) {
    if (!enteredUid) return;
    try {
      const own = readAllPersistedDirty(enteredUid).filter(r => r.tab === me || !r.tab);
      own.forEach(r => {
        if (onlyFp && r.fp !== onlyFp) return;
        localStorage.removeItem(r.key);
        localStorage.removeItem(dirtyDocKeyFor(enteredUid));
      });
      // No onlyFp = clean adopt / conflict reload: the recovered
      // state is resolved too. With onlyFp, callers that committed a
      // push call clearRecoveredDirty() explicitly (the recovered
      // content is an ancestor of the committed doc even if the user
      // edited further before pushing).
      if (!onlyFp) clearRecoveredDirty();
      broadcast({ type: 'clean' });
    } catch (e) {}
  }
  // Cycle-4 QR persistence: token+expiry stored per edition+uid so a
  // reload can still revoke it and logout revokes before sign-out.
  // A persisted token from a previous session is restored if still
  // live (same QR keeps working) or revoked on enter if expired.
  function persistQrToken() {
    try {
      if (!enteredUid) return;
      if (token) localStorage.setItem(qrTokenKeyFor(enteredUid),
        JSON.stringify({ token, exp: tokenExp }));
      else localStorage.removeItem(qrTokenKeyFor(enteredUid));
    } catch (e) {}
  }
  function readPersistedQrToken(uid) {
    try {
      const v = JSON.parse(localStorage.getItem(qrTokenKeyFor(uid)) || 'null');
      return (v && typeof v.token === 'string' && /^[a-z0-9]{24}$/.test(v.token))
        ? v : null;
    } catch (e) { return null; }
  }
  // QR mirror: serialized, same token for edits (viewers are never kicked
  // by an edit/keystroke), spaced so server updatedAt strictly increases.
  let mirrorChain = Promise.resolve(), lastMirrorAt = 0;
  const mirror = (sourceDoc, version) => {
    const run = async () => {
      if (quarantineHeld()) return false; // never mirror sanitized books over quarantined records
      if (!(token && Date.now() < tokenExp)) return false;
      if (!auth || !auth.currentUser) return false;
      const t = token;
      const wait = 1100 - (Date.now() - lastMirrorAt);
      if (lastMirrorAt && wait > 0) await new Promise(r => setTimeout(r, wait));
      let shared;
      try {
        const { books, fp, versionKey, ...rest } = sourceDoc || cleanDoc();
        // edition binds the QR to its workspace: rules kill a company
        // QR the moment its owner is removed from the company, and a
        // removed member cannot mirror-update it either.
        shared = { ...rest, edition: ED,
          version: version != null ? version : (baseVersion || 0),
          updatedAt: SV(), owner: auth.currentUser.uid, expiresAt: tokenExp };
        if (docTooBig(shared)) { mirrorFailed(new Error('books too large for live QR view')); return false; }
      } catch (e) { mirrorFailed(e); return false; }
      lastMirrorAt = Date.now();
      return db.ref('shared/' + t).set(shared)
        .then(() => { mirrorFailing = false; return true; })
        .catch(async e => {
          // Edition-denied mirror: a pre-edition shared node (no
          // edition field) can never be mirror-updated (rules require
          // edition equality) and is unreadable, and a removed
          // member's company QR is likewise dead. If the node does
          // not read back as a live same-edition node owned by us,
          // clear the persisted token so reloads stop resurrecting
          // the dead link; a live own node means the denial was
          // something else (stale auth claim, validation) — keep it.
          if (e && e.code === 'PERMISSION_DENIED' && token === t) {
            let live = null;
            try { live = (await mmWithTimeout(db.ref('shared/' + t).once('value'), 4000)).val(); }
            catch (e2) { live = null; }
            const ownLive = !!(live && live.edition === ED &&
              auth && auth.currentUser && live.owner === auth.currentUser.uid &&
              typeof live.expiresAt === 'number' && live.expiresAt > Date.now());
            if (!ownLive && token === t) {
              token = ''; tokenExp = 0; clearTimeout(tokenTimer);
              persistQrToken(); mirrorFailing = false;
              toast('That QR link is dead (created before the edition binding, expired, or revoked) and was cleared. Generate a fresh QR code to share again.', 'error');
              return false;
            }
          }
          mirrorFailed(e); return false;
        });
    };
    const p = mirrorChain.then(run, run);
    mirrorChain = p.catch(() => false);
    return p;
  };
  function mirrorFailed(e) {
    window.mmQrLastError = (e && e.code ? '[' + e.code + '] ' : '') + ((e && e.message) || e || 'unknown error');
    console.error('Money Mind QR mirror failed', e);
    if (mirrorFailing) return;
    mirrorFailing = true;
    const code = e && e.code ? '[' + e.code + '] ' : '';
    toast('QR live view could not update ' + code + ((e && e.message) || e) +
      ' Visitors may see older numbers; your books still save normally.', 'error');
  }
  window.mmMirrorShared = mirror;
  // Tombstone first, then delete: rules refuse recreating a tombstoned
  // token for anyone (incl. the owner), so an old QR photo can never
  // revive with spoofed or extended numbers.
  async function revokeToken(t) {
    if (!t || !/^[a-z0-9]{24}$/.test(t) || !auth || !auth.currentUser) return;
    try {
      // expiresAt is copied from the shared node itself (rules require
      // equality), never from the device clock / local tokenExp guess.
      let exp = null;
      try { const cur = (await db.ref('shared/' + t).once('value')).val(); if (cur && typeof cur.expiresAt === 'number') exp = cur.expiresAt; } catch (e) {}
      const rec = { owner: auth.currentUser.uid, at: SV() };
      if (exp !== null) rec.expiresAt = exp;
      await db.ref('sharedTombstones/' + t).set(rec);
    } catch (e) { /* already tombstoned / node gone: delete below still runs */ }
    try { await db.ref('shared/' + t).remove(); } catch (e) {}
  }
  window.mmRevokeShared = async () => {
    const t = token;
    // Read the persisted token BEFORE clearing it: a previous
    // session's token that differs must be revoked too.
    const stale = enteredUid && readPersistedQrToken(enteredUid);
    token = ''; tokenExp = 0; window.mmSharedExpiresAt = 0;
    clearTimeout(tokenTimer); persistQrToken();
    await revokeToken(t);
    if (stale && stale.token !== t) await revokeToken(stale.token);
    persistQrToken();
  };
  let qrChain = Promise.resolve();
  if (typeof encodeQrSnapshot === 'function') window.encodeQrSnapshot = () => {
    const run = async () => {
      if (quarantineHeld()) { window.mmQrLastError = 'Quarantine hold is pausing cloud saving, so the QR live view cannot be created until it is reviewed (Quarantine button on the Profile page). Export the quarantine backup first \u2014 do not acknowledge it without exporting.'; holdToast(); return ''; } // no QR of sanitized books while held
      // Reuse the live token: reopening the dialog / editing / typing in
      // the URL field updates the SAME shared node, scanned phones stay.
      if (token && Date.now() < tokenExp) {
        const ok = await mirror();
        if (ok) { window.mmSharedOwner = auth.currentUser.uid; window.mmSharedExpiresAt = tokenExp; return token; }
        return ''; // mirror failed: do not hand out a stale QR, keep token for retry
      }
      const old = token;
      // Rejection sampling: no modulo bias in the token.
      const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
      let t = '';
      while (t.length < 24) {
        crypto.getRandomValues(new Uint8Array(32)).forEach(b => { if (b < 252 && t.length < 24) t += chars[b % 36]; });
      }
      token = t;
      tokenExp = (typeof qrExpiresAt !== 'undefined' && qrExpiresAt > Date.now()) ? qrExpiresAt : Date.now() + 30 * 60 * 1000;
      persistQrToken();
      clearTimeout(tokenTimer);
      tokenTimer = setTimeout(() => {
        if (token === t) { token = ''; tokenExp = 0; persistQrToken(); }
        revokeToken(t);
      }, Math.max(0, tokenExp - Date.now()) + 1000);
      const ok = await mirror();
      if (!ok) {
        token = ''; tokenExp = 0; clearTimeout(tokenTimer); persistQrToken();
        toast('QR could not be created because the live view failed to save. Check your connection and try again.', 'error');
        return '';
      }
      if (old && old !== t) revokeToken(old);
      window.mmSharedOwner = auth.currentUser.uid;
      window.mmSharedExpiresAt = tokenExp;
      auditWrite('qr-create', baseVersion, t);
      return t;
    };
    const p = qrChain.then(run, run); // serialize regeneration races
    qrChain = p.catch(() => '');
    return p;
  };

  const inp = 'mm-field';
  const btn = '';
  function view(html) {
    let o = $('mm-auth');
    if (!o) {
      o = document.createElement('div');
      o.id = 'mm-auth';
      o.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-auto';
      document.body.appendChild(o);
    }
    o.style.display = 'flex';
    o.innerHTML = html;
  }

  function login() {
    const co = ED === 'company';
    view(`<div class="mm-auth-split"><aside class="mm-auth-aside mm-ruled-dark"><svg class="mm-mark mm-mark-lg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg><div class="mm-auth-word">Money Mind</div><div class="mm-auth-est">Ledger · Est. 2026</div><p class="mm-auth-line">Every debit has its credit.<br>Every book, balanced.</p><div class="mm-auth-folio">Dr&nbsp;&nbsp;·&nbsp;&nbsp;Cr</div></aside>
    <form id="mm-f" class="mm-auth-card space-y-3">
      <div class="mm-auth-lockup"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg><div><div class="mm-auth-lockup-word">Money Mind</div><div class="eyebrow">Ledger · Est. 2026</div></div></div>
      <h2 class="mm-auth-title">${co ? 'Company workspace' : 'Welcome back'}</h2>
      <p class="mm-auth-sub">${co ? 'Staff login only. New staff need the admin invite code.' : 'Sign in to your private books.'}</p>
      <input id="mm-e" type="email" required autocomplete="email" placeholder="Email" class="${inp}">
      <input id="mm-p" type="password" required minlength="6" autocomplete="current-password" placeholder="Password (min 6 characters)" class="${inp}">
      ${co ? `<input id="mm-c" maxlength="32" placeholder="Invite code (new staff only)" class="${inp}">` : ''}
      <label class="flex items-start gap-2 text-xs" style="color:#55655C;line-height:1.5"><input type="checkbox" id="mm-age" class="mt-0.5"><span>I confirm I am 18 or older and agree to the <a href="${ED === 'company' ? '../' : ''}terms.html" target="_blank" class="mm-auth-link">Terms</a> and <a href="${ED === 'company' ? '../' : ''}privacy.html" target="_blank" class="mm-auth-link">Privacy Policy</a> (required to create an account)</span></label>
      <div id="mm-m" class="text-xs font-bold text-rose-600"></div>
      <button class="mm-auth-btn">Sign in</button>
      <button type="button" id="mm-s" class="mm-auth-btn-ghost">Create account</button>
      <button type="button" id="mm-r" class="mm-auth-link">Forgot password?</button>
    </form></div>`);
    $('mm-m').textContent = note; note = '';
    const creds = () => { if (co) sessionStorage.setItem('mm_code', $('mm-c').value.trim()); return [$('mm-e').value.trim(), $('mm-p').value]; };
    const fail = e => {
      $('mm-m').className = 'text-xs font-bold text-rose-600';
      $('mm-m').textContent = ({
        'auth/invalid-credential': 'Wrong email or password.', 'auth/user-not-found': 'Wrong email or password.',
        'auth/wrong-password': 'Wrong email or password.', 'auth/email-already-in-use': 'This email already has an account - sign in instead.',
        'auth/weak-password': 'Password must be at least 6 characters.', 'auth/too-many-requests': 'Too many attempts - try again later.'
      })[e.code] || e.message;
    };
    let busy = false;
    const setBusy = v => { busy = v; document.querySelectorAll('#mm-f button').forEach(b => { b.disabled = v; }); };
    const run = p => { if (busy) return; setBusy(true); p.catch(fail).finally(() => setBusy(false)); };
    $('mm-f').onsubmit = ev => { ev.preventDefault(); if (!$('mm-e').value.trim()) { $('mm-m').textContent = 'Enter your email.'; return; } run(auth.signInWithEmailAndPassword(...creds())); };
    $('mm-s').onclick = () => {
      if (busy) return;
      if (!$('mm-age').checked) { $('mm-m').className = 'text-xs font-bold text-rose-600'; $('mm-m').textContent = 'Please confirm you are 18 or older and agree to the Terms and Privacy Policy.'; return; }
      if (!$('mm-p').value.trim()) { $('mm-m').className = 'text-xs font-bold text-rose-600'; $('mm-m').textContent = 'Password cannot be only spaces.'; return; }
      if ($('mm-f').reportValidity()) run(auth.createUserWithEmailAndPassword(...creds()));
    };
    $('mm-r').onclick = () => {
      const e = $('mm-e').value.trim();
      if (!e) { $('mm-m').textContent = 'Type your email first.'; return; }
      auth.sendPasswordResetEmail(e).then(() => { $('mm-m').className = 'text-xs font-bold text-pine-600'; $('mm-m').textContent = 'Reset link sent - check your email.'; }, fail);
    };
  }

  /* ===== History snapshots + append-only audit (round-3, cycle-1) =====
     Deterministic ids: history/<key>, historyMeta/<key>, audit/<key>
     where key is the committed doc's versionKey ('v<version>', or
     'legacy' for a pre-versionKey doc being migrated). Rules bind
     each record to the CURRENT committed data node (version/by/
     updatedAt must match it, id must equal its versionKey), so a
     member cannot forge/spam snapshots or audit rows: one slot per
     committed version, create-only. Rules also require the previous
     version's history+meta+audit to exist before data can be
     overwritten (snapshot-before-replace, incl. raw REST writes).
     Content itself cannot be compared in RTDB rules (no subtree
     equality / no numChildren), so meta carries counts + content
     fingerprint and the panel/restore verify meta against the
     snapshot content and warn on mismatch. */
  const histBase = () => ED === 'company' ? 'company' : 'users/' + enteredUid;
  const canRestore = () => ED !== 'company' || myRole === 'admin';
  // --- pure helpers (extracted by simulations; keep marker lines) ---
  // MM-PURE-BEGIN
  const mmKeyForVersion = v => 'v' + Math.max(0, Math.floor(Number(v) || 0));
  // Missing OR mismatched versionKey is legacy metadata, never a
  // quarantine reason: the doc migrates through the legacy slot and
  // the next commit writes versionKey === 'v'+version (rules-bound).
  // Canonical snapshot fields for a possibly-legacy doc: content is
  // canonicalized by ensureSnapshot; meta fields are preserved when
  // valid and replaced by these placeholders when missing/invalid.
  // Rules bind the placeholder ONLY for the missing/invalid case, so
  // a legacy doc (no by/device/updatedAt) can always be snapshotted
  // by the author/admin/owner instead of bricking migration.
  const MM_LEGACY_BY = 'legacy-unknown';
  const MM_LEGACY_DEVICE = 'legacy-unknown';
  const MM_LEGACY_UPDATED_AT = 1577836800000; // 2020-01-01 sentinel
  const mmSnapshotFieldsFor = (d, nowMs) => {
    const doc = (d && typeof d === 'object') ? d : {};
    const now = (typeof nowMs === 'number' && isFinite(nowMs)) ? nowMs : Date.now();
    return {
      version: verOf(doc),
      by: (typeof doc.by === 'string' && doc.by.length >= 1 && doc.by.length <= 128)
        ? doc.by : MM_LEGACY_BY,
      device: (typeof doc.device === 'string' && doc.device.length >= 1 && doc.device.length <= 64)
        ? doc.device : MM_LEGACY_DEVICE,
      updatedAt: (typeof doc.updatedAt === 'number' && isFinite(doc.updatedAt) &&
          doc.updatedAt >= MM_LEGACY_UPDATED_AT && doc.updatedAt <= now + 5000)
        ? doc.updatedAt : MM_LEGACY_UPDATED_AT,
      businessType: ['trading', 'service', 'manufacturing'].includes(doc.businessType)
        ? doc.businessType : 'trading'
    };
  };
  // Legacy routing keys on version/versionKey ONLY, never on fp: a
  // doc is legacy unless its version is an integer 0..1e9 AND its
  // versionKey is exactly 'v'+version (mirrors the rules gate, incl.
  // non-integer/string/negative/>1e9 versions). A wrong-fp doc with a
  // valid version+key stays on its versioned slot (see slotFp below)
  // instead of escaping into the legacy slot.
  const mmVersionValid = d => !!d && typeof d.version === 'number' &&
    isFinite(d.version) && d.version % 1 === 0 &&
    d.version >= 0 && d.version <= 1000000000;
  const mmDocKey = d => (mmVersionValid(d) && d.versionKey === 'v' + d.version)
    ? d.versionKey : 'legacy';
  const mmIsLegacyDoc = d => !!d && typeof d === 'object' && mmDocKey(d) === 'legacy';
  // Slot fp vs content fp: rules bind the history/meta/audit trio fp
  // to the committed doc's stored fp whenever that fp is well-formed
  // (waived only when missing/malformed). So the trio carries slotFp
  // (stored fp if well-formed, else the canonical content fp) while
  // its content is canonical (canonFp). slotFp !== canonFp means the
  // stored fp was wrong: the backup is UNVERIFIED (panel/restore),
  // but migration still completes and the next commit writes a
  // correct fp.
  const mmFpWellFormed = fp => typeof fp === 'string' && /^[0-9a-f]{16}$/.test(fp);
  const mmSlotFpFor = (d, canonFp) =>
    (d && mmFpWellFormed(d.fp)) ? d.fp : canonFp;
  // Exact version transition (mirrors rules in all 6 places): old
  // missing/non-numeric/negative/>1e9 -> 1; numeric float in range
  // -> floor+1; valid int -> old+1; cap 1e9 (old=1e9 -> null, no
  // further save is possible; see the cap note in attemptPush).
  // verOf()+1 already yields this for every old except the cap.
  const mmNextVersion = v => {
    if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 1000000000) return 1;
    const n = Math.floor(v) + 1;
    return n <= 1000000000 ? n : null;
  };
  // First validator reason(s) for quarantine toasts: a hold must say WHY.
  const mmQuarantineReason = errors => {
    const list = (Array.isArray(errors) ? errors : []).filter(e => typeof e === 'string' && e);
    if (!list.length) return '';
    return ' Reason: ' + list.slice(0, 3).join('; ') +
      (list.length > 3 ? ' (+' + (list.length - 3) + ' more)' : '') + '.';
  };
  // Own-echo ignore requires BOTH the tab/device id and the author
  // uid to match: a spoofed device id alone must never freeze sync.
  const mmIsOwnEcho = (d, deviceId, uid) =>
    !!d && !!deviceId && !!uid && d.device === deviceId && d.by === uid;
  // Provably-mismatched current slot (rules-expressible): meta missing
  // or its version/by/updatedAt/fp disagree with the committed doc.
  // Only such a current slot may be cleared while current; a matched
  // current slot is undeletable until a newer version commits.
  const mmSlotProvablyMismatched = (meta, doc, slotFp) => {
    if (!doc) return true;
    if (!meta || typeof meta !== 'object') return true;
    const fields = mmSnapshotFieldsFor(doc);
    if (meta.version !== fields.version) return true;
    if (meta.by !== fields.by) return true;
    if (meta.updatedAt !== fields.updatedAt) return true;
    // Compare against the SLOT fp (stored doc fp when well-formed):
    // an honest wrong-fp trio carries meta.fp === doc.fp, so it is
    // matched (and rules will not delete it while current); a forged
    // meta.fp !== doc.fp is provably mismatched and clearable.
    const fp = slotFp || mmSlotFpFor(doc, null);
    if (fp && meta.fp !== fp) return true;
    return false;
  };
  const mmAuditId = (action, version, detail) => {
    if (action === 'qr-create') return 'qr-' + detail;
    if (action === 'invite-rotate') return 'invite-' + detail;
    if (action === 'member-remove') return 'member-remove-' + detail;
    return mmKeyForVersion(version);
  };
  const mmHoldBlocks = held => !!held;
  // Cycle-3: rules allow history/meta/audit CREATE for a save slot
  // only to the committed doc's author or the company admin (the
  // owner in multi) — legacy slot included. A member can therefore
  // no longer squat another author's slot with bound-but-fake
  // content; if the author never snapshotted, saving pauses until
  // the author or admin does (admin: History Clear + re-snapshot).
  const mmCanSnapshotSlot = (uid, dataBy, isAdminOrOwner) =>
    !!uid && (uid === dataBy || !!isAdminOrOwner);
  // Cycle-3 permission-retry: after a PERMISSION_DENIED transaction,
  // retry ONLY when the previous version's snapshot is confirmed in
  // place (or there was no doc at base to snapshot). A failed
  // ensureSnapshot means snapshot-held — never blind-retry the
  // transaction into the same rules denial.
  const mmPermissionRetryOutcome = (snapshotAttempted, snapshotOk) =>
    (!snapshotAttempted || snapshotOk) ? 'retry' : 'snapshot-held';
  // Cycle-3 panel probe of the current (or legacy) slot:
  // probe = {history, meta, audit, metaMatches, verified} existence
  // + content checks. Recovery (Clear + re-snapshot) is offered when
  // the slot was never snapshotted, meta is missing, any part is
  // missing, or content does not match the current books (squatted).
  const mmCurrentSlotRecovery = probe => {
    const p = probe || {};
    if (!p.history && !p.meta && !p.audit)
      return { needs: true, reason: 'never snapshotted (no history, meta or audit)' };
    const missing = [!p.history && 'history', !p.meta && 'meta', !p.audit && 'audit'].filter(Boolean);
    if (missing.length)
      return { needs: true, reason: 'incomplete/squatted slot — missing ' + missing.join(', ') +
        (p.meta ? '' : ' (meta missing, so the snapshot cannot be verified)') };
    if (!p.metaMatches || !p.verified)
      return { needs: true, reason: 'slot content does not match the current books (squatted/forged or stale)' };
    return { needs: false, reason: '' };
  };
  // Cycle-2 H1/H4: a v<digits> slot whose stored version does not
  // match its id is provably poisoned/forged (a legitimate slot always
  // has id === 'v'+version; rules now bind data.versionKey the same
  // way). Only such slots (plus the current slot, admin/owner only)
  // may be cleared in rules — never a legitimate backup/audit row.
  const mmSlotMismatched = (id, version) =>
    /^v[0-9]{1,10}$/.test(String(id || '')) &&
    typeof version === 'number' && isFinite(version) &&
    id !== mmKeyForVersion(version);
  // snapshotBy (who wrote the snapshot) vs by (who authored the
  // committed doc): they legitimately differ when the NEXT saver
  // snapshots the previous version, so this is a shown warning to
  // eyeball, not a verification failure.
  const mmSnapshotByNote = meta => {
    if (!meta || typeof meta !== 'object') return '';
    if (!meta.snapshotBy) return 'snapshotBy missing (pre-cycle-1 slot)';
    if (meta.by && meta.snapshotBy !== meta.by)
      return 'snapshotBy ' + meta.snapshotBy + ' != author ' + meta.by +
        ' (snapshot written by someone other than the author — check before restoring)';
    return '';
  };
  // Cycle-2 H2: which recovered dirty records may be cleared now.
  // liveTabs = Set/array of tab ids with a live presence heartbeat;
  // their flags/backups are kept untouched.
  const mmRecoveredToClear = (recovered, liveTabs) => {
    const live = liveTabs instanceof Set ? liveTabs : new Set(liveTabs || []);
    const clear = [], keep = [];
    (recovered || []).forEach(r => { (r.tab && live.has(r.tab) ? keep : clear).push(r); });
    return { clear, keep };
  };
  // Cycle-2 H5: member removal order is rotate FIRST, then remove,
  // then audit — the removed member never keeps a working invite
  // code, and a failed rotation aborts before anyone is removed.
  // ops = {rotate, remove, audit, auditRotate?} async fns.
  // Returns {ok, stage, rotateOk, removed, audited, error} so the UI
  // can report partial failure exactly as it happened.
  const mmRemoveMemberFlow = async ops => {
    try { await ops.rotate(); }
    catch (e) { return { ok: false, stage: 'rotate', rotateOk: false, removed: false, audited: false, error: e }; }
    let rotateAudited = true;
    if (ops.auditRotate) { try { rotateAudited = !!(await ops.auditRotate()); } catch (e) { rotateAudited = false; } }
    try { await ops.remove(); }
    catch (e) { return { ok: false, stage: 'remove', rotateOk: true, rotateAudited, removed: false, audited: false, error: e }; }
    let audited = true;
    try { audited = !!(await ops.audit()); } catch (e) { audited = false; }
    return { ok: true, stage: 'done', rotateOk: true, rotateAudited, removed: true, audited };
  };
  // Verify meta against snapshot content. fpOf = fingerprint function.
  const mmVerifyMeta = (id, meta, snap, fpOf) => {
    const bad = [];
    if (!meta || typeof meta !== 'object') return ['meta missing'];
    if (!snap || typeof snap !== 'object') return ['snapshot missing'];
    if (id !== 'legacy' && id !== mmKeyForVersion(meta.version) && id !== snap.versionKey)
      bad.push('id does not match version (legacy/unverified slot)');
    if (meta.version !== snap.version) bad.push('meta version ' + meta.version + ' != snapshot version ' + snap.version);
    if (meta.by !== snap.by) bad.push('meta author != snapshot author');
    if (meta.updatedAt != null && meta.updatedAt !== snap.updatedAt) bad.push('meta updatedAt != snapshot updatedAt');
    const acc = Array.isArray(snap.accounts) ? snap.accounts.length
      : (snap.accounts && typeof snap.accounts === 'object' ? Object.keys(snap.accounts).length : 0);
    const ent = snap.entriesEmpty ? 0 : (Array.isArray(snap.entries) ? snap.entries.length
      : (snap.entries && typeof snap.entries === 'object' ? Object.keys(snap.entries).length : 0));
    if (meta.accounts !== acc) bad.push('meta accounts ' + meta.accounts + ' != snapshot accounts ' + acc);
    if (meta.entries !== ent) bad.push('meta entries ' + meta.entries + ' != snapshot entries ' + ent);
    if (snap.entries && snap.entriesEmpty) bad.push('snapshot has both entries and entriesEmpty');
    if (snap.accounts && snap.accountsEmpty) bad.push('snapshot has both accounts and accountsEmpty');
    if (meta.fp && fpOf && meta.fp !== fpOf(snap)) bad.push('meta fingerprint != snapshot content fingerprint');
    if (!meta.fp) bad.push('meta has no content fingerprint (pre-cycle-1 snapshot)');
    return bad;
  };
  // Audit row must belong to the same snapshot as meta: version, by,
  // action and content fingerprint all agree (forged action/fp fails).
  const mmVerifyAudit = (meta, audit) => {
    const bad = [];
    if (!audit || typeof audit !== 'object') return ['audit missing'];
    if (!meta || typeof meta !== 'object') return ['meta missing'];
    if (audit.version !== meta.version) bad.push('audit version ' + audit.version + ' != meta version ' + meta.version);
    if (audit.by !== meta.by) bad.push('audit author != meta author');
    if (audit.action !== meta.action)
      bad.push('audit action ' + (audit.action || '?') + ' != meta action ' + (meta.action || '?'));
    if (!audit.fp) bad.push('audit has no content fingerprint (pre-cycle-4 record)');
    else if (meta.fp && audit.fp !== meta.fp) bad.push('audit fingerprint != meta fingerprint');
    if (audit.snapshotBy && meta.snapshotBy && audit.snapshotBy !== meta.snapshotBy)
      bad.push('audit snapshotBy != meta snapshotBy');
    return bad;
  };
  // Prune selection: rows = [{id, meta, verified}] newest first.
  // Keep newest 20 VERIFIED, the current version, the snapshot right
  // before any destructive save in the window, legacy, and every
  // unverified pair (never let a fake meta push real snapshots out).
  const mmPruneIds = (rows, currentVersion) => {
    const destructive = new Set(['clear-all', 'reset-sample', 'force-overwrite', 'restore']);
    const protect = new Set();
    rows.forEach(r => {
      if (r.id === 'legacy') protect.add(r.id);
      if (r.meta && r.meta.version === currentVersion) protect.add(r.id);
      if (r.meta && destructive.has(r.meta.action)) {
        rows.forEach(o => { if (o.meta && o.meta.version === r.meta.version - 1) protect.add(o.id); });
      }
    });
    let keptVerified = 0;
    const out = [];
    rows.forEach(r => {
      if (!r.verified || protect.has(r.id)) { if (r.verified) keptVerified++; return; }
      if (keptVerified < 20) { keptVerified++; return; }
      if (r.meta && typeof r.meta.version === 'number' && r.meta.version <= currentVersion - 20) out.push(r.id);
    });
    return out.slice(0, 20);
  };

  // Cycle-7 phantom-quarantine decision (pure; deps injected so
  // simulations extract it): a persisted hold may auto-clear ONLY
  // when it is provably a false alarm. Every node in the
  // accumulated backup chain must re-validate with the fixed
  // validator at dropped=0 AND its raw records must equal the
  // canonical records exactly (no extra fields the allowlist would
  // silently strip, no rewritten values), there must be no
  // incomplete-backup flag, the newest backup's books must match
  // the current cloud books, and the cloud doc itself must
  // re-validate clean. Sources that were never pure validator
  // drops (empty/invalid cloud books, damaged local cache) and any
  // malformed chain leave the hold untouched.
  const mmPhantomQuarantineDecision = (backupRaw, incomplete, snap, deps) => {
    const no = reason => ({ clear: false, reason });
    try {
      if (incomplete) return no('incomplete-backup flag present');
      if (!deps || typeof deps.validateBook !== 'function' ||
          typeof deps.canonicalDoc !== 'function' || typeof deps.fpHash !== 'function' ||
          !Array.isArray(deps.bizTypes)) return no('validator unavailable');
      const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
      const keysWithin = (obj, allowed) => Object.keys(obj).every(k => allowed.includes(k));
      const canonJson = v => JSON.stringify((function sort(x) {
        if (Array.isArray(x)) return x.map(sort);
        if (plain(x)) return Object.keys(x).sort()
          .reduce((o, k) => { if (x[k] !== undefined) o[k] = sort(x[k]); return o; }, {});
        return x;
      })(v));
      // One raw book: fixed-validator dropped=0, non-empty chart,
      // raw records identical to canonical. Defaults the validator
      // fills without counting (missing note/tagline/debit/credit/
      // description) are normalized; anything else rewritten fails.
      const checkBook = raw => {
        if (!plain(raw) || !keysWithin(raw,
          ['companyInfo', 'accounts', 'accountsEmpty', 'entries', 'entriesEmpty'])) return null;
        if ((raw.accountsEmpty !== undefined && typeof raw.accountsEmpty !== 'boolean') ||
            (raw.entriesEmpty !== undefined && typeof raw.entriesEmpty !== 'boolean')) return null;
        const r = deps.validateBook(raw);
        if (!r || !r.book || r.dropped !== 0) return null;
        const book = r.book;
        if (!Array.isArray(book.accounts) || !book.accounts.length) return null;
        const ci = raw.companyInfo;
        if (ci !== undefined && (!plain(ci) || !keysWithin(ci, ['name', 'tagline']))) return null;
        const rawCi = { name: (ci && ci.name !== undefined) ? ci.name : '',
          tagline: (ci && ci.tagline !== undefined) ? ci.tagline : '' };
        if (canonJson(rawCi) !== canonJson(book.companyInfo)) return null;
        const normAccounts = raw.accountsEmpty === true ? [] : raw.accounts;
        if (!Array.isArray(normAccounts) || normAccounts.length !== book.accounts.length) return null;
        for (let i = 0; i < normAccounts.length; i++) {
          const a = normAccounts[i];
          if (!plain(a) || !keysWithin(a,
            ['code', 'name', 'category', 'subCategory', 'normalBalance', 'statement', 'openingBalance']))
            return null;
          if (canonJson(a) !== canonJson(book.accounts[i])) return null;
        }
        const normEntries = raw.entriesEmpty === true ? [] : raw.entries;
        if (!Array.isArray(normEntries) || !Array.isArray(book.entries) ||
            normEntries.length !== book.entries.length) return null;
        for (let i = 0; i < normEntries.length; i++) {
          const en = normEntries[i];
          if (!plain(en) || !keysWithin(en, ['id', 'date', 'description', 'lines']) ||
              !Array.isArray(en.lines)) return null;
          const lines = en.lines.map(l => (plain(l) &&
            keysWithin(l, ['accountCode', 'debit', 'credit', 'note']))
            ? { accountCode: l.accountCode,
                debit: (l.debit === undefined || l.debit === null || l.debit === '') ? 0 : l.debit,
                credit: (l.credit === undefined || l.credit === null || l.credit === '') ? 0 : l.credit,
                note: l.note !== undefined ? l.note : '' }
            : null);
          if (lines.includes(null)) return null;
          const normEn = { id: en.id, date: en.date,
            description: en.description !== undefined ? en.description : '', lines };
          if (canonJson(normEn) !== canonJson(book.entries[i])) return null;
        }
        return book;
      };
      // Full cloud doc (adopt shape): replicate adopt's dropped
      // accounting incl. the empty guards (every book non-empty),
      // plus the canonicalDoc cross-check.
      const checkDoc = raw => {
        if (!plain(raw) || !keysWithin(raw,
          ['businessType', 'companyInfo', 'accounts', 'accountsEmpty', 'entries',
           'entriesEmpty', 'books', 'by', 'device', 'version', 'versionKey', 'fp', 'updatedAt']))
          return null;
        if (!deps.bizTypes.includes(raw.businessType)) return null;
        const current = checkBook({ companyInfo: raw.companyInfo, accounts: raw.accounts,
          accountsEmpty: raw.accountsEmpty, entries: raw.entries, entriesEmpty: raw.entriesEmpty });
        if (!current) return null;
        if (raw.books !== undefined && !plain(raw.books)) return null;
        const books = {};
        for (const k of Object.keys(raw.books || {})) {
          if (!deps.bizTypes.includes(k)) return null;
          const b = checkBook(raw.books[k]);
          if (!b) return null;
          if (k === raw.businessType && canonJson(b) !== canonJson(current)) return null;
          books[k] = b;
        }
        const canon = deps.canonicalDoc(raw);
        if (!canon || canon.dropped !== 0 || (canon.badTypes && canon.badTypes.length)) return null;
        return { current, books, fp: deps.fpHash(raw) };
      };
      if (!plain(snap)) return no('no current cloud doc to match');
      const snapChecked = checkDoc(snap);
      if (!snapChecked) return no('current cloud doc does not re-validate clean');
      if (typeof backupRaw !== 'string' || !backupRaw || backupRaw.length >= 2000000)
        return no('quarantine backup missing or oversized');
      let node;
      try { node = JSON.parse(backupRaw); }
      catch (e) { return no('quarantine backup is not valid JSON'); }
      // Per-source proof. Returns {phantom, matches} or null:
      // phantom = this node's records re-validate clean and raw
      // equals canonical; matches = its books are exactly the
      // current cloud books (required of the newest node only).
      const checkNode = (source, raw) => {
        if (source === 'cloud books') {
          const c = checkDoc(raw);
          return c ? { phantom: true, matches: c.fp === snapChecked.fp } : null;
        }
        if (source === 'local cache') {
          if (!plain(raw) || !keysWithin(raw, ['company', 'accounts', 'entries', 'books']))
            return null;
          const parse = v => {
            if (typeof v !== 'string') return undefined;
            try { return JSON.parse(v); } catch (e) { return undefined; }
          };
          const company = parse(raw.company), accounts = parse(raw.accounts),
            entries = parse(raw.entries), booksRaw = parse(raw.books);
          if (!plain(company) || !Array.isArray(accounts) ||
              !Array.isArray(entries) || !plain(booksRaw)) return null;
          const current = checkBook({ companyInfo: company, accounts, entries });
          if (!current) return null;
          for (const k of Object.keys(booksRaw)) {
            if (!deps.bizTypes.includes(k)) return null;
            const b = checkBook(booksRaw[k]);
            if (!b) return null;
            if (k === snap.businessType && canonJson(b) !== canonJson(current)) return null;
          }
          const c = checkDoc({ businessType: snap.businessType, companyInfo: company,
            accounts, entries, books: booksRaw });
          return c ? { phantom: true, matches: c.fp === snapChecked.fp } : null;
        }
        if (source === 'type-switch books') {
          const b = checkBook(raw);
          if (!b) return null;
          const candidates = [snapChecked.current, ...Object.values(snapChecked.books)];
          return { phantom: true,
            matches: candidates.some(c => canonJson(c) === canonJson(b)) };
        }
        const damaged = /^damaged ((?:trading|service|manufacturing)(?:\/(?:trading|service|manufacturing))*) books$/
          .exec(source);
        if (damaged) {
          if (!plain(raw)) return null;
          const named = damaged[1].split('/');
          if (!named.every(k => Object.prototype.hasOwnProperty.call(raw, k))) return null;
          let matches = true;
          for (const k of Object.keys(raw)) {
            if (!deps.bizTypes.includes(k)) return null;
            const b = checkBook(raw[k]);
            if (!b) return null; // still damaged/empty: real hold
            const cloudBook = k === snap.businessType ? snapChecked.current : snapChecked.books[k];
            if (!cloudBook || canonJson(cloudBook) !== canonJson(b)) matches = false;
          }
          return { phantom: true, matches };
        }
        return null; // empty/invalid cloud books, damaged local cache, unknown
      };
      let depth = 0, nodes = 0, newest = true;
      while (node) {
        if (++depth > 50) return no('quarantine backup chain too deep');
        if (!plain(node) || !keysWithin(node, ['at', 'source', 'dropped', 'raw', 'previous']))
          return no('quarantine backup node malformed');
        if (typeof node.at !== 'number' || !isFinite(node.at) ||
            typeof node.source !== 'string' || !node.source ||
            typeof node.dropped !== 'number' || !isFinite(node.dropped) || node.dropped <= 0 ||
            !plain(node.raw)) return no('quarantine backup node malformed');
        const checked = checkNode(node.source, node.raw);
        if (!checked || !checked.phantom)
          return no('quarantined records still invalid (' + node.source + ')');
        if (newest && !checked.matches)
          return no('newest quarantine backup does not match current cloud books');
        newest = false;
        nodes++;
        node = node.previous === undefined ? null : node.previous;
        if (node !== null && !plain(node)) return no('quarantine backup chain malformed');
      }
      if (!nodes) return no('quarantine backup empty');
      return { clear: true, nodes,
        reason: 'provably phantom quarantine (' + nodes +
          ' backup node(s) re-validate clean, newest matches cloud books)' };
    } catch (e) {
      return no('phantom check failed: ' + ((e && e.message) || e));
    }
  };
  // MM-PURE-END
  function setAuditAction(action) {
    auditAction = action || 'save';
    try { auditActionFp = fpHash(cleanDoc()); } catch (e) { auditActionFp = null; }
    window.mmAuditAction = null;
  }
  function auditWrite(action, version, detail) {
    if (isDash || !enteredUid || !auth || !auth.currentUser) return Promise.resolve(false);
    const v = Math.max(0, Math.floor(Number(version) || 0)); // baseVersion can be -1 (both-changed): never write version -1
    const id = mmAuditId(action, v, detail);
    if (!/^[A-Za-z0-9_-]{1,160}$/.test(id)) return Promise.resolve(false);
    const rec = { action, by: auth.currentUser.uid, at: SV(), version: v };
    // Content fingerprint of the current books (rules require it on
    // every audit record; save-slot audit fp is bound to meta/data fp).
    try { rec.fp = fpHash(cleanDoc()); } catch (e) { return Promise.resolve(false); }
    if (detail) rec.detail = String(detail).slice(0, 200);
    // Deterministic id: a repeat of the same action/token/uid collides
    // create-only instead of spamming the audit log.
    return db.ref(histBase() + '/audit/' + id).set(rec).then(() => true).catch(() => false);
  }
  // Write history+meta+audit for a committed doc. Returns true only
  // when the snapshot slot is verified in place. Cycle-4: the doc is
  // first aligned to the SERVER-READ committed doc when it is still
  // current — the transaction result's updatedAt is a client estimate
  // of server time and can differ by milliseconds from the stored
  // value rules bind meta/history to, which denied the post-commit
  // snapshot (live bug 2). Existing slot parts are verified (meta fp,
  // history content fp where readable, audit action/fp) before they
  // may satisfy snapshot-before-replace; mismatched = fail-closed.
  let lastSnapshotError = '';
  async function ensureSnapshot(committed, action) {
    if (isDash || !enteredUid || !auth || !auth.currentUser || !committed) return false;
    const base = histBase();
    const key = mmDocKey(committed);
    const canonFp = fpHash(committed); // canonical CONTENT fingerprint
    const fail = msg => { lastSnapshotError = msg; console.error('Money Mind snapshot failed:', msg); return false; };
    // Align to the exact server doc while it is still current.
    let aligned = committed;
    try {
      const serverDoc = (await mmWithTimeout(db.ref(base + '/data').once('value'), 4000)).val();
      if (serverDoc && mmDocKey(serverDoc) === key && verOf(serverDoc) === verOf(committed)) {
        if (fpHash(serverDoc) !== canonFp)
          return fail('slot ' + key + ': server doc content fingerprint does not match the doc being snapshotted');
        aligned = serverDoc; // exact updatedAt/by/device/businessType/fp
      }
    } catch (e) { /* offline/unreadable: proceed with the local copy */ }
    // Trio fp: the stored doc fp when well-formed (rules bind to it),
    // else canonFp. slotFp !== canonFp = wrong stored fp: content is
    // still canonical, the backup is UNVERIFIED, migration completes.
    const slotFp = mmSlotFpFor(aligned, canonFp);
    const probe = async kind => {
      try { return { val: (await mmWithTimeout(db.ref(base + '/' + kind + '/' + key).once('value'), 6000)).val(), readable: true }; }
      catch (e) { return { val: null, readable: false }; }
    };
    const [metaP, histP, auditP] = await Promise.all([
      probe('historyMeta'), probe('history'), probe('audit')]);
    const existingMeta = metaP.val, existingHist = histP.val, existingAudit = auditP.val;
    // A slot already written with a destructive action label keeps it:
    // filling a missing audit/meta must reuse that label, not 'save'.
    // Canonical snapshot: validator-clean content + counts (over-cap
    // names truncated, invalid subCategory accounts quarantined out,
    // empty other-type books omitted, accountsEmpty/entriesEmpty
    // exclusive) preserving version/businessType and valid
    // by/device/updatedAt; missing/invalid meta fields become the
    // rules-bound placeholders. A legacy/nonconforming doc therefore
    // ALWAYS snapshots (author/admin/owner) instead of bricking
    // migration on a verbatim copy rules would reject. Raw dropped
    // records stay protected by the quarantine hold on adopt: no
    // overwrite happens until export/acknowledge.
    const fields = mmSnapshotFieldsFor(aligned);
    const canon = canonicalDoc(aligned).doc;
    let act = action || 'save';
    if (existingMeta && existingMeta.version === fields.version &&
        existingMeta.by === fields.by && existingMeta.fp === slotFp && existingMeta.action)
      act = existingMeta.action;
    else if (existingAudit && existingAudit.version === fields.version &&
        existingAudit.by === fields.by && existingAudit.fp === slotFp && existingAudit.action)
      act = existingAudit.action;
    const meta = {
      version: fields.version, by: fields.by, at: SV(), action: act,
      updatedAt: fields.updatedAt, snapshotBy: auth.currentUser.uid,
      fp: slotFp,
      accounts: arr(canon.accounts).length,
      entries: arr(canon.entries).length };
    const hist = { ...canon, version: fields.version, by: fields.by,
      device: fields.device, updatedAt: fields.updatedAt,
      businessType: fields.businessType, savedAt: SV(), fp: slotFp };
    if (key === 'legacy') delete hist.versionKey; else hist.versionKey = key;
    const audit = { action: act, by: fields.by, at: SV(), fp: slotFp,
      version: fields.version, snapshotBy: auth.currentUser.uid };
    const verifyExisting = (m, h, hReadable, a, aReadable) => {
      const problems = [], missing = [];
      if (m) {
        if (!(m.version === meta.version && m.by === meta.by &&
            m.updatedAt === meta.updatedAt && m.fp === meta.fp &&
            m.accounts === meta.accounts && m.entries === meta.entries))
          problems.push('existing meta v' + m.version + ' by ' + (m.by || '?') +
            ' does not match this doc (fp/version/author/updatedAt/counts)');
      } else missing.push('historyMeta');
      if (!hReadable) {
        // Fail closed: history content is member-readable in company
        // (owner in multi), so unreadable means permission/network —
        // never overwrite a version whose backup content was not
        // verified. Recovery: retry, or admin History clear/export.
        problems.push('history content unreadable (cannot verify backup before overwrite)');
      } else if (!h) missing.push('history');
      else {
        let bad = mmVerifyMeta(key, m || meta, h, fpHash);
        // Accept EXACTLY the known wrong-fp mismatch: meta/hist fp is
        // the stored doc fp (slotFp) while the snapshot content is
        // canonical for this doc (fpHash(h) === canonFp). Any other
        // content (fpHash(h) !== canonFp) keeps the problem and
        // fails closed — a forged slot cannot ride this waiver.
        if (slotFp !== canonFp && (m || meta).fp === slotFp &&
            (!h.fp || h.fp === slotFp) && fpHash(h) === canonFp)
          bad = bad.filter(x => x !== 'meta fingerprint != snapshot content fingerprint');
        if (h.fp && h.fp !== slotFp) bad.push('history fingerprint field != doc fingerprint');
        if (h.by !== fields.by || h.device !== fields.device ||
            h.updatedAt !== fields.updatedAt || h.businessType !== fields.businessType ||
            h.version !== fields.version)
          bad.push('history author/device/updatedAt/businessType/version != doc');
        if (bad.length) problems.push('existing history content does not verify: ' + bad.join('; '));
      }
      if (aReadable) {
        if (!a) missing.push('audit');
        else {
          // Pre-cycle-4 audit rows have no fp: accept if every other
          // binding matches (panel still marks them unverified).
          const bad = mmVerifyAudit(m || meta, a)
            .filter(x => x.indexOf('no content fingerprint') === -1);
          if (bad.length) problems.push('existing audit does not verify: ' + bad.join('; '));
        }
      }
      return { problems, missing };
    };
    let check = verifyExisting(existingMeta, existingHist, histP.readable, existingAudit, auditP.readable);
    if (check.problems.length) {
      // Explicit admin override (panel: export current books first)
      // for a content-forged but meta-matched current slot that rules
      // will not let anyone delete while it is current.
      try {
        const ov = JSON.parse(localStorage.getItem(snapshotOverrideKeyFor(enteredUid)) || 'null');
        if (ov && ov.key === key && ov.fp === canonFp) {
          localStorage.removeItem(snapshotOverrideKeyFor(enteredUid));
          lastSnapshotError = '';
          return true;
        }
      } catch (e) {}
      return fail('slot ' + key + ' is squatted/forged/unreadable — ' + check.problems.join('; ') +
        '. Admin/owner: History button (Profile page) to clear + re-snapshot, or export + allow next save. Members: ask the admin.');
    }
    const want = { history: hist, historyMeta: meta, audit };
    // Write only missing parts. History is readable by every member
    // (owner in multi) and was verified above; audit is admin/author
    // readable, so a non-author member cannot verify it here — the
    // snapshot-before-replace rule enforces audit existence/match
    // server-side on the overwrite itself (fail-closed there).
    const toWrite = Object.keys(want).filter(kind => check.missing.includes(kind));
    if (!toWrite.length) { lastSnapshotError = ''; return true; }
    const updates = {};
    toWrite.forEach(kind => { updates[base + '/' + kind + '/' + key] = want[kind]; });
    const writeErrors = [];
    try { await db.ref().update(updates); }
    catch (e) {
      writeErrors.push('multi-path: ' + ((e && e.code) || '') + ' ' + ((e && e.message) || e));
      await Promise.all(toWrite.map(kind =>
        db.ref(base + '/' + kind + '/' + key).set(want[kind])
          .then(() => true)
          .catch(err => { writeErrors.push(kind + ': ' + ((err && err.code) || '') + ' ' + ((err && err.message) || err)); return false; })));
    }
    const [meta2, hist2, audit2] = await Promise.all([
      probe('historyMeta'), probe('history'), probe('audit')]);
    check = verifyExisting(meta2.val, hist2.val, hist2.readable, audit2.val, audit2.readable);
    const stillMissing = check.missing.filter(kind =>
      kind === 'historyMeta' || kind === 'history' ||
      (kind === 'audit' && audit2.readable));
    if (!check.problems.length && !stillMissing.length) { lastSnapshotError = ''; return true; }
    return fail('slot ' + key + ' incomplete (' +
      [...check.problems, ...stillMissing.map(k => k + ' missing')].join('; ') + ')' +
      (writeErrors.length ? ' — write errors: ' + writeErrors.join('; ') : ''));
  }
  // Cycle-2 H1/H4 admin/owner recovery: clear a poisoned slot
  // (history + meta + audit, in that order — the audit delete rule
  // opens once the meta is gone or inconsistent) and optionally
  // re-snapshot the current committed doc into the freed slot.
  // Rules only allow this for the current slot or a provably
  // mismatched slot, admin (company) / owner (multi) only, so this
  // cannot delete a legitimate backup or forge a new one: the
  // re-snapshot is bound by rules to the current data node.
  // Returns {cleared:[paths], failed:[{path,error}], resnapshotted}.
  async function clearSnapshotSlot(id, resnapshotDoc, action) {
    const base = histBase();
    const cleared = [], failed = [];
    for (const kind of ['history', 'historyMeta', 'audit']) {
      let exists = true;
      try { exists = (await db.ref(base + '/' + kind + '/' + id).once('value')).exists(); }
      catch (e) { exists = true; } // unreadable: still attempt the delete
      if (!exists) { cleared.push(kind + ' (already absent)'); continue; }
      try { await db.ref(base + '/' + kind + '/' + id).remove(); cleared.push(kind); }
      catch (e) { failed.push({ path: kind + '/' + id, error: (e && e.message) || String(e) }); }
    }
    let resnapshotted = false;
    if (resnapshotDoc && !failed.some(f => f.path.startsWith('history'))) {
      resnapshotted = await ensureSnapshot(resnapshotDoc, action || 'save');
    }
    return { cleared, failed, resnapshotted };
  }
  async function pruneHistory(currentVersion) {
    try {
      const base = histBase();
      // Bounded read: newest 60 meta rows, never the whole node.
      const meta = (await db.ref(base + '/historyMeta').orderByChild('version').limitToLast(60).once('value')).val() || {};
      const rows = Object.entries(meta)
        .map(([id, m]) => ({ id, meta: m, verified: false }))
        .sort((a, b) => ((b.meta && b.meta.version) || 0) - ((a.meta && a.meta.version) || 0));
      // Verify pairs newest-first until 20 verified are known kept;
      // only verified pairs beyond that (and unprotected) may go.
      let verifiedKept = 0;
      for (const r of rows) {
        if (verifiedKept >= 20 && r.meta && r.meta.version > currentVersion - 20) continue;
        try {
          const snap = (await db.ref(base + '/history/' + r.id).once('value')).val();
          const auditRow = (await db.ref(base + '/audit/' + r.id).once('value')).val();
          // Verified = meta vs content AND audit action/fp vs meta.
          // Unverified pairs are never pruned; the panel can clear
          // them explicitly (they are not prune-immortal anymore).
          r.verified = mmVerifyMeta(r.id, r.meta, snap, fpHash).length === 0 &&
            mmVerifyAudit(r.meta, auditRow).length === 0;
        } catch (e) { r.verified = false; }
        if (r.verified) verifiedKept++;
      }
      const ids = mmPruneIds(rows, currentVersion);
      if (!ids.length) return;
      const updates = {};
      ids.forEach(id => { updates[base + '/history/' + id] = null; updates[base + '/historyMeta/' + id] = null; });
      await db.ref().update(updates);
      // Audit prune second, separately: rules only allow deleting an
      // audit row once its history+meta are gone (append-only else).
      const auditUpdates = {};
      ids.forEach(id => { auditUpdates[base + '/audit/' + id] = null; });
      await db.ref().update(auditUpdates).catch(() => {});
    } catch (e) { /* prune is best-effort; snapshots remain */ }
  }
  async function restoreSnapshot(id, version, meta) {
    if (!canRestore()) { toast('Only the admin can restore a backup snapshot.', 'error'); return; }
    try {
      const snap = (await db.ref(histBase() + '/history/' + id).once('value')).val();
      if (!snap) { toast('That snapshot no longer exists.', 'error'); return; }
      const problems = mmVerifyMeta(id, meta, snap, fpHash);
      try {
        const auditRow = (await db.ref(histBase() + '/audit/' + id).once('value')).val();
        mmVerifyAudit(meta, auditRow).forEach(x => problems.push(x));
      } catch (e) { problems.push('audit record could not be read'); }
      const byNote = mmSnapshotByNote(meta);
      // Wrong-fp backup: meta fp is the stored doc fp, content is
      // canonical — marked UNVERIFIED so nobody restores it blind.
      const fpNote = (meta && meta.fp && snap && meta.fp !== fpHash(snap))
        ? '\n\nUNVERIFIED backup: its fingerprint (' + meta.fp +
          ') does not match its content fingerprint (' + fpHash(snap) +
          '). This happens when the saved doc carried a wrong fingerprint; the content may still be the real books, but check it after restoring.'
        : '';
      const warn = fpNote + (problems.length
        ? '\n\nWARNING — this snapshot does not verify against its metadata:\n- ' + problems.join('\n- ') +
          '\nIt may be forged, damaged, or from before snapshot verification existed. Restoring it could load wrong books.'
        : '') + (byNote ? '\n\nNote: ' + byNote + '.' : '') +
        ((window.mmDirty || pushPending || snapshotPending)
          ? '\n\nWARNING — you have UNSAVED local edits right now. Restoring replaces them locally; save first if you want to keep them.'
          : '');
      if (!confirm('Restore the backup snapshot of version ' + version + '?' + warn +
        '\n\nIt becomes the current books and saves as a NEW version (the current books stay in history, so this is reversible).' +
        (problems.length ? '\n\nOK = Restore anyway despite the warning. Cancel = Do not restore.' : ''))) return;
      if (!adopt(snap)) { toast('That snapshot was empty or invalid and was NOT restored.', 'error'); return; }
      persistLocalCache();
      if (typeof applyCompanyInfoToUI === 'function') applyCompanyInfoToUI();
      if (typeof updateBusinessTemplateButtons === 'function') updateBusinessTemplateButtons();
      if (typeof refreshAllViews === 'function') refreshAllViews();
      if (typeof window.mmRebuildJournal === 'function') window.mmRebuildJournal();
      window.mmDirty = true;
      setAuditAction('restore');
      persistDirty();
      if (quarantineHeld()) {
        toast('Snapshot v' + version + ' restored locally, but it contained quarantined records: cloud saving is held \u2014 export the quarantine backup first via the Quarantine button (Profile page); do NOT acknowledge without exporting.', 'error');
        return;
      }
      toast('Snapshot v' + version + ' restored locally — saving it as a new version…', 'info');
      flushPush();
    } catch (e) { toast('Restore failed: ' + ((e && e.message) || e), 'error'); }
  }

  // Logout wipe: BOTH editions' scoped keys for this uid, plus every legacy
  // form ('<base>@uid', 'mm_*@uid', global stamp) — on a shared computer
  // neither edition's books may survive logout. Unsuffixed pre-login keys
  // are left alone (they may be an un-imported browser cache, not this
  // account's data; pre-existing behavior).
  const wipe = () => { try {
    const uid = enteredUid || (auth && auth.currentUser && auth.currentUser.uid) || '';
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
    localStorage.removeItem('mm_last_save'); // legacy global stamp
    if (!uid) return;
    Object.values(BASE_STORAGE_KEYS).forEach(base => {
      localStorage.removeItem(base + '@multi@' + uid);
      localStorage.removeItem(base + '@company@' + uid);
      localStorage.removeItem(base + '@' + uid); // legacy ambiguous-edition cache
    });
    ['multi', 'company'].forEach(ed => {
      localStorage.removeItem('mm_last_save@' + ed + '@' + uid);
      localStorage.removeItem('mm_base_version@' + ed + '@' + uid);
      localStorage.removeItem('mm_quarantine@' + ed + '@' + uid);
      localStorage.removeItem('mm_quarantine_hold@' + ed + '@' + uid);
      localStorage.removeItem('mm_quarantine_incomplete@' + ed + '@' + uid);
      localStorage.removeItem('mm_qr_token@' + ed + '@' + uid);
      localStorage.removeItem('mm_snapshot_override@' + ed + '@' + uid);
      localStorage.removeItem('mm_role@' + ed + '@' + uid);
    });
    // Per-tab dirty/backup/presence keys (any tab, both editions).
    Object.keys(localStorage).forEach(k => {
      if (k.includes('@' + uid) && (k.startsWith('mm_dirty') || k.startsWith('mm_tab@'))) localStorage.removeItem(k);
    });
    localStorage.removeItem('mm_last_save@' + uid);
    localStorage.removeItem('mm_base_version@' + uid);
    localStorage.removeItem('mm_dirty@' + uid);
  } catch (e) {} };

  // History panel (admin in company, owner in multi): snapshot list with
  // restore + recent audit records. All text via textContent.
  // Cycle-2: each row shows author vs snapshotBy (mismatch = warning
  // note), provably mismatched/poisoned slots and the current slot get
  // a Clear (+ re-snapshot for current) recovery button, and a
  // squatted NEXT-version slot (which would brick the next save) is
  // surfaced even if it has no meta row.
  let historyOpen = false;
  async function toggleHistoryPanel() {
    let panel = $('mm-history');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'mm-history'; panel.className = 'no-print';
      panel.style.cssText = 'position:fixed;right:18px;bottom:76px;z-index:57;display:none;width:min(92vw,420px);max-height:70vh;overflow:auto;background:rgba(6,35,27,.97);color:#EDE7D8;border-radius:14px;padding:14px 16px;font-size:13px;line-height:1.5;box-shadow:0 12px 32px rgba(0,0,0,.35)';
      document.body.appendChild(panel);
    }
    historyOpen = !historyOpen;
    panel.style.display = historyOpen ? 'block' : 'none';
    if (!historyOpen) return;
    await loadHistoryPanel(panel);
  }
  async function loadHistoryPanel(panel) {
    panel.textContent = 'Loading history…';
    try {
      const base = histBase();
      const [metaSnap, auditSnap, dataSnap] = await Promise.all([
        db.ref(base + '/historyMeta').orderByChild('version').limitToLast(50).once('value'),
        db.ref(base + '/audit').orderByChild('at').limitToLast(20).once('value').catch(() => null),
        db.ref(base + '/data').once('value').catch(() => null)
      ]);
      const meta = metaSnap.val() || {};
      const currentDoc = dataSnap ? dataSnap.val() : null;
      const currentKey = currentDoc ? mmDocKey(currentDoc) : '';
      const rows = Object.entries(meta).sort((a, b) => (b[1].version || 0) - (a[1].version || 0));
      panel.textContent = '';
      const title = document.createElement('strong');
      title.textContent = 'Backup snapshots (newest ' + rows.length + ', verified against content + audit)';
      panel.appendChild(title);
      const mkBtn = (label, fn) => {
        const b = document.createElement('button');
        b.textContent = label;
        b.style.cssText = 'background:#fff;color:#064e3b;border:0;border-radius:999px;padding:4px 12px;font-weight:700;cursor:pointer;white-space:nowrap';
        b.onclick = fn;
        return b;
      };
      const slotInfo = (id, m, h, a) => {
        const bits = ['slot ' + id];
        const v = (m && m.version != null) ? m.version : (h && h.version != null ? h.version : (a && a.version));
        if (v != null) bits.push('stored version ' + v);
        const author = (m && m.by) || (h && h.by) || (a && a.by);
        if (author) bits.push('author ' + author);
        if (m && m.snapshotBy) bits.push('snapshotBy ' + m.snapshotBy);
        if (m && m.action) bits.push('action ' + m.action);
        const parts = [h && 'history', m && 'meta', a && 'audit'].filter(Boolean);
        bits.push(parts.length ? 'present: ' + parts.join(', ') : 'no parts present');
        return bits.join(' · ');
      };
      const runClear = async (id, resnapshotDoc, action, info) => {
        const what = resnapshotDoc
          ? 'Clear the snapshot slot ' + id + ' (history + meta + audit) and re-snapshot the current books (v' +
            verOf(resnapshotDoc) + ') into it?\n\nExisting slot: ' + (info || id) +
            '\n\nUse this when the slot was squatted/forged or saving is paused on it. The current books themselves are not changed.'
          : 'Clear the snapshot slot ' + id + ' (history + meta + audit)?\n\nExisting slot: ' + (info || id) +
            '\n\nThis permanently deletes that backup/audit trio. A matched CURRENT slot cannot be cleared while it is current (rules); non-current, next-version and unverified slots can.';
        if (!confirm(what)) return;
        const r = await clearSnapshotSlot(id, resnapshotDoc, action);
        if (r.failed.length)
          toast('Slot ' + id + ': cleared ' + (r.cleared.join(', ') || 'nothing') +
            '; FAILED: ' + r.failed.map(f => f.path + ' (' + f.error + ')').join('; ') +
            (resnapshotDoc ? (r.resnapshotted ? '; re-snapshot landed.' : '; re-snapshot did NOT land — saving stays paused until it does.') : ''),
            'error');
        else
          toast('Slot ' + id + ' cleared' + (resnapshotDoc
            ? (r.resnapshotted ? ' and re-snapshotted from the current books.' : ' but re-snapshot FAILED — saving stays paused; reopen History and retry.')
            : '. Saving should no longer be blocked by it.'), r.resnapshotted || !resnapshotDoc ? 'info' : 'error');
        if (historyOpen) loadHistoryPanel(panel);
      };
      const probeVal = async (kind, id) => {
        try { return (await db.ref(base + '/' + kind + '/' + id).once('value')).val(); }
        catch (e) { return null; }
      };
      // Verify every shown row against history content + audit.
      const rowChecks = {};
      await Promise.all(rows.map(async ([id, m]) => {
        const [h, a] = await Promise.all([probeVal('history', id), probeVal('audit', id)]);
        const problems = [...mmVerifyMeta(id, m, h, fpHash), ...mmVerifyAudit(m, a)];
        rowChecks[id] = { hist: h, audit: a, problems, verified: problems.length === 0 };
      }));
      let currentRecoveryShown = false;
      if (currentDoc) {
        const [curHist, curMeta, curAudit] = await Promise.all([
          probeVal('history', currentKey), probeVal('historyMeta', currentKey), probeVal('audit', currentKey)]);
        const canonFp = fpHash(currentDoc);
        const slotFp = mmSlotFpFor(currentDoc, canonFp);
        const fields = mmSnapshotFieldsFor(currentDoc);
        const canonCounts = canonicalDoc(currentDoc).doc;
        const metaMatches = !!(curMeta && curMeta.version === fields.version &&
          curMeta.by === fields.by && curMeta.updatedAt === fields.updatedAt &&
          curMeta.fp === slotFp &&
          curMeta.accounts === arr(canonCounts.accounts).length &&
          curMeta.entries === arr(canonCounts.entries).length);
        const metaProblems = (curMeta && curHist)
          ? mmVerifyMeta(currentKey, curMeta, curHist, fpHash) : ['meta/snapshot missing'];
        const auditProblems = (curMeta && curAudit)
          ? mmVerifyAudit(curMeta, curAudit) : ['meta/audit missing'];
        const verifiedRaw = !!(curMeta && curHist && curAudit &&
          metaProblems.length === 0 && auditProblems.length === 0);
        // Known wrong-fp backup: trio fp = stored doc fp, content =
        // canonical current books, ONLY problem is meta-fp vs
        // content-fp. It is UNVERIFIED (shown below, and in its row),
        // but it is NOT a squat: no Clear/recovery loop — rules will
        // not delete a meta-matched current slot, and the next save
        // migrates past it with a correct fp.
        const knownWrongFp = !!(slotFp !== canonFp && metaMatches &&
          curHist && curAudit && (!curHist.fp || curHist.fp === slotFp) &&
          fpHash(curHist) === canonFp &&
          metaProblems.length === 1 &&
          metaProblems[0] === 'meta fingerprint != snapshot content fingerprint' &&
          auditProblems.length === 0);
        const verified = verifiedRaw || knownWrongFp;
        const rec = mmCurrentSlotRecovery({ history: !!curHist, meta: !!curMeta,
          audit: !!curAudit, metaMatches, verified });
        // Rules-expressible mismatch = clearable while current. A
        // content-only forgery under matched meta is not deletable
        // while current (that is what blocks multi-path backup
        // deletion); it becomes clearable after the next save, or
        // the admin exports the current books and explicitly allows
        // the next save despite it.
        const provably = mmSlotProvablyMismatched(curMeta, currentDoc, slotFp) ||
          !curHist || !curMeta || !curAudit ||
          (curHist && (curHist.version !== fields.version || curHist.by !== fields.by ||
            curHist.updatedAt !== fields.updatedAt ||
            curHist.businessType !== fields.businessType ||
            curHist.device !== fields.device)) ||
          (curAudit && curMeta && mmVerifyAudit(curMeta, curAudit)
            .some(x => x.indexOf('no content fingerprint') === -1));
        if (rec.needs) {
          currentRecoveryShown = true;
          const warnRow = document.createElement('div');
          warnRow.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:8px;color:#fca5a5';
          const wt = document.createElement('span');
          wt.style.cssText = 'flex:1;word-break:break-all';
          wt.textContent = 'WARNING: current slot ' + currentKey + ' (v' + verOf(currentDoc) +
            ', author ' + (currentDoc.by || '?') + ') is ' + rec.reason +
            ' — saving stays paused before the next overwrite until the author or admin snapshots it. Existing: ' +
            slotInfo(currentKey, curMeta, curHist, curAudit) + '.';
          warnRow.appendChild(wt);
          if (provably) {
            warnRow.appendChild(mkBtn('Clear + re-snapshot',
              () => runClear(currentKey, currentDoc, (curMeta && curMeta.action) || 'save',
                slotInfo(currentKey, curMeta, curHist, curAudit))));
          } else {
            warnRow.appendChild(mkBtn('Export + allow next save', () => {
              if (!confirm('This current snapshot does not verify against its metadata, but its meta matches the current books, so rules will not delete it while it is current (that protects backups from multi-path deletion).\n\nOK = Download the current books as JSON, then allow ONE next save despite the forged slot. After that save the slot is no longer current and can be cleared here.\nCancel = Keep saving paused.')) return;
              try {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([JSON.stringify(currentDoc, null, 2)], { type: 'application/json' }));
                a.download = 'money-mind-current-books-v' + verOf(currentDoc) + '.json';
                document.body.appendChild(a); a.click(); a.remove();
                setTimeout(() => URL.revokeObjectURL(a.href), 5000);
                localStorage.setItem(snapshotOverrideKeyFor(enteredUid),
                  JSON.stringify({ key: currentKey, fp: canonFp }));
                toast('Current books exported. The next save is allowed despite the unverified slot; clear it here after saving.', 'info');
                if (typeof window.pushToCloud === 'function') window.pushToCloud();
              } catch (e) { toast('Export failed: ' + ((e && e.message) || e), 'error'); }
            }));
          }
          panel.appendChild(warnRow);
        }
        if (knownWrongFp) {
          const d = document.createElement('div');
          d.style.cssText = 'margin-top:8px;color:#fcd34d';
          d.textContent = 'UNVERIFIED backup: current slot ' + currentKey +
            ' carries fingerprint ' + slotFp + ' (the stored doc fingerprint) over content fingerprint ' +
            canonFp + ' — the saved doc had a wrong fingerprint. The snapshot content matches the current books; no clear is needed or possible while it is current, and the next save migrates past it with a correct fingerprint.';
          panel.appendChild(d);
        }
        if (verOf(currentDoc) >= 1000000000) {
          const d = document.createElement('div');
          d.style.cssText = 'margin-top:8px;color:#fca5a5';
          d.textContent = 'Version cap reached (v1000000000): rules allow no further save. Export the books; recovery is a Firebase-console reset of the data node by the project owner, then a fresh save (clear any old v1 slot here if it blocks).';
          panel.appendChild(d);
        }
        if (currentKey !== 'legacy' && !meta.legacy) {
          const [legHist, legMeta, legAudit] = await Promise.all([
            probeVal('history', 'legacy'), probeVal('historyMeta', 'legacy'), probeVal('audit', 'legacy')]);
          if (legHist || legMeta || legAudit) {
            const d = document.createElement('div');
            d.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:8px;color:#fcd34d';
            const wt = document.createElement('span');
            wt.style.cssText = 'flex:1;word-break:break-all';
            wt.textContent = 'Legacy slot (pre-versionKey remnant, not current): ' +
              slotInfo('legacy', legMeta, legHist, legAudit) + '. It does not block saving; clear it if it is not a backup you need.';
            d.appendChild(wt);
            d.appendChild(mkBtn('Clear legacy slot',
              () => runClear('legacy', null, null, slotInfo('legacy', legMeta, legHist, legAudit))));
            panel.appendChild(d);
          }
        }
      }
      // Squatted next-version slot (matched-looking or not): no
      // legitimate snapshot can exist for an uncommitted version.
      if (currentDoc && verOf(currentDoc) < 1000000000) {
        const nextKey = mmKeyForVersion(verOf(currentDoc) + 1);
        const [hNext, mNext, aNext] = await Promise.all([
          probeVal('history', nextKey), probeVal('historyMeta', nextKey), probeVal('audit', nextKey)]);
        if (hNext || mNext || aNext) {
          const warnRow = document.createElement('div');
          warnRow.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:8px;color:#fca5a5';
          const wt = document.createElement('span');
          wt.style.cssText = 'flex:1;word-break:break-all';
          wt.textContent = 'WARNING: slot ' + nextKey + ' (next version, not yet saved) is already occupied — ' +
            slotInfo(nextKey, mNext, hNext, aNext) +
            ' — poisoned/squatted; the next save will be refused until it is cleared.';
          warnRow.appendChild(wt);
          warnRow.appendChild(mkBtn('Clear slot',
            () => runClear(nextKey, null, null, slotInfo(nextKey, mNext, hNext, aNext))));
          panel.appendChild(warnRow);
        }
      }
      if (!rows.length) {
        const d = document.createElement('div');
        d.textContent = currentRecoveryShown
          ? 'No snapshot meta rows yet — use the recovery above for the current books.'
          : 'No snapshots yet — one is written on every cloud save from now on.';
        panel.appendChild(d);
      }
      rows.forEach(([id, m]) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:8px';
        const who = document.createElement('span');
        who.style.cssText = 'flex:1;word-break:break-all';
        const mismatched = mmSlotMismatched(id, m.version);
        const byNote = mmSnapshotByNote(m);
        const chk = rowChecks[id] || { problems: [], verified: false };
        who.textContent = 'v' + m.version + ' · ' + (m.action || 'save') + ' · ' +
          (m.entries || 0) + ' entries' + (m.at ? ' · ' + new Date(m.at).toLocaleString() : '') +
          ' · author ' + (m.by || '?') + ' · snapshotBy ' + (m.snapshotBy || '?') +
          (id === currentKey ? ' · CURRENT' : '') +
          (chk.verified ? ' · verified' : ' · UNVERIFIED (' + chk.problems.join('; ') + ')') +
          (mismatched ? ' · POISONED slot ' + id + ' (version does not match slot)' : '') +
          (byNote ? ' · ⚠ ' + byNote : '');
        row.appendChild(who);
        if (!mismatched) row.appendChild(mkBtn('Restore', () => restoreSnapshot(id, m.version, m)));
        if (id !== currentKey)
          row.appendChild(mkBtn(chk.verified ? 'Clear slot' : 'Clear unverified',
            () => runClear(id, null, null,
              slotInfo(id, m, chk.hist, chk.audit) +
              (chk.verified ? ' · verified backup' : ' · UNVERIFIED: ' + chk.problems.join('; ')))));
        panel.appendChild(row);
      });
      const audit = auditSnap ? (auditSnap.val() || {}) : {};
      const arows = Object.entries(audit).sort((a, b) => ((b[1] && b[1].at) || 0) - ((a[1] && a[1].at) || 0));
      const at = document.createElement('strong');
      at.style.cssText = 'display:block;margin-top:14px';
      at.textContent = 'Audit log (recent)';
      panel.appendChild(at);
      if (!arows.length) {
        const d = document.createElement('div');
        d.textContent = 'No audit records yet.';
        panel.appendChild(d);
      }
      arows.forEach(([aid, r]) => {
        const d = document.createElement('div');
        d.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:4px';
        const wt = document.createElement('span');
        wt.style.cssText = 'flex:1;word-break:break-all';
        wt.textContent = aid + ' · ' + (r.action || '?') + ' · v' + (r.version || 0) + ' · ' + (r.by || '') +
          (r.snapshotBy && r.by && r.snapshotBy !== r.by ? ' · snapshotBy ' + r.snapshotBy + ' ⚠' : '') +
          (r.at ? ' · ' + new Date(r.at).toLocaleString() : '');
        d.appendChild(wt);
        // Orphan audit row (no meta row, not current): clearable trio
        // once history/meta are gone; append-only otherwise.
        if (/^(legacy|v[0-9]{1,10})$/.test(aid) && !meta[aid] && aid !== currentKey)
          d.appendChild(mkBtn('Clear orphan audit',
            () => runClear(aid, null, null, slotInfo(aid, null, null, r))));
        panel.appendChild(d);
      });
    } catch (e) {
      panel.textContent = 'Could not load history: ' + ((e && e.message) || e);
    }
  }


  /* ===== Profile & Security page =====
     Account controls live on the Profile tab, not in a floating bar.
     Password/email/delete all require reauthentication with the
     current password; email change uses verifyBeforeUpdateEmail so
     the address only changes after the new inbox proves control.
     Account deletion deletes the private database subtree FIRST
     (rules allow it only with a fresh auth_time, i.e. just
     reauthenticated) and only then deletes the Auth user; if the
     data delete is denied, nothing is deleted and the error shows.
     A company admin cannot delete: the workspace admin seat has no
     transfer yet, and deleting the admin Auth user would brick the
     workspace for every member. */
  function profileMsg(id, text, ok) {
    const el = $(id); if (!el) return;
    el.textContent = text || '';
    el.className = 'mm-profile-msg ' + (ok ? 'ok' : 'err');
  }
  function authErrText(e) {
    const map = {
      'auth/wrong-password': 'Current password is wrong.',
      'auth/invalid-credential': 'Current password is wrong.',
      'auth/weak-password': 'New password is too weak — use at least 8 characters.',
      'auth/email-already-in-use': 'That email already has a Money Mind account.',
      'auth/invalid-email': 'That email address is not valid.',
      'auth/requires-recent-login': 'For security, sign out and back in, then try again.',
      'auth/too-many-requests': 'Too many attempts — wait a bit, then try again.',
      'auth/network-request-failed': 'Network problem — check your connection and try again.',
      'auth/user-mismatch': 'Signed-in account changed — reload and try again.'
    };
    return (map[e && e.code] || ((e && e.code ? '[' + e.code + '] ' : '') + ((e && e.message) || e)));
  }
  async function reauth(u, password) {
    const cred = firebase.auth.EmailAuthProvider.credential(u.email, password);
    await u.reauthenticateWithCredential(cred);
    await u.getIdToken(true); // fresh auth_time + email_verified claims for rules
  }
  function wireProfile(u, role) {
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set('mm-profile-email', u.email || '');
    set('mm-profile-email-2', u.email || '');
    set('mm-profile-verified', u.emailVerified ? 'Yes' : 'No');
    set('mm-profile-role', (ED === 'company' ? 'Company workspace' : 'Private books') + (role ? ' · ' + role : ''));
    const md = u.metadata || {};
    set('mm-profile-created', md.creationTime ? new Date(md.creationTime).toLocaleString() : '—');
    set('mm-profile-last', md.lastSignInTime ? new Date(md.lastSignInTime).toLocaleString() : '—');
    // Keep the company member record email in sync after an email
    // change (rules allow only this exact self-update).
    if (ED === 'company') {
      db.ref('company/members/' + u.uid + '/email').once('value')
        .then(s => { if (s.val() && s.val() !== u.email) return db.ref('company/members/' + u.uid + '/email').set(u.email); })
        .catch(() => {});
    }
    const pwForm = $('mm-pw-form');
    if (pwForm && !pwForm.dataset.wired) {
      pwForm.dataset.wired = '1';
      pwForm.onsubmit = async ev => {
        ev.preventDefault();
        const cur = $('mm-pw-current').value, nw = $('mm-pw-new').value, cf = $('mm-pw-confirm').value;
        if (nw.length < 8) return profileMsg('mm-pw-msg', 'New password must be at least 8 characters.');
        if (nw !== cf) return profileMsg('mm-pw-msg', 'New passwords do not match.');
        if (nw === cur) return profileMsg('mm-pw-msg', 'New password must differ from the current one.');
        const btn = pwForm.querySelector('button[type=submit]'); btn.disabled = true;
        try {
          await reauth(u, cur);
          await u.updatePassword(nw);
          pwForm.reset();
          profileMsg('mm-pw-msg', 'Password changed. Other devices may need to sign in again.', true);
          toast('Password changed.', 'info');
        } catch (e) { profileMsg('mm-pw-msg', authErrText(e)); }
        btn.disabled = false;
      };
      $('mm-pw-reset').onclick = () => auth.sendPasswordResetEmail(u.email)
        .then(() => profileMsg('mm-pw-msg', 'Reset link sent to ' + u.email + ' — check your email.', true))
        .catch(e => profileMsg('mm-pw-msg', authErrText(e)));
    }
    const emForm = $('mm-em-form');
    if (emForm && !emForm.dataset.wired) {
      emForm.dataset.wired = '1';
      emForm.onsubmit = async ev => {
        ev.preventDefault();
        const cur = $('mm-em-current').value;
        const nw = $('mm-em-new').value.trim().toLowerCase();
        if (!nw || nw === (u.email || '').toLowerCase())
          return profileMsg('mm-em-msg', 'Enter a different new email address.');
        const btn = emForm.querySelector('button[type=submit]'); btn.disabled = true;
        try {
          await reauth(u, cur);
          await u.verifyBeforeUpdateEmail(nw);
          emForm.reset();
          profileMsg('mm-em-msg', 'Verification link sent to ' + nw + '. Your email changes only after you click that link; then sign in with the new address. Your books stay with this account.', true);
        } catch (e) { profileMsg('mm-em-msg', authErrText(e)); }
        btn.disabled = false;
      };
    }
    const delBtn = $('mm-del-btn');
    if (role === 'admin') {
      set('mm-delete-note', 'You are the company workspace admin, so this account cannot be deleted here: deleting it would lock every member out of the shared books, and admin transfer does not exist yet. Ask the deployment administrator to transfer or close the workspace first. Your password and email can still be changed above.');
      if (delBtn) { delBtn.disabled = true; delBtn.textContent = 'Admin account — deletion blocked'; }
      ['mm-del-current', 'mm-del-type'].forEach(id => { const el = $(id); if (el) el.disabled = true; });
    } else if (delBtn && !delBtn.dataset.wired) {
      delBtn.dataset.wired = '1';
      if (ED === 'company')
        set('mm-delete-note', 'Deleting removes your sign-in account, your private books and your company membership. The shared company books stay for the other members. Company audit records naming your account may remain in the workspace audit log. Export anything you need first.');
      delBtn.onclick = async () => {
        const cur = $('mm-del-current').value;
        if (!cur) return profileMsg('mm-del-msg', 'Enter your current password.');
        if ($('mm-del-type').value.trim() !== 'DELETE')
          return profileMsg('mm-del-msg', 'Type DELETE exactly to confirm.');
        if (quarantineHeld())
          return profileMsg('mm-del-msg', 'Quarantine hold is on. Export the quarantine backup first (Profile page) and resolve it before deleting — deletion would destroy the only copy of those records.');
        if (isDirty() || pendingRemote || snoozedVersion !== null)
          return profileMsg('mm-del-msg', 'You have unsaved changes. Let them save (or export a backup) before deleting the account.');
        if (otherLiveDirty(u.uid).length)
          return profileMsg('mm-del-msg', 'Another Money Mind tab has unsaved changes. Close it or let it save first.');
        if (!confirm('Delete your Money Mind account permanently?\n\nYour private books, history and audit records will be deleted from the database, then your sign-in account is deleted. This cannot be undone.')) return;
        delBtn.disabled = true; delBtn.textContent = 'Deleting…';
        try {
          await reauth(u, cur);
          await window.mmRevokeShared(); // QR link dies first
          if (ED === 'company') {
            // Leave the workspace; shared books remain for members.
            await db.ref('company/members/' + u.uid).remove();
          }
          // Private subtree (books + history + audit) in one delete.
          // Rules require fresh reauthentication for this.
          await db.ref('users/' + u.uid).remove();
          const gone = await db.ref('users/' + u.uid).once('value').catch(() => null);
          if (gone && gone.exists()) throw new Error('Private data still exists after delete — account NOT deleted. Contact the administrator.');
          await u.delete();
          wipe();
          alert('Your Money Mind account and private data have been deleted.');
          location.reload();
        } catch (e) {
          delBtn.disabled = false; delBtn.textContent = 'Delete my account permanently';
          profileMsg('mm-del-msg', 'Deletion stopped: ' + authErrText(e) + ' If your data was already removed but the account remains, sign in and retry, or contact the administrator.');
        }
      };
    }
  }

  function bar(u, role) {
    const old = $('mm-userbar'); if (old) old.remove(); // retry after failed enter must not stack bars
    const oldPanel = $('mm-members'); if (oldPanel) oldPanel.remove();
    const oldHist = $('mm-history'); if (oldHist) oldHist.remove();
    myRole = role || ''; window.mmRole = myRole;
    const b = document.createElement('div');
    b.id = 'mm-userbar'; b.className = 'no-print';
    b.innerHTML = '<span></span><button id="mm-code" class="hidden" title="Click to copy the invite code"></button><button id="mm-copy" class="hidden" title="Copy invite code">Copy</button><button id="mm-new" class="hidden" title="Generate a new invite code" aria-label="Generate a new invite code">&#8635;</button><button id="mm-members-btn" class="hidden" title="View and remove company members">Members</button><button id="mm-history-btn" class="hidden" title="Backup snapshots, restore and audit log">History</button><button id="mm-quar" class="hidden" title="Quarantine hold: export the backup first \u2014 never acknowledge without exporting">Quarantine: export backup</button><button id="mm-out">Log out</button>';
    b.firstChild.textContent = u.email + (role ? ' \u00b7 ' + role : '');
    const mount = $('mm-profile-controls');
    (mount || document.body).appendChild(b);
    wireProfile(u, role);
    $('mm-quar').onclick = () => window.mmReviewQuarantine();
    updateQuarantineBtn();
    if (canRestore()) $('mm-history-btn').classList.remove('hidden');
    $('mm-history-btn').onclick = () => toggleHistoryPanel();
    $('mm-out').onclick = async () => {
      const outBtn = $('mm-out'); outBtn.disabled = true;
      try {
        if (otherLiveDirty(u.uid).length &&
            !confirm('Another tab of Money Mind is open with unsaved changes. Logging out here wipes the shared browser cache for both tabs.\n\nOK = Log out anyway.\nCancel = Stay logged in.')) {
          outBtn.disabled = false; return;
        }
        if (isDirty() || pendingRemote || snoozedVersion !== null) {
          // Flush with a timeout escape: an offline transaction must
          // never hang logout forever with no way out.
          await Promise.race([flushPush(), new Promise(r => setTimeout(r, 5000))]);
        }
        if (window.mmQuarantineHold &&
            !confirm('Quarantine hold is on and logging out DELETES the local quarantine backup on this device. Export it first (Quarantine: export backup button on the Profile page) \u2014 never acknowledge without exporting.\n\nOK = I have already exported and saved the backup file; log out anyway.\nCancel = Stay logged in and export first.')) {
          outBtn.disabled = false; return;
        }
        if (window.mmDirty || pendingRemote || snoozedVersion !== null || window.mmQuarantineHold) {
          if (!confirm('You have changes that are NOT saved to the cloud yet (save failed, offline, conflict unresolved, or quarantine paused saving).\n\nOK = Log out anyway and DISCARD those unsaved changes.\nCancel = Stay logged in and resolve the save first.')) {
            outBtn.disabled = false; return;
          }
        }
      } catch (e) { outBtn.disabled = false; return; }
      // Revoke the live QR (tombstone + delete) BEFORE sign-out: a
      // shared link must not survive logout. Timeout escape offline;
      // the link still expires within 30 minutes either way.
      await Promise.race([window.mmRevokeShared(),
        new Promise(r => setTimeout(r, 3000))]).catch(() => {});
      wipe();
      await Promise.race([auth.signOut(), new Promise(r => setTimeout(r, 3000))]).catch(() => {});
      location.reload();
    };
    if (role === 'admin') {
      const c = $('mm-code'), cp = $('mm-copy'), nw = $('mm-new'), mb = $('mm-members-btn');
      let code = '';
      [c, cp, nw, mb].forEach(el => el.classList.remove('hidden'));
      let inviteMigrated = false;
      db.ref('company/inviteCode').on('value', s => {
        const v = s.val();
        // Legacy string invite (pre-v3): migrate in place, same code, so
        // staff joins work and the 7-day window starts now. Admin-only
        // write per rules; join() does the same for a brand-new admin.
        if (!inviteMigrated && v && (typeof v === 'string' || typeof v.createdAt !== 'number') && inviteCodeOf(v)) {
          inviteMigrated = true;
          db.ref('company/inviteCode').set({ code: inviteCodeOf(v), createdAt: SV() })
            .catch(e => toast('Could not migrate invite code: ' + ((e && e.message) || e), 'error'));
        }
        code = inviteCodeOf(v);
        const exp = inviteExpiryOf(v);
        let label = 'Invite: ' + (code || '...');
        if (code && exp) label += Date.now() > exp
          ? ' (EXPIRED - rotate)'
          : ' (expires ' + new Date(exp).toLocaleDateString() + ')';
        else if (code) label += ' (rotate to set 7-day expiry)';
        c.textContent = label;
      });
      const copyCode = async () => {
        if (!code) return;
        try { await navigator.clipboard.writeText(code); }
        catch (e) {
          const t = document.createElement('textarea');
          t.value = code; document.body.appendChild(t); t.select();
          try { document.execCommand('copy'); } catch (e2) {}
          t.remove();
        }
        cp.textContent = 'Copied!';
        setTimeout(() => { cp.textContent = 'Copy'; }, 1500);
      };
      c.onclick = copyCode;
      cp.onclick = copyCode;
      nw.onclick = () => {
        if (confirm('Generate a new invite code? The old one stops working immediately. The new code expires in 7 days.'))
          db.ref('company/inviteCode').set({ code: newCode(), createdAt: SV() })
            .then(() => db.ref('company/inviteCode/createdAt').once('value'))
            .then(snap => auditWrite('invite-rotate', baseVersion, String(snap.val() || '')))
            .catch(e => toast('Could not rotate invite code: ' + ((e && e.message) || e), 'error'));
      };
      // Member list + removal (admin only; rules allow admin to delete
      // non-admin member records). Emails go in via textContent only.
      let members = {}, panelOpen = false;
      const panel = document.createElement('div');
      panel.id = 'mm-members'; panel.className = 'no-print';
      panel.style.cssText = 'position:fixed;right:18px;bottom:76px;z-index:56;display:none;min-width:280px;max-width:min(92vw,380px);max-height:60vh;overflow:auto;background:rgba(6,35,27,.96);color:#EDE7D8;border-radius:14px;padding:14px 16px;font-size:13px;line-height:1.5;box-shadow:0 12px 32px rgba(0,0,0,.35)';
      document.body.appendChild(panel);
      const renderMembers = () => {
        panel.textContent = '';
        const title = document.createElement('strong');
        title.textContent = 'Company members';
        panel.appendChild(title);
        const uids = Object.keys(members || {});
        if (!uids.length) {
          const d = document.createElement('div');
          d.textContent = 'No members yet. Share the invite code to add staff.';
          panel.appendChild(d);
        }
        uids.forEach(uid => {
          const m = members[uid] || {};
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:8px';
          const who = document.createElement('span');
          who.style.cssText = 'flex:1;word-break:break-all';
          who.textContent = (m.email || uid) + ' \u00b7 ' + (m.role || 'member');
          row.appendChild(who);
          if (m.role !== 'admin' && uid !== u.uid) {
            const rm = document.createElement('button');
            rm.textContent = 'Remove';
            rm.style.cssText = 'background:#fff;color:#7f1d1d;border:0;border-radius:999px;padding:4px 12px;font-weight:700;cursor:pointer';
            rm.onclick = async () => {
              if (!confirm('Remove ' + (m.email || uid) + ' from the company workspace? The invite code is rotated FIRST (so they cannot rejoin with the old code), then they are removed and lose access to the shared books.')) return;
              rm.disabled = true;
              // Cycle-2 H5: rotate -> remove -> audit, partial failure
              // reported exactly (never claim removed/rotated falsely).
              const r = await mmRemoveMemberFlow({
                rotate: () => db.ref('company/inviteCode').set({ code: newCode(), createdAt: SV() }),
                auditRotate: async () => {
                  const snap = await db.ref('company/inviteCode/createdAt').once('value');
                  return auditWrite('invite-rotate', baseVersion, String(snap.val() || ''));
                },
                remove: () => db.ref('company/members/' + uid).remove(),
                audit: () => auditWrite('member-remove', baseVersion, uid)
              });
              rm.disabled = false;
              if (r.stage === 'rotate')
                toast('Invite rotation FAILED (' + ((r.error && r.error.message) || r.error) + '), so the member was NOT removed and the old code still works. Fix the connection and retry.', 'error');
              else if (r.stage === 'remove')
                toast('Invite code WAS rotated (share the new code from the Profile page), but removing the member FAILED (' +
                  ((r.error && r.error.message) || r.error) + ') — they are STILL a member with access. Retry removal.', 'error');
              else
                toast('Member removed; invite code was rotated first and any company QR link they created stops working immediately. Share the new code (Profile page) with staff who still need to join.' +
                  (r.audited ? '' : ' WARNING: the member-remove audit record failed to write.') +
                  (r.rotateAudited ? '' : ' The invite-rotate audit record also failed to write.'),
                  r.audited && r.rotateAudited ? 'info' : 'error');
            };
            row.appendChild(rm);
          }
          panel.appendChild(row);
        });
      };
      db.ref('company/members').on('value', s => { members = s.val() || {}; if (panelOpen) renderMembers(); },
        e => toast('Could not load members: ' + ((e && e.message) || e), 'error'));
      mb.onclick = () => {
        panelOpen = !panelOpen;
        panel.style.display = panelOpen ? 'block' : 'none';
        if (panelOpen) renderMembers();
      };
    }
  }

  /* ===== Honeypot (decoy traps; grants NO access, real app never uses this data) =====
     Fake bait at honeypot/bait is publicly readable and contains a decoy invite code.
     Using that code, or writing to guessed root paths (admin/config/backup), trips a
     create-only, size-capped trap record. Only the company admin can read traps and
     gets a warning banner. Trap records live under honeypot/ only — never under
     company/members, so they cannot satisfy any data-access rule. */
  const HP_CODE = 'MM-LEGACY-7F3K9'; // decoy only; not a real credential
  const hpSeed = () => db.ref('honeypot/bait').once('value').then(s => {
    if (s.exists()) return;
    return db.ref('honeypot/bait').set({
      inviteCode: HP_CODE, adminEmail: 'admin@moneymind-legacy.example',
      apiKey: 'mm_legacy_disabled_00000000', exportUrl: 'https://example.invalid/legacy-export.json',
      note: 'Legacy config - migrated, do not use', updatedAt: SV()
    });
  }).catch(() => {});
  const hpTripped = (slot, u) => {
    db.ref('honeypot/alerts/' + slot).set({ path: slot, at: SV(), by: u ? u.uid : 'anon' }).catch(() => {});
  };
  let hpWatching = false;
  function hpWatch() {
    if (hpWatching) return; hpWatching = true; // retry must not stack listeners
    const traps = new Map(); // id -> {label, at, ref}
    const dismissed = () => { try { return JSON.parse(localStorage.getItem('mm_hp_dismissed') || '[]'); } catch (e) { return []; } };
    function render() {
      let b = $('mm-honeypot');
      const live = [...traps.entries()].filter(([id]) => !dismissed().includes(id));
      if (!live.length) { if (b) b.remove(); return; }
      if (!b) {
        b = document.createElement('div');
        b.id = 'mm-honeypot'; b.className = 'no-print'; b.setAttribute('role', 'alert');
        b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:120;background:#7f1d1d;color:#fff;border-radius:14px;padding:14px 16px;font-size:13px;line-height:1.5;box-shadow:0 12px 32px rgba(0,0,0,.35)';
        document.body.appendChild(b);
      }
      b.textContent = '';
      const title = document.createElement('strong');
      title.textContent = 'Security alert: honeypot triggered. ';
      b.appendChild(title);
      b.appendChild(document.createTextNode(
        live.map(([, t]) => t.label + (t.at ? ' (' + new Date(t.at).toLocaleString() + ')' : '')).join('; ') +
        '. Someone touched decoy data that no real user should ever see. They got NO access to your books. ' +
        'Recommended: rotate the invite code, check company members, and change your password if anything looks off. '));
      const mkBtn = (label, fn) => {
        const btn = document.createElement('button');
        btn.textContent = label;
        btn.style.cssText = 'margin:6px 6px 0 0;background:#fff;color:#7f1d1d;border:0;border-radius:999px;padding:6px 14px;font-weight:700;cursor:pointer';
        btn.onclick = fn; b.appendChild(btn);
      };
      mkBtn('Dismiss', () => {
        localStorage.setItem('mm_hp_dismissed', JSON.stringify([...dismissed(), ...live.map(([id]) => id)]));
        render();
      });
      mkBtn('Clear traps', () => { live.forEach(([, t]) => t.ref.remove().catch(() => {})); });
    }
    const watch = (path, label, fmt) => db.ref(path).on('value', s => {
      const v = s.val();
      if (v && typeof v === 'object' && fmt === 'list') {
        Object.entries(v).forEach(([k, rec]) => traps.set(path + '/' + k,
          { label: label + ' (' + ((rec && rec.email) || k) + ')', at: rec && rec.at, ref: db.ref(path + '/' + k) }));
      } else if (v) {
        traps.set(path, { label, at: (v && v.at) || null, ref: db.ref(path) });
      } else {
        [...traps.keys()].filter(id => id === path || id.startsWith(path + '/')).forEach(id => traps.delete(id));
      }
      render();
    }, () => {}); // permission denied = not the admin; stay silent
    watch('honeypot/alerts', 'decoy alert', 'list');
    watch('honeypot/trapMembers', 'decoy invite code used', 'list');
    ['admin', 'config', 'backup'].forEach(p => watch(p, 'write to guessed path /' + p, 'one'));
  }
  /* ===== end honeypot ===== */

  // Company edition: first account to register becomes admin; everyone else needs the admin's invite code.
  // Invite is stored as {code, createdAt}; rules reject joins once it is older than 7 days.
  async function join(u) {
    const mem = db.ref('company/members/' + u.uid), adm = db.ref('company/admin');
    const m = (await mem.once('value')).val();
    if (m) return m.role;
    const isAdmin = async () => { try { return (await adm.once('value')).val() === u.uid; } catch (e) { return false; } };
    if (!(await isAdmin())) { try { await adm.set(u.uid); } catch (e) {} }
    if (await isAdmin()) {
      await mem.set({ role: 'admin', email: u.email, at: SV() });
      const ic = db.ref('company/inviteCode');
      const cur = (await ic.once('value')).val();
      if (!cur) await ic.set({ code: newCode(), createdAt: SV() });
      else if (typeof cur === 'string') await ic.set({ code: cur, createdAt: SV() }); // legacy code: starts its 7-day window now; rotate to kill it sooner
      else if (!cur.code) await ic.set({ code: newCode(), createdAt: SV() });
      else if (typeof cur.createdAt !== 'number') await ic.set({ code: cur.code, createdAt: SV() });
      return 'admin';
    }
    const c = (sessionStorage.getItem('mm_code') || '').trim().toUpperCase();
    if (c === HP_CODE) { // decoy code from the honeypot bait: record the trap, grant nothing
      db.ref('honeypot/trapMembers/' + u.uid).set({ role: 'trap', code: c, email: u.email, at: SV() }).catch(() => {});
      hpTripped('invite', u);
      throw new Error('Invalid invite code.');
    }
    if (!c) throw new Error('This company workspace already exists — its admin account was created earlier, so a new account joins as staff and needs the invite code. Sign in with the original admin email to see the code (Profile page), or enter the invite code here to join with this account.');
    try { await mem.set({ role: 'member', email: u.email, code: c, at: SV() }); }
    catch (e) { throw new Error('Invalid or expired invite code. Invite codes expire 7 days after the admin issues them — ask the admin to rotate the code (Profile page) and send you the fresh one.'); }
    return 'member';
  }

  /* ===== Validated adopt =====
     Cloud data is never copied verbatim into globals. app.js may provide
     window.mmValidateBook(raw) -> {book, dropped, errors}; otherwise the
     fallback below sanitizes types/enums. The full new state is built
     first and assigned in one go — a bad doc can never half-adopt. */
  const BIZ_TYPES = ['trading', 'service', 'manufacturing'];
  const str = (v, n) => String(v == null ? '' : v).slice(0, n);
  function fallbackValidateBook(raw) {
    if (!raw || typeof raw !== 'object') return { book: null, dropped: 1, errors: ['book is not an object'] };
    let dropped = 0;
    const errors = [];
    // Firebase cannot store []: entriesEmpty:true with no entries
    // child is a valid empty journal, never a dropped record.
    if ((raw.entries === undefined || raw.entries === null) && raw.entriesEmpty !== true) {
      dropped++; errors.push('entries: not an array');
    }
    if ((raw.accounts === undefined || raw.accounts === null) && raw.accountsEmpty !== true) {
      dropped++; errors.push('accounts: not an array');
    }
    if (raw.entries && raw.entriesEmpty === true) { dropped++; errors.push('entries: both entries and entriesEmpty'); }
    if (raw.accounts && raw.accountsEmpty === true) { dropped++; errors.push('accounts: both accounts and accountsEmpty'); }
    const ci = (raw.companyInfo && typeof raw.companyInfo === 'object')
      ? { name: str(raw.companyInfo.name, 80), tagline: str(raw.companyInfo.tagline, 160) }
      : (dropped++, { name: str(typeof companyInfo !== 'undefined' && companyInfo.name, 80), tagline: '' });
    const seen = new Set();
    const accs = [];
    arr(raw.accounts).forEach(a => {
      if (!a || typeof a !== 'object' || !/^[A-Za-z0-9_-]{1,20}$/.test(str(a.code, 20)) || !str(a.name, 80).trim() || seen.has(str(a.code, 20))) { dropped++; return; }
      seen.add(str(a.code, 20));
      const fbCategory = ['Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'].includes(a.category) ? a.category : 'Assets';
      const fbStatement = (fbCategory === 'Revenue' || fbCategory === 'Expenses') ? 'Income Statement' : 'Balance Sheet';
      if (a.statement !== fbStatement) dropped++; // derived from category, counted
      const FB_SUB = { Assets: 'Current Assets', Liabilities: 'Current Liabilities',
        Equity: 'Shareholders Equity', Revenue: 'Operating Revenue', Expenses: 'Operating Expenses' };
      const fbSubs = { Assets: ['Current Assets', 'Fixed Assets'],
        Liabilities: ['Current Liabilities', 'Long-Term Liabilities'],
        Equity: ['Shareholders Equity'], Revenue: ['Operating Revenue'],
        Expenses: ['Cost of Goods Sold', 'Operating Expenses'] }[fbCategory];
      if (!fbSubs.includes(a.subCategory)) dropped++; // invalid subCategory quarantined to canonical bucket
      const fbAcc = { code: str(a.code, 20), name: str(a.name, 80).trim(),
        category: fbCategory,
        subCategory: fbSubs.includes(a.subCategory) ? a.subCategory : FB_SUB[fbCategory],
        normalBalance: a.normalBalance === 'Credit' ? 'Credit' : 'Debit',
        statement: fbStatement };
      if (typeof a.openingBalance === 'number' && isFinite(a.openingBalance) && Math.abs(a.openingBalance) <= 1e12)
        fbAcc.openingBalance = a.openingBalance;
      accs.push(fbAcc);
    });
    const ents = [];
    arr(raw.entries).forEach(en => {
      if (!en || typeof en !== 'object') { dropped++; return; }
      const lines = [];
      arr(en.lines).forEach(l => {
        if (!l || typeof l !== 'object' || !seen.has(str(l.accountCode, 20))) { dropped++; return; }
        const debit = Number(l.debit), credit = Number(l.credit);
        if (!isFinite(debit) || !isFinite(credit) || debit < 0 || credit < 0) { dropped++; return; }
        lines.push({ accountCode: str(l.accountCode, 20), debit, credit, note: str(l.note, 120) });
      });
      if (!lines.length) { dropped++; return; }
      ents.push({ id: /^[A-Za-z0-9_-]{1,64}$/.test(str(en.id, 64)) ? str(en.id, 64) : 'JV-restored-' + (ents.length + 1),
        date: str(en.date, 32), description: str(en.description, 200), lines });
    });
    return { book: { companyInfo: ci, accounts: accs, entries: ents }, dropped, errors };
  }
  // mmValidateBook reports dropped as an object of counters
  // ({accounts, entries, truncations, coercions, malformed, ...}); the
  // fallback reports a plain number. Sum ALL numeric fields so new
  // counters can never silently escape the quarantine warning.
  const droppedTotal = d => (typeof d === 'number' && isFinite(d)) ? d
    : (d && typeof d === 'object')
      ? Object.values(d).reduce((sum, v) => sum + ((typeof v === 'number' && isFinite(v)) ? v : 0), 0)
      : 0;
  function validateBook(raw) {
    if (typeof window.mmValidateBook === 'function') {
      try {
        const r = window.mmValidateBook(raw);
        if (r && r.book && typeof r.book === 'object') {
          const b = r.book;
          return { dropped: droppedTotal(r.dropped), errors: r.errors || [], book: {
            companyInfo: (b.companyInfo && typeof b.companyInfo === 'object')
              ? { name: str(b.companyInfo.name, 80), tagline: str(b.companyInfo.tagline, 160) }
              : { name: '', tagline: '' },
            accounts: arr(b.accounts),
            entries: arr(b.entries).map(en => ({ id: str(en && en.id, 64), date: str(en && en.date, 32),
              description: str(en && en.description, 200),
              lines: arr(en && en.lines).map(l => ({ accountCode: str(l && l.accountCode, 20),
                debit: Number(l && l.debit) || 0, credit: Number(l && l.credit) || 0, note: str(l && l.note, 120) })) }))
          } };
        }
        return { book: null, dropped: (r && droppedTotal(r.dropped)) || 1, errors: (r && r.errors) || ['invalid book'] };
      } catch (e) {
        console.error('mmValidateBook threw; using fallback validator', e);
        return fallbackValidateBook(raw);
      }
    }
    return fallbackValidateBook(raw);
  }
  function adopt(d) {
    if (!d || typeof d !== 'object') return false;
    let dropped = 0;
    const errors = [];
    // NOTE: missing/mismatched versionKey is metadata only — it is
    // migrated silently via the legacy snapshot slot and is NEVER
    // counted here, quarantined, or held (live bug).
    const newType = BIZ_TYPES.includes(d.businessType) ? d.businessType
      : (dropped++, errors.push('businessType: unknown value ' + JSON.stringify(d.businessType)),
         BIZ_TYPES.includes(businessType) ? businessType : 'trading');
    const current = validateBook({ companyInfo: d.companyInfo, accounts: d.accounts,
      accountsEmpty: d.accountsEmpty, entries: d.entries, entriesEmpty: d.entriesEmpty });
    dropped += current.dropped || 0;
    (current.errors || []).forEach(e => errors.push(e));
    if (!current.book) {
      holdQuarantine(d, Math.max(dropped, 1), 'invalid cloud books', errors);
      toast('The saved books were invalid and were NOT loaded (' + dropped +
        ' bad record(s) quarantined).' + mmQuarantineReason(errors) +
        ' Your current books were kept and cloud saving is held \u2014 export the quarantine backup first (Quarantine button on the Profile page); do NOT acknowledge without exporting.', 'error');
      return false;
    }
    // Empty-book guard: a doc with no accounts AND no entries never wipes
    // books that exist on this device (minimal/malformed overwrite).
    // Delete-all-entries still adopts fine: the chart of accounts remains.
    const localCurrent = (typeof booksByType !== 'undefined' && booksByType) ? booksByType[newType] : null;
    if (!current.book.accounts.length && !current.book.entries.length &&
        ((typeof accounts !== 'undefined' && accounts.length) ||
         (typeof entries !== 'undefined' && entries.length) ||
         (localCurrent && (arr(localCurrent.accounts).length || arr(localCurrent.entries).length)))) {
      errors.push('books: empty (no accounts and no entries)');
      holdQuarantine(d, Math.max(dropped, 1), 'empty cloud books', errors);
      toast('The saved books were empty and were NOT loaded.' + mmQuarantineReason(errors) +
        ' Your current books were kept and cloud saving is held \u2014 export the quarantine backup first (Quarantine button on the Profile page); do NOT acknowledge without exporting.', 'error');
      return false;
    }
    let newBooks = null;
    if (typeof booksByType !== 'undefined') {
      // Preserve locally held types the doc does not mention: a doc without
      // books (or with only some types) must not erase the other types.
      newBooks = {};
      if (booksByType && typeof booksByType === 'object') {
        Object.keys(booksByType).forEach(k => {
          if (BIZ_TYPES.includes(k) && booksByType[k] && typeof booksByType[k] === 'object')
            newBooks[k] = JSON.parse(JSON.stringify(booksByType[k]));
        });
      }
      const rawBooks = (d.books && typeof d.books === 'object') ? d.books : {};
      Object.keys(rawBooks).forEach(k => {
        if (!BIZ_TYPES.includes(k)) {
          dropped++; errors.push('books.' + k + ': unknown business type'); return;
        } // unknown type: quarantine
        if (k === newType) return; // current type already validated from the top level (authoritative)
        const r = validateBook(rawBooks[k]); // whole book: entriesEmpty rides along
        dropped += r.dropped || 0;
        (r.errors || []).forEach(e => errors.push(k + ' books: ' + e));
        if (!r.book) { dropped++; errors.push(k + ' books: invalid book'); return; }
        // Empty-guard EVERY type: a mentioned-but-empty type must not wipe
        // the local type (and an empty book stored for an unvisited type
        // bricks switching/saving). Preserve local / store nothing, count it.
        if (!r.book.accounts.length && !r.book.entries.length) {
          dropped++; errors.push(k + ' books: empty book'); return;
        }
        newBooks[k] = r.book;
      });
      newBooks[newType] = JSON.parse(JSON.stringify(current.book));
    }
    // Assign the fully-built state in one go.
    businessType = newType;
    companyInfo = current.book.companyInfo;
    accounts = current.book.accounts;
    entries = current.book.entries;
    if (newBooks) booksByType = newBooks;
    if (dropped) {
      toast(dropped + ' invalid record(s) from the cloud were quarantined and not loaded.' +
        mmQuarantineReason(errors), 'error');
      holdQuarantine(d, dropped, 'cloud books', errors); // preserve raw + pause saving
    }
    return true;
  }

  /* ===== Version-checked sync (HIGH2/3/4) =====
     Every push is a transaction: it commits only if the cloud doc is still
     at baseVersion (the version this client last saw). On mismatch nothing
     is overwritten — the user explicitly chooses reload-latest vs
     force-overwrite. updatedAt is a server timestamp; version, not any
     device clock, decides what is newer. */
  // A just-verified (or deleted-and-recreated) account can hold an ID token
  // whose email_verified claim is still false/stale, so the strict rules deny
  // the first write even though the user object says verified. That is a
  // token problem, not a rules problem: force-refresh the token and retry
  // the write once before bothering the user. Rules stay exactly as strict.
  const isPermissionDenied = e => !!e && (e.code === 'PERMISSION_DENIED'
    || /permission[_ ]denied/i.test(String(e.code || '') + ' ' + String(e.message || '')));
  // Diagnosable failure: keep the real Firebase code + message in the toast
  // (and full error in console) so a screenshot tells us which cause it was —
  // stale email_verified claim, uid/path mismatch, or a rejected payload.
  const saveFailed = (e, hint) => {
    console.error('Money Mind cloud save failed', e);
    const code = e && e.code ? '[' + e.code + '] ' : '';
    const msg = (e && e.message) || String(e);
    toast('Cloud save failed ' + code + msg + (hint ? ' ' + hint : ''), 'error');
  };
  const isDirty = () => !!(window.mmDirty || pushPending || pushInFlight);
  function persistLocalCache() {
    try {
      if (typeof STORAGE_KEYS === 'undefined') return;
      localStorage.setItem(STORAGE_KEYS.BIZ_TYPE, businessType);
      localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyInfo));
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
      localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
      if (typeof booksByType !== 'undefined') localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(booksByType));
      // Stamp is informational only now (arbitration uses dirty+fingerprint);
      // the derivation yields '@<edition>@<uid>', matching app.js's stamp key.
      const suf = STORAGE_KEYS.ENTRIES && STORAGE_KEYS.ENTRIES.includes('@')
        ? '@' + STORAGE_KEYS.ENTRIES.split('@').slice(1).join('@') : '';
      localStorage.setItem('mm_last_save' + suf, String(baseUpdatedAt || Date.now()));
    } catch (e) {}
  }
  function adoptRemote(d, force) {
    // Cross-tab: a live other tab with unsaved work owns the shared
    // cache. Adopting here would overwrite its cache (its per-tab
    // backup survives, but do not create the conflict needlessly).
    if (!force && otherLiveDirty(enteredUid).some(r => r.fp !== fpHash(d))) {
      pendingRemote = d;
      toast('Another Money Mind tab has unsaved changes, so the newer cloud version was not loaded here yet. Save or close that tab first.', 'info');
      return false;
    }
    const ok = adopt(d);
    if (!ok) {
      // Refused adopt (empty/invalid remote): NEVER advance/persist base,
      // never clear dirty (in-memory or persisted), never touch the cache.
      // The memo only suppresses re-toasting the identical doc; a changed
      // doc is retried, and the next local push aborts into the conflict
      // flow where force-overwrite remains an explicit user choice.
      refusedMemo = { v: verOf(d), updatedAt: d.updatedAt || 0, by: d.by || '' };
      return false;
    }
    setBase(verOf(d), d.updatedAt || 0, d.by || '');
    auditAction = 'save'; auditActionFp = null; window.mmAuditAction = null;
    // A pending snapshot for an older version is stale once a newer
    // doc is adopted: rules required that slot before the newer doc
    // could commit, so it has landed (or been cleared/re-snapshotted
    // by the admin). Keeping it would pause saving forever.
    if (snapshotPending && verOf(d) > snapshotPending.version) snapshotPending = null;
    if (mmIsLegacyDoc(d))
      snapshotPending = { version: verOf(d), action: 'save', doc: d, fp: null };
    pendingRemote = null;
    refusedMemo = null;
    window.mmDirty = false; // clean adopt: local state now equals the cloud doc
    clearPersistedDirty();
    persistLocalCache();
    if (typeof applyCompanyInfoToUI === 'function') applyCompanyInfoToUI();
    if (typeof updateBusinessTemplateButtons === 'function') updateBusinessTemplateButtons();
    if (typeof refreshAllViews === 'function') refreshAllViews();
    // Rebuild journal account dropdowns for the adopted chart of accounts.
    if (typeof window.mmRebuildJournal === 'function') window.mmRebuildJournal();
    else if (typeof initJournalFormLines === 'function') initJournalFormLines();
    tryAutoClearPhantomQuarantine(d); // provably-phantom hold only; else stays
    mirror();
    return true;
  }
  function processRemote(d) {
    if (!d || typeof d !== 'object') return;
    const v = verOf(d);
    // Own echo: the SDK fires the listener with our SPECULATIVE transaction
    // value (applyLocally) before the server commits/aborts. It must never
    // advance baseVersion — only the committed transaction result in
    // attemptPush does. Advancing here let an aborted/conflicted push
    // silently overwrite the other device on the next flush.
    if (mmIsOwnEcho(d, me, enteredUid)) return; // device AND author must match
    if (pendingRemote && v === verOf(pendingRemote) && (d.updatedAt || 0) === (pendingRemote.updatedAt || 0)) return; // already handling
    if (refusedMemo && v === refusedMemo.v && (d.updatedAt || 0) === refusedMemo.updatedAt &&
        (d.by || '') === refusedMemo.by) return; // identical empty/invalid doc already refused
    // Compare version first, then updatedAt/by — never blind-skip an event
    // (the old code dropped the first live event whatever it contained).
    const isNewer = v > baseVersion ||
      (v === baseVersion && ((d.updatedAt || 0) !== baseUpdatedAt || (d.by || '') !== baseBy));
    if (!isNewer) return; // duplicate or stale
    if (isDirty()) {
      // Unsaved local edits: never adopt over them. Stash the remote, push
      // local first (version-checked); a mismatch goes to the conflict flow.
      pendingRemote = d;
      toast('A newer version was saved elsewhere. Saving your changes first…', 'info');
      flushPush();
      return;
    }
    if (adoptRemote(d)) toast('Updated from another device.', 'info');
  }
  function queueConflict(remote) {
    const run = () => handleConflict(remote, 0);
    pushChain = pushChain.then(run, run);
    return pushChain;
  }
  async function handleConflict(remote, depth) {
    if (!remote) {
      toast('Cloud save conflict: the saved books changed or were removed elsewhere. Your changes are kept on this device, unsaved.', 'error');
      return 'kept';
    }
    if (verOf(remote) === snoozedVersion) {
      toast('Still unsaved: a newer version (v' + verOf(remote) + ') exists elsewhere. Resolve the conflict to save.', 'error',
        { label: 'Resolve', onClick: () => { snoozedVersion = null; queueConflict(remote); } });
      return 'kept';
    }
    toast('Save conflict: someone else saved a newer version. Nothing was overwritten.', 'error');
    const reload = confirm('Save conflict: someone else saved a newer version (version ' + verOf(remote) +
      ') while you were editing. Nothing has been overwritten yet.\n\n' +
      'OK = Reload the latest saved version and DISCARD your unsaved local changes.\n' +
      'Cancel = Keep your local changes and choose whether to force-overwrite.');
    if (reload) {
      if (adoptRemote(remote, true)) { // explicit user choice; other tab keeps its per-tab backup
        snoozedVersion = null;
        consumedGen = requestGen;
        toast('Reloaded the latest saved version.', 'info');
        return 'reloaded';
      }
      // Reload-latest REFUSED (empty/invalid remote): the user's unsaved
      // local changes are NOT discarded — dirty (in-memory + persisted),
      // base, and cache all stay exactly as they were.
      window.mmDirty = true;
      pendingRemote = remote;
      snoozedVersion = verOf(remote);
      consumedGen = requestGen;
      toast('The latest saved version was empty or invalid, so it was NOT loaded. Your local changes are kept, still unsaved.', 'error',
        { label: 'Resolve', onClick: () => { snoozedVersion = null; queueConflict(remote); } });
      return 'kept';
    }
    if (quarantineHeld()) {
      // Force-overwrite used to acknowledge the quarantine as a side
      // effect; that could permanently lose quarantined records with
      // no export. Block it: export/review first, then resolve.
      pendingRemote = remote;
      snoozedVersion = verOf(remote);
      consumedGen = requestGen;
      toast('Force-overwrite is blocked while the quarantine hold is on. Export the quarantine backup first (Quarantine button on the Profile page) and review it \u2014 never acknowledge without exporting. Your changes stay on this device, unsaved.', 'error',
        { label: 'Review', onClick: () => window.mmReviewQuarantine() });
      return 'kept';
    }
    const incomplete = quarantineIncomplete();
    const force = confirm('Force overwrite?\n\n' +
      'OK = Overwrite the newer saved version with your local books. Their changes will be lost.' +
      (incomplete ? '\n\nWARNING: some quarantined records were NOT backed up on this device — force-overwriting will PERMANENTLY lose them.' : '') + '\n' +
      'Cancel = Keep both for now: your changes stay on this device, unsaved, until you resolve this.');
    if (force) {
      setAuditAction('force-overwrite');
      snoozedVersion = null;
      setBase(verOf(remote), remote.updatedAt || 0, remote.by || '');
      if (depth >= 3) { toast('Repeated conflicts — please reload the page and try again.', 'error'); return 'kept'; }
      return attemptPush(depth + 1, false);
    }
    pendingRemote = remote;
    snoozedVersion = verOf(remote);
    consumedGen = requestGen;
    toast('Your changes are kept on this device but NOT saved to the cloud yet.', 'error',
      { label: 'Resolve', onClick: () => { snoozedVersion = null; queueConflict(remote); } });
    return 'kept';
  }
  let lastCommitLocalAt = 0; // spacing: server updatedAt must strictly increase
  async function attemptPush(depth, retried) {
    // Quarantine hold is enforced HERE, the single choke point every
    // path funnels through (debounce, visibility/beforeunload/pagehide
    // flush, online, logout, restore, remote-triggered, type-switch):
    // no sanitized save may overwrite quarantined records without the
    // user exporting/acknowledging first. Dirty state is preserved.
    if (mmHoldBlocks(quarantineHeld())) { holdToast(); return 'held'; }
    const cur = auth && auth.currentUser;
    if (cur && enteredUid && cur.uid !== enteredUid) return 'skipped';
    if (baseVersion < 0) { // both-changed sentinel: conflict must resolve first
      toast('Still unsaved: resolve the save conflict first so nothing is overwritten.', 'error');
      return 'kept';
    }
    let snapshot;
    try { snapshot = cleanDoc(); }
    catch (e) { saveFailed(e); return 'failed'; }
    if (docTooBig(snapshot)) {
      toast('Books are too large to save to the cloud safely (over 4.5 MB). Export/archive old entries; your changes are kept on this device, unsaved.', 'error');
      return 'failed';
    }
    // cleanDoc() itself can raise the hold (damaged other-type book
    // omitted from the snapshot): re-check before committing, or this
    // very push would overwrite that type in the cloud.
    if (mmHoldBlocks(quarantineHeld())) { holdToast(); return 'held'; }
    const snapPrint = fpHash(snapshot);
    const base = baseVersion || 0;
    // Audit label is bound to the exact content it was set for: a
    // destructive label from a failed/abandoned op can never attach
    // to a later unrelated save.
    if (window.mmAuditAction) setAuditAction(window.mmAuditAction);
    const act = (auditActionFp === snapPrint) ? auditAction : 'save';
    if (snapshotPending && snapshotPending.version < base) snapshotPending = null; // stale, see adoptRemote
    // Poisoned next slot: ANY meta row for v<base+1> while the cloud
    // doc is still at base cannot be legitimate (that version has
    // not committed) — matched-looking or not, it would collide with
    // this save's snapshot and pause saving after commit. Block
    // BEFORE committing and surface the admin clear path. If the
    // cloud already moved past base, the conflict flow arbitrates.
    let nextMeta = null, cloudDoc = null;
    try {
      [nextMeta, cloudDoc] = await mmWithTimeout(Promise.all([
        db.ref(histBase() + '/historyMeta/' + mmKeyForVersion(base + 1)).once('value').then(x => x.val()),
        ref.once('value').then(x => x.val())]), 8000);
    } catch (e) {
      // Fail closed: without reading the current cloud doc we cannot
      // verify its backup slot, so we must not overwrite it.
      window.mmDirty = true;
      toast('Cloud saving is paused: the current cloud books/backup slot could not be read, so overwriting them cannot be verified safe. Check your connection and try again; if it persists, the admin checks History (Profile page). Your changes are kept on this device, unsaved.', 'error');
      return 'snapshot-held';
    }
    if (base < 1000000000 && nextMeta && (!cloudDoc || verOf(cloudDoc) === base)) {
      window.mmDirty = true;
      toast('Cloud saving is blocked by a poisoned snapshot slot ' + mmKeyForVersion(base + 1) +
        ' (stored version ' + nextMeta.version + ', author ' + (nextMeta.by || '?') +
        ', snapshotBy ' + (nextMeta.snapshotBy || '?') +
        '). The admin must clear it: History button (Profile page) → Clear slot. Your changes are kept on this device, unsaved.', 'error');
      return 'snapshot-held';
    }
    // Verify the CURRENT slot's history CONTENT fingerprint before
    // EVERY overwrite — not only when snapshotPending is set. A
    // forged/squatted slot under matched meta (author racing the
    // honest snapshot, or a slot written before this client loaded)
    // must never be silently overwritten past: ensureSnapshot reads
    // the history content (member-readable in company, owner in
    // multi), checks its fingerprint against the cloud doc being
    // replaced, fills a missing slot when this user may snapshot it
    // (author/admin/owner), and fails closed on unreadable/mismatch.
    // The transaction version check closes the race after this
    // verify: any intervening commit aborts into the conflict flow,
    // and an existing slot is create-only (only admin/owner clear).
    if (cloudDoc && verOf(cloudDoc) === base) {
      const pending = (snapshotPending && snapshotPending.version === base)
        ? snapshotPending : null;
      const okSnap = await ensureSnapshot(cloudDoc, pending ? pending.action : 'save');
      if (!okSnap) {
        window.mmDirty = true;
        toast('Cloud saving is paused: the backup snapshot of version ' + base +
          ' has not landed or does not verify against the current books, so overwriting it could lose that version. ' +
          (mmCanSnapshotSlot(cur && cur.uid, cloudDoc.by, canRestore())
            ? 'Check your connection and try again; if it persists, clear + re-snapshot the slot or export + allow via the History button (Profile page).'
            : 'Only that version\'s author or the admin can snapshot it — ask the author to sign in and save, or the admin to use History (Profile page) → Clear + re-snapshot / Export + allow.') +
          ' Your changes are kept on this device, unsaved.' +
          (lastSnapshotError ? ' Detail: ' + lastSnapshotError : ''), 'error');
        return 'snapshot-held';
      }
      if (pending) {
        const wasFp = pending.fp;
        snapshotPending = null;
        if (wasFp && wasFp === snapPrint) {
          // Nothing new to save: the earlier commit + snapshot are done.
          window.mmDirty = false;
          clearPersistedDirty(snapPrint);
          clearRecoveredDirty(); // recovered state is now committed+snapshot
          refusedMemo = null;
          auditAction = 'save'; auditActionFp = null;
          if (canRestore()) pruneHistory(base);
          return 'saved';
        }
      }
    }
    // Version cap: old=1e9 is a valid int, but old+1 exceeds the
    // rules cap, so NO further save can commit (by design — a jump
    // past the cap is exactly the brick H2 closes). The snapshot of
    // v1e9 above still lands; edits stay local. Recovery: export
    // the books, project owner resets the data node in the Firebase
    // console (rules deny any in-app reset), then save fresh as v1
    // and clear any old v1 slot in History if it blocks.
    if (base >= 1000000000) {
      window.mmDirty = true;
      toast('Cloud saving is stopped: the books are at version 1000000000, the maximum the rules allow, so no further save can commit. Export your books now and ask the admin/project owner to reset the data node in the Firebase console before saving again. Your changes are kept on this device, unsaved.', 'error');
      return 'failed';
    }
    // Space commits so the server updatedAt strictly increases even
    // on rapid saves (rules require > previous; same-ms would deny).
    const spacingWait = 1100 - (Date.now() - lastCommitLocalAt);
    if (lastCommitLocalAt && spacingWait > 0)
      await new Promise(r => setTimeout(r, spacingWait));
    let result;
    try {
      result = await ref.transaction(current => {
        const cv = current ? verOf(current) : 0;
        if (cv !== base) return; // abort: cloud moved since we last saw it
        if (!current && base !== 0) return; // doc vanished under us
        // fp binds meta/audit/history to this exact content in rules.
        return { ...snapshot, version: base + 1, versionKey: mmKeyForVersion(base + 1),
          fp: snapPrint, updatedAt: SV() };
      });
    } catch (e) {
      if (isPermissionDenied(e) && !retried && cur) {
        try {
          if (typeof cur.getIdToken === 'function') await cur.getIdToken(true);
          if (!auth.currentUser || auth.currentUser.uid !== cur.uid) return 'skipped';
          // Rules may have denied because the previous version has no
          // snapshot yet (legacy migration / earlier snapshot failure):
          // snapshot the current cloud doc, then retry once — ONLY if
          // that snapshot actually landed. Cycle-3 rules bind snapshot
          // creation to the author/admin, so for another member's
          // version ensureSnapshot legitimately fails; blind-retrying
          // the transaction would just hit the same denial and report
          // a generic failure. Hold as snapshot-pending instead.
          let snapshotAttempted = false, snapshotOk = false, heldDoc = null;
          try {
            const currentDoc = (await ref.once('value')).val();
            if (currentDoc && verOf(currentDoc) === base) {
              snapshotAttempted = true; heldDoc = currentDoc;
              snapshotOk = await ensureSnapshot(currentDoc, 'save');
            }
          } catch (e3) { snapshotOk = false; }
          if (mmPermissionRetryOutcome(snapshotAttempted, snapshotOk) === 'snapshot-held') {
            if (heldDoc) snapshotPending = { version: base, action: 'save', doc: heldDoc, fp: null };
            window.mmDirty = true;
            toast('Cloud saving is paused: the backup snapshot of version ' + base +
              ' could not be written, so overwriting it could lose that version. ' +
              (heldDoc && !mmCanSnapshotSlot(cur.uid, heldDoc.by, canRestore())
                ? 'Only that version\'s author or the admin can snapshot it — ask the author to sign in and save, or the admin to use History (Profile page) → Clear + re-snapshot.'
                : 'Check your connection and try again; if it persists, the admin clears + re-snapshots the slot via the History button (Profile page).') +
              ' Your changes are kept on this device, unsaved.', 'error');
            return 'snapshot-held';
          }
          // Also covers a same-millisecond updatedAt denial: wait
          // out the spacing window before the single retry.
          await new Promise(r => setTimeout(r, 1100));
          return attemptPush(depth, true);
        } catch (e2) {
          saveFailed(e2, 'Your email shows verified, but the database token may still be stale, or the previous version\'s backup/audit slot is incomplete: wait a moment and make any small edit to save again; if it keeps failing, sign out and back in, or ask the admin to check History (Profile page).');
          return 'failed';
        }
      }
      saveFailed(e); // mmDirty stays set: the edit is not lost, next save/flush retries
      return 'failed';
    }
    if (!result.committed) {
      const rv = result.snapshot && result.snapshot.val();
      if (!(rv && mmIsOwnEcho(rv, me, cur && cur.uid) && verOf(rv) === base + 1 && fpHash(rv) === snapPrint)) {
        // Conflict/kept: drop the destructive label so it cannot
        // mislabel whatever save eventually succeeds.
        auditAction = 'save'; auditActionFp = null; window.mmAuditAction = null;
        return handleConflict(rv, depth);
      }
    }
    lastCommitLocalAt = Date.now();
    const saved = (result.snapshot && result.snapshot.val()) || {};
    let committed = { ...snapshot, version: base + 1, versionKey: mmKeyForVersion(base + 1),
      fp: snapPrint,
      updatedAt: (typeof saved.updatedAt === 'number' ? saved.updatedAt : Date.now()),
      by: saved.by || (cur && cur.uid) || '' };
    // Re-read the committed doc: the transaction snapshot's
    // updatedAt is a client estimate of server time and can differ
    // from the stored value rules bind the snapshot to (live bug 2).
    try {
      const fresh = (await ref.once('value')).val();
      if (fresh && verOf(fresh) === base + 1 && fpHash(fresh) === snapPrint)
        committed = fresh;
    } catch (e) { /* ensureSnapshot aligns again before writing */ }
    setBase(base + 1, committed.updatedAt, committed.by);
    snoozedVersion = null;
    if (pendingRemote && verOf(pendingRemote) <= base + 1) pendingRemote = null;
    consumedGen = requestGen;
    // Await the snapshot+audit BEFORE clearing dirty or reporting
    // saved: a save is not done until its backup slot has landed.
    const snapOk = await ensureSnapshot(committed, act);
    auditAction = 'save'; auditActionFp = null; window.mmAuditAction = null;
    if (!snapOk) {
      snapshotPending = { version: base + 1, action: act, doc: committed, fp: snapPrint };
      window.mmDirty = true;
      persistDirty();
      toast('Your books saved as version ' + (base + 1) + ', but the backup snapshot/audit record FAILED to write. ' +
        'Saving is paused before the next overwrite until it lands — check your connection, make a small edit or reopen the app to retry, and tell the admin before destructive changes.' +
        (lastSnapshotError ? ' Detail: ' + lastSnapshotError : ''), 'error');
      mirror(snapshot, base + 1);
      return 'saved-no-snapshot';
    }
    if (canRestore()) pruneHistory(base + 1);
    // Committed + snapshot landed: any recovered dirty flag/backup is
    // an ancestor of the cloud doc now — clear it by key (live other
    // tabs excepted) even if a newer edit is already pending, so it
    // can never resurrect behind the cloud on a later reload.
    clearRecoveredDirty();
    let nowPrint = null;
    try { nowPrint = fpHash(cleanDoc()); } catch (e) {}
    if (nowPrint === snapPrint) {
      window.mmDirty = false; // clear ONLY on committed push + snapshot of exactly this state
      clearPersistedDirty(snapPrint);
      refusedMemo = null;
    } else if (!quarantineHeld()) {
      window.pushToCloud(); // edited while pushing: save the newer state too
    }
    mirror(snapshot, base + 1); // QR visitors follow the committed version (mirror itself hold-guards)
    return 'saved';
  }
  function pushNow() {
    const run = async () => {
      if (mmHoldBlocks(quarantineHeld())) { holdToast(); return 'held'; }
      if (requestGen === consumedGen && !snapshotPending) return 'skipped';
      consumedGen = requestGen;
      pushInFlight = true;
      try { return await attemptPush(0, false); }
      finally { pushInFlight = false; }
    };
    const p = pushChain.then(run, run);
    pushChain = p.catch(() => {});
    return p;
  }
  function flushPush() {
    if (!ref || isDash) return Promise.resolve();
    // Every flush trigger (visibility/beforeunload/pagehide/online/
    // logout/restore/remote) lands here AND in attemptPush: the hold
    // blocks both, dirty state survives for export/acknowledge.
    if (mmHoldBlocks(quarantineHeld())) { holdToast(); return Promise.resolve('held'); }
    if (!(window.mmDirty || pushPending || pushInFlight || snapshotPending)) return Promise.resolve();
    clearTimeout(pushTimer);
    if (pushPending) { pushPending = false; return pushNow(); }
    if (!pushInFlight) { requestGen++; return pushNow(); } // retry a failed push now
    return pushChain; // a push is already running: wait for it (logout)
  }
  window.mmMarkDirty = function () { window.mmDirty = true; persistDirty(); };
  window.pushToCloud = function () {
    if (!ref || isDash) return;
    persistDirty(); // every local save (saveSystemData -> here) records dirty+fingerprint first
    if (window.mmAuditAction) setAuditAction(window.mmAuditAction);
    if (mmHoldBlocks(quarantineHeld())) { holdToast(); return; } // no mirror of sanitized books either
    requestGen++;
    pushPending = true;
    clearTimeout(pushTimer);
    mirror();
    pushTimer = setTimeout(() => { pushPending = false; pushNow(); }, 400);
  };
  window.addEventListener('online', flushPush);
  // Flush a pending push when the tab is hidden/closed instead of losing
  // the debounce window (local cache + version arbitration cover the rest).
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushPush(); });
  window.addEventListener('beforeunload', flushPush);
  window.addEventListener('pagehide', flushPush);

  // Idempotent entry: the verify-email handler and onAuthStateChanged can both
  // call enter() for the same user; the second call must be a no-op. A different
  // uid without a reload (sign-out normally reloads) reloads for a clean state.
  async function enter(u) {
    if (enteredUid === u.uid) return;
    if (enteredUid) { location.reload(); return; }
    enteredUid = u.uid;
    try { await enterOnce(u); }
    catch (e) { enteredUid = null; throw e; } // allow retry after a failed join
  }

  async function enterOnce(u) {
    // Once per enter, before the first read/write (join + first save): if the
    // account was just verified — or deleted and recreated with the same
    // email — the cached token can still carry email_verified=false and the
    // strict rules deny everything. Force a fresh token so the database sees
    // the verified claim. Best-effort: pushToCloud also retries once on
    // PERMISSION_DENIED, so a failed refresh here must not block entry.
    const withTimeout = (p, ms) => Promise.race([p,
      new Promise((_, rej) => setTimeout(() => rej(new Error('offline-timeout')), ms))]);
    if (u.emailVerified && typeof u.getIdToken === 'function') {
      try { await withTimeout(u.getIdToken(true), 4000); } catch (e) {}
    }
    if (ED !== 'company') sessionStorage.removeItem('mm_code'); // no invite code in multi; drop any leftover
    let role = '';
    if (ED === 'company') {
      try {
        role = await withTimeout(join(u), 8000);
        try { localStorage.setItem(roleKeyFor(u.uid), role); } catch (e) {}
      } catch (e) {
        // Offline enter: a previously verified role on this device lets
        // the cached books open; rules still enforce everything server
        // side when connectivity returns. No cached role = no entry.
        const cachedRole = (() => { try { return localStorage.getItem(roleKeyFor(u.uid)); } catch (e2) { return null; } })();
        const hasCache = localStorage.getItem(BASE_STORAGE_KEYS.ENTRIES + sufFor(u.uid)) !== null;
        if (e && e.message === 'offline-timeout' && cachedRole && hasCache) role = cachedRole;
        else throw e;
      }
    }
    // Tab presence heartbeat (cross-tab dirty protection).
    const beat = () => { try { localStorage.setItem(presenceKeyFor(u.uid, me), String(Date.now())); } catch (e) {} };
    beat(); setInterval(beat, 2000);
    window.addEventListener('beforeunload', () => { try { localStorage.removeItem(presenceKeyFor(u.uid, me)); } catch (e) {} });
    sessionStorage.removeItem('mm_code');
    ref = db.ref(ED === 'company' ? 'company/data' : 'users/' + u.uid + '/data');
    bar(u, role);
    hpSeed(); hpWatch(); // honeypot: seed decoy bait if absent; admin sees trap alerts
    // QR token from a previous session: restore if still live (same
    // link keeps working and can be revoked), revoke if expired.
    if (!isDash) {
      const persistedQr = readPersistedQrToken(u.uid);
      if (persistedQr && typeof persistedQr.exp === 'number' && persistedQr.exp > Date.now()) {
        token = persistedQr.token; tokenExp = persistedQr.exp;
        window.mmSharedExpiresAt = tokenExp;
        clearTimeout(tokenTimer);
        tokenTimer = setTimeout(() => {
          if (token === persistedQr.token) { token = ''; tokenExp = 0; persistQrToken(); }
          revokeToken(persistedQr.token);
        }, Math.max(0, tokenExp - Date.now()) + 1000);
      } else if (persistedQr) {
        persistQrToken(); // token is '' here: clears the stale record
        revokeToken(persistedQr.token);
      }
      // Repeat the not-backed-up quarantine warning on every load
      // until explicitly acknowledged; re-assert the hold.
      const incomplete = quarantineIncomplete();
      if (incomplete) {
        setQuarantineHold(true);
        toast('WARNING: quarantined records from ' + (incomplete.source || 'an earlier session') +
          ' were NOT backed up on this device (' + (incomplete.dropped || '?') +
          ' record(s)). Cloud saving stays paused — export the cloud copy elsewhere, then review via the Quarantine button (Profile page) before acknowledging.',
          'error', { label: 'Review', onClick: () => window.mmReviewQuarantine() });
      }
    }

    if (isDash) { // read-only live view of the signed-in user's own books
      ref.on('value', s => {
        const d = s.val();
        if (d && adopt(d)) { setBase(verOf(d), d.updatedAt || 0, d.by || ''); applyCompanyInfoToUI(); }
        renderLiveDashboard();
      });
      $('mm-auth').style.display = 'none';
      return;
    }

    /* Edition-scoped local cache (round-2): keys are '<base>@<edition>@<uid>'
       so multi and company never share a cache on this browser/account.
       Legacy '<base>@<uid>' keys are AMBIGUOUS — they could hold either
       edition's books (possibly already polluted by cross-edition bleed) —
       so they are treated as untrusted:
         - cloud doc exists  -> legacy is ignored entirely (cloud is the
           source of truth), left untouched so the other edition can still
           be offered it / it stays recoverable; never blindly adopted.
         - cloud doc absent and no edition cache -> the user is offered an
           explicit import that NAMES this edition; declining leaves the
           legacy cache untouched and starts fresh here.
       Legacy base/stamp keys are never migrated (same ambiguity); the
       stamp is no longer read for arbitration at all. */
    const orig = { ...BASE_STORAGE_KEYS };
    Object.keys(STORAGE_KEYS).forEach(k => { STORAGE_KEYS[k] = BASE_STORAGE_KEYS[k] + sufFor(u.uid); });
    let snap = null, snapUnknown = false;
    try { snap = (await withTimeout(ref.once('value'), 8000)).val(); }
    catch (e) {
      if (e && e.message === 'offline-timeout' &&
          localStorage.getItem(STORAGE_KEYS.ENTRIES) !== null) {
        snapUnknown = true; // offline: open from cache, arbitrate on reconnect
      } else throw e;
    }
    const hasEditionCache = localStorage.getItem(STORAGE_KEYS.ENTRIES) !== null;
    const legacyKey = k => orig[k] + '@' + u.uid;
    const hasLegacyCache = localStorage.getItem(legacyKey('ENTRIES')) !== null;
    const copyKeys = keyOf => Object.keys(orig).forEach(k => {
      const v = localStorage.getItem(keyOf(k));
      if (v !== null) localStorage.setItem(STORAGE_KEYS[k], v);
    });
    if (!hasEditionCache && !snap && !snapUnknown && hasLegacyCache) {
      const where = ED === 'company' ? 'company workspace' : 'private books';
      if (confirm('Import the books saved in this browser from before the update into your ' + where + '?\n\n' +
          'That older browser cache does not say which edition it came from, so only import it here if these are your ' +
          (ED === 'company' ? 'company' : 'private') + ' books. Cancel starts fresh in this edition and leaves the old cache untouched.')) {
        copyKeys(legacyKey);
      }
    } else if (!hasEditionCache && !snap && !snapUnknown && ED === 'multi' && localStorage.getItem(orig.ENTRIES) &&
        confirm('Import the books already saved in this browser into your new account?')) {
      copyKeys(k => orig[k]);
    } else if (!hasEditionCache && snap && hasLegacyCache) {
      toast('An older browser cache from before the update was NOT imported here: it does not say which edition it belongs to, and the cloud books are the source of truth. It was left untouched.', 'info');
    }
    loadSystemData();
    /* Reload arbitration (round-3): per-tab dirty flags + post-validation
       fingerprint + dirty.base FIRST (never the shared base key alone —
       another tab may have advanced it). A dirty flag whose fingerprint
       matches neither the cache nor its per-tab backup is a CONFLICT,
       never a clean adopt: the backup (if any) is restored, otherwise
       local books stay visible and the user resolves explicitly. */
    const dirtyList = readAllPersistedDirty(u.uid);
    let localFp = null;
    try { localFp = fpHash(cleanDoc()); } catch (e) {}
    const cloudFp = snap ? fpHash(snap) : null;
    let chosenDirty = dirtyList.find(r => r.fp === localFp) || null;
    let mismatchDirty = null;
    if (!chosenDirty && dirtyList.length) {
      // Try each flag's per-tab backup: restore the first whose content
      // matches its fingerprint (another tab overwrote the shared cache).
      for (const r of dirtyList) {
        try {
          const backup = JSON.parse(localStorage.getItem('mm_dirty_doc' + sufFor(u.uid) + '@' + r.tab) || 'null');
          if (backup && fpHash(backup) === r.fp && adopt(backup)) {
            chosenDirty = r;
            localFp = r.fp;
            persistLocalCache();
            toast('Recovered unsaved changes from another tab/session on this device.', 'info');
            break;
          }
        } catch (e) {}
      }
      if (!chosenDirty) mismatchDirty = dirtyList[0];
    }
    const persistedDirty = chosenDirty || mismatchDirty;
    // Cycle-2 H2: remember exactly which foreign flag/backup this
    // arbitration acted on (plus any flag already equal to the cloud
    // doc, i.e. provably saved) so resolution clears those keys —
    // and only those keys; a live other tab's flag is never cleared.
    registerRecoveredDirty(persistedDirty);
    dirtyList.forEach(r => { if (cloudFp && r.fp === cloudFp) registerRecoveredDirty(r); });
    const localDirty = !!((chosenDirty && (!snap || localFp !== cloudFp)) || mismatchDirty);
    const snapVer = verOf(snap);
    let storedBase = null;
    // dirty.base wins over the shared base key, always.
    if (persistedDirty && typeof persistedDirty.base === 'number') storedBase = persistedDirty.base;
    if (storedBase === null) {
      try {
        const sb = localStorage.getItem(baseKeyFor(u.uid));
        if (sb !== null && sb !== '' && isFinite(Number(sb))) storedBase = Number(sb);
      } catch (e) {}
    }
    let localNewer = false, bothChanged = false;
    if (snap && localDirty && !mismatchDirty && storedBase !== null && snapVer === storedBase) localNewer = true;
    else if (snap && localDirty) bothChanged = true;
    if (snapUnknown) {
      // Offline enter from cache: base from dirty/shared, dirty preserved,
      // live listener arbitrates when the cloud answers.
      setBase(storedBase !== null ? storedBase : 0, 0, '', false);
      window.mmDirty = localDirty;
      toast('You appear to be offline — opened your books from this device. Changes save locally and sync when you reconnect.', 'info');
    } else if (snap && !localDirty) {
      if (adopt(snap)) {
        setBase(snapVer, snap.updatedAt || 0, snap.by || '');
        window.mmDirty = false;
        clearPersistedDirty(); // own tab only; other tabs keep their flags
        persistLocalCache();
      } else {
        setBase(storedBase !== null ? storedBase : 0, snap.updatedAt || 0, snap.by || '', false);
        window.mmDirty = false;
        refusedMemo = { v: snapVer, updatedAt: snap.updatedAt || 0, by: snap.by || '' };
      }
    } else if (bothChanged) {
      setBase(storedBase !== null ? storedBase : -1, snap.updatedAt || 0, snap.by || '', false);
      window.mmDirty = true;
      pendingRemote = snap;
      if (mismatchDirty) toast('Unsaved changes on this device could not be matched to the cached books, so nothing was overwritten. Resolve the conflict to choose which version wins.', 'error');
    } else if (snap && localNewer) {
      setBase(snapVer, snap.updatedAt || 0, snap.by || '');
      window.mmDirty = true;
    } else if (!snap) {
      setBase(0, 0, '');
      window.mmDirty = localDirty;
      if (!localStorage.getItem(STORAGE_KEYS.ENTRIES)) entries = [];
    }
    if (snap && mmIsLegacyDoc(snap))
      snapshotPending = { version: snapVer, action: 'save', doc: snap, fp: null }; // legacy migration snapshot before first overwrite
    applyCompanyInfoToUI();
    updateBusinessTemplateButtons();
    $('entry-date').value = (typeof localToday === 'function') ? localToday() : new Date().toISOString().slice(0, 10);
    initJournalFormLines();
    refreshAllViews();
    $('qr-url-input').value = getDefaultDashboardUrl();
    applyReadOnlyDashboardMode();
    // Provably-phantom persisted hold (old entriesEmpty bug) clears
    // itself against the cloud doc just read; a real quarantine,
    // incomplete backup, or mismatched books leave it held.
    if (snap && !snapUnknown) tryAutoClearPhantomQuarantine(snap);
    if ((!snap && !snapUnknown) || localNewer) saveSystemData(); // push local edits that never reached the cloud (refresh/airplane mid-save)

    // Live updates from the same account on another device, or colleagues.
    // processRemote compares version/updatedAt/by (incl. the first event)
    // and defers adoption while local edits are unsaved.
    // Cross-tab sync: another tab saved/adopted -> if this tab is clean,
    // reload the shared cache so both tabs show the same books; if this
    // tab is dirty, warn and keep editing (version check arbitrates).
    const onOtherTab = () => {
      if (isDirty()) { toast('Another Money Mind tab changed the books. Your unsaved changes here are kept; saving will ask if there is a conflict.', 'info'); return; }
      loadSystemData();
      if (typeof applyCompanyInfoToUI === 'function') applyCompanyInfoToUI();
      if (typeof refreshAllViews === 'function') refreshAllViews();
    };
    window.addEventListener('storage', e => {
      if (!e.key || e.key.includes(me)) return;
      if (e.key === quarantineHoldKeyFor(u.uid)) {
        // Hold set/cleared in another tab: mirror it here immediately.
        window.mmQuarantineHold = e.newValue === '1';
        updateQuarantineBtn();
        if (window.mmQuarantineHold) holdToast();
        return;
      }
      if (Object.values(STORAGE_KEYS).includes(e.key) || e.key.startsWith(dirtyPrefixFor(u.uid))) onOtherTab();
    });
    if (bc) bc.onmessage = e => { if (e.data && e.data.tab !== me) onOtherTab(); };
    ref.on('value', s => processRemote(s.val()));
    if (bothChanged) setTimeout(() => { if (pendingRemote === snap) queueConflict(snap); }, 0);
    $('mm-auth').style.display = 'none';
  }

  function dash() { // public read-only view: only the link's token is needed, no login
    const params = new URLSearchParams(location.hash.slice(1));
    const tok = (params.get('d') || '').replace(/[^a-z0-9]/g, '');
    const expectOwner = (params.get('o') || '').replace(/[^A-Za-z0-9_-]/g, '');
    const r = db.ref('shared/' + tok);
    let timer = null;
    const lock = () => { r.off(); clearInterval(timer); lockDashboard(); };
    if (!/^[a-z0-9]{24}$/.test(tok)) return lock();
    // Tombstoned token = revoked/expired for good: lock even if a node
    // somehow reappears under the same token.
    db.ref('sharedTombstones/' + tok).on('value', s => { if (s.exists()) lock(); }, () => {});
    r.on('value', s => {
      const d = s.val();
      if (!d || Date.now() > d.expiresAt) return lock();
      if (expectOwner && d.owner !== expectOwner) return lock(); // spoofed revival under another owner
      clearInterval(timer);
      timer = setInterval(() => { if (Date.now() > d.expiresAt) lock(); }, 1000);
      if (adopt(d)) setBase(verOf(d), d.updatedAt || 0, d.by || '');
      applyCompanyInfoToUI(); renderLiveDashboard();
    }, lock);
  }

  // Enter failure must NEVER silently sign out: that turned any read/join
  // denial (e.g. stale email_verified token on a recreated account) into an
  // unexplained sign-in loop. Stay signed in, show the real code + message,
  // and let the user retry (fresh token) or log out by choice.
  function enterError(u, e) {
    console.error('Money Mind enter failed', e);
    failedUid = u.uid;
    enteredUid = null;
    view(`<div class="mm-auth-split"><aside class="mm-auth-aside mm-ruled-dark"><svg class="mm-mark mm-mark-lg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg><div class="mm-auth-word">Money Mind</div><div class="mm-auth-est">Ledger \u00b7 Est. 2026</div><p class="mm-auth-line">Every debit has its credit.<br>Every book, balanced.</p><div class="mm-auth-folio">Dr&nbsp;&nbsp;\u00b7&nbsp;&nbsp;Cr</div></aside>
    <div class="mm-auth-card space-y-3">
      <div class="mm-auth-lockup"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg><div><div class="mm-auth-lockup-word">Money Mind</div><div class="eyebrow">Signed in</div></div></div>
      <h2 class="mm-auth-title">Couldn't load your books</h2>
      <p class="mm-auth-sub">You are signed in as <b id="mm-ee"></b>, but loading your books failed. You have NOT been signed out and no data was changed. This can happen right after verifying or recreating an account, while the login token still carries old claims. Retry usually fixes it.</p>
      <div id="mm-em" class="text-xs font-bold text-rose-600" role="alert"></div>
      <button id="mm-retry" class="mm-auth-btn">Retry</button>
      <button id="mm-eo" class="mm-auth-link">Log out</button>
    </div></div>`);
    $('mm-ee').textContent = u.email || '';
    const code = e && e.code ? '[' + e.code + '] ' : '';
    $('mm-em').textContent = code + ((e && e.message) || String(e) || 'Access denied.');
    $('mm-eo').onclick = async () => { wipe(); await auth.signOut(); location.reload(); };
    $('mm-retry').onclick = async () => {
      const b = $('mm-retry'); b.disabled = true; b.textContent = 'Retrying...';
      failedUid = null; enteredUid = null; // reset guard so enter() runs again
      try { if (typeof u.getIdToken === 'function') await u.getIdToken(true); } catch (e2) {}
      view('<div class="mm-loading"><div>Loading your books</div><div class="mm-loading-bar"></div></div>');
      try { await enter(u); } catch (e3) { enterError(u, e3); }
    };
  }

  function verifyView(u) {
    view(`<div class="mm-auth-split"><aside class="mm-auth-aside mm-ruled-dark"><svg class="mm-mark mm-mark-lg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg><div class="mm-auth-word">Money Mind</div><div class="mm-auth-est">Ledger · Est. 2026</div><p class="mm-auth-line">Every debit has its credit.<br>Every book, balanced.</p><div class="mm-auth-folio">Dr&nbsp;&nbsp;·&nbsp;&nbsp;Cr</div></aside>
    <div class="mm-auth-card space-y-3">
      <div class="mm-auth-lockup"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg><div><div class="mm-auth-lockup-word">Money Mind</div><div class="eyebrow">One more step</div></div></div>
      <h2 class="mm-auth-title">Verify your email</h2>
      <p class="mm-auth-sub">We sent a verification link to <b id="mm-ve"></b>. Click it, then come back here. Check spam too.</p>
      <div id="mm-m" class="text-xs font-bold text-rose-600"></div>
      <button id="mm-v" class="mm-auth-btn">I verified - continue</button>
      <button id="mm-vr" class="mm-auth-btn-ghost">Resend verification email</button>
      <button id="mm-vo" class="mm-auth-link">Log out</button>
    </div></div>`);
    $('mm-ve').textContent = u.email;
    const msg = (t, ok) => { $('mm-m').className = 'text-xs font-bold ' + (ok ? 'text-pine-600' : 'text-rose-600'); $('mm-m').textContent = t; };
    const send = () => u.sendEmailVerification()
      .then(() => msg('Verification email sent to ' + u.email, true))
      .catch(e => msg(e.code === 'auth/too-many-requests' ? 'Too many emails sent - wait a bit, then resend.' : e.message));
    send();
    $('mm-vr').onclick = send;
    $('mm-vo').onclick = async () => { wipe(); await auth.signOut(); location.reload(); };
    $('mm-v').onclick = async () => {
      await u.reload();
      if (!u.emailVerified) { msg('Not verified yet - click the link in the email first.'); return; }
      await u.getIdToken(true); // refresh token so the database sees email_verified
      view('<div class="mm-loading"><svg class="mm-mark mm-mark-pulse" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg><div>Loading your books</div><div class="mm-loading-bar"></div></div>');
      try { await enter(u); } catch (e) { enterError(u, e); }
    };
  }

  if (isDash) return dash();
  auth.onAuthStateChanged(async u => {
    if (!u) { if (!failedUid) login(); return; }
    if (failedUid === u.uid) return; // error view is up; token refresh must not loop/overwrite it
    if (enteredUid === u.uid) return; // already in; don't flash loading over the app
    if (!u.emailVerified) { verifyView(u); return; }
    view('<div class="mm-loading"><svg class="mm-mark mm-mark-pulse" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg><div>Loading your books</div><div class="mm-loading-bar"></div></div>');
    try { await enter(u); } catch (e) { enterError(u, e); }
  });
})();

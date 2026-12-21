/* Money Mind - login + protected cloud sync.
   Edition comes from data-edition on the <script> tag: "multi" (every user has private books)
   or "company" (one shared workspace for one company's staff).
   v3 hardening (audit 2026-12-21): version-checked writes, dirty-flag defer,
   server timestamps, validated adopt, expiring invite codes.
   Round-2: edition-scoped keys, dirty+fingerprint arbitration, refused
   adopt never advances base. Round-3: history snapshots + append-only
   audit, per-tab dirty/backup (cross-tab safe), quarantine hold, QR
   tombstones + same-token updates, offline enter from cache. */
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
  let auditAction = 'save'; // app sets window.mmAuditAction for destructive/restore saves
  const newCode = () => [...crypto.getRandomValues(new Uint8Array(10))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  const SV = () => firebase.database.ServerValue.TIMESTAMP; // server clock, never the device clock
  const verOf = d => (d && typeof d.version === 'number' && isFinite(d.version)) ? Math.floor(d.version) : 0; // legacy doc = 0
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
  const roleKeyFor = uid => 'mm_role' + sufFor(uid);
  const isLiveTab = (uid, tab) => {
    if (!tab || tab === me) return false;
    try { const t = Number(localStorage.getItem(presenceKeyFor(uid, tab))); return t > 0 && Date.now() - t < 7000; }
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
    const b = $('mm-quar');
    if (b) b.classList.toggle('hidden', !window.mmQuarantineHold);
  }
  function holdQuarantine(raw, dropped, source) {
    if (isDash || !enteredUid || !dropped) return;
    window.mmQuarantineHold = true;
    try {
      const payload = JSON.stringify({ at: Date.now(), source, dropped, raw });
      if (payload.length < 2000000) localStorage.setItem(quarantineKeyFor(enteredUid), payload);
    } catch (e) {}
    updateQuarantineBtn();
    toast(dropped + ' invalid record(s) were quarantined (' + source + '). Cloud saving is paused so they are not permanently deleted. Export the backup or acknowledge to resume saving.',
      'error', { label: 'Review', onClick: () => window.mmReviewQuarantine() });
  }
  window.mmExportQuarantine = function () {
    try {
      const raw = enteredUid && localStorage.getItem(quarantineKeyFor(enteredUid));
      if (!raw) { toast('No quarantine backup on this device.', 'info'); return false; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
      a.download = 'money-mind-quarantine-backup.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      return true;
    } catch (e) { toast('Quarantine export failed: ' + ((e && e.message) || e), 'error'); return false; }
  };
  window.mmReviewQuarantine = function () {
    if (confirm('Quarantined records are preserved in a local backup and cloud saving is paused.\n\nOK = Export the backup file now.\nCancel = Choose whether to acknowledge and resume saving.')) {
      window.mmExportQuarantine();
      return;
    }
    if (confirm('Acknowledge the quarantine and resume cloud saving?\n\nThe next save will overwrite the cloud books with the cleaned books (quarantined records stay only in the local backup). Cancel keeps saving paused.')) {
      window.mmQuarantineHold = false;
      updateQuarantineBtn();
      toast('Quarantine acknowledged. Cloud saving resumed; local backup kept on this device.', 'info');
      if (typeof window.pushToCloud === 'function') window.pushToCloud();
    }
  };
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
    const type = BIZ_TYPES.includes(d.businessType) ? d.businessType : 'trading';
    const cur = validateBook({ companyInfo: d.companyInfo, accounts: d.accounts, entries: d.entries, entriesEmpty: d.entriesEmpty });
    dropped += cur.dropped || 0;
    const out = { businessType: type,
      companyInfo: cur.book ? cur.book.companyInfo : { name: '', tagline: '' },
      accounts: cur.book ? cur.book.accounts : [],
      entries: cur.book ? cur.book.entries : [],
      books: {}, by: d.by || '', device: d.device || me };
    const badTypes = [];
    const rawBooks = (d.books && typeof d.books === 'object' && !Array.isArray(d.books)) ? d.books : {};
    Object.keys(rawBooks).forEach(k => {
      if (!BIZ_TYPES.includes(k)) { dropped++; return; }
      if (k === type) return; // top level is authoritative for current type
      const r = validateBook(rawBooks[k]);
      dropped += r.dropped || 0;
      if (!r.book || !r.book.accounts.length) { badTypes.push(k); return; }
      out.books[k] = r.book;
    });
    if (out.accounts.length) out.books[type] = { companyInfo: out.companyInfo, accounts: out.accounts, entries: out.entries };
    const flagEmpty = b => {
      if (!b || typeof b !== 'object') return;
      if (!Array.isArray(b.entries) || !b.entries.length) { delete b.entries; b.entriesEmpty = true; }
      else delete b.entriesEmpty;
    };
    flagEmpty(out);
    Object.values(out.books).forEach(flagEmpty);
    return { doc: out, dropped, badTypes };
  }
  let otherTypeMemo = '';
  const cleanDoc = () => {
    const raw = rawDoc();
    const { doc, dropped, badTypes } = canonicalDoc(raw);
    if (badTypes.length && !isDash && enteredUid) {
      const memo = badTypes.join(',') + ':' + dropped;
      if (memo !== otherTypeMemo) {
        otherTypeMemo = memo;
        holdQuarantine(raw.books, dropped || badTypes.length, 'damaged ' + badTypes.join('/') + ' books');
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
  function clearPersistedDirty(onlyFp) {
    if (!enteredUid) return;
    try {
      const own = readAllPersistedDirty(enteredUid).filter(r => r.tab === me || !r.tab);
      own.forEach(r => {
        if (onlyFp && r.fp !== onlyFp) return;
        localStorage.removeItem(r.key);
        localStorage.removeItem(dirtyDocKeyFor(enteredUid));
      });
      broadcast({ type: 'clean' });
    } catch (e) {}
  }
  // QR mirror: serialized, same token for edits (viewers are never kicked
  // by an edit/keystroke), spaced so server updatedAt strictly increases.
  let mirrorChain = Promise.resolve(), lastMirrorAt = 0;
  const mirror = (sourceDoc, version) => {
    const run = async () => {
      if (!(token && Date.now() < tokenExp)) return false;
      if (!auth || !auth.currentUser) return false;
      const wait = 1100 - (Date.now() - lastMirrorAt);
      if (lastMirrorAt && wait > 0) await new Promise(r => setTimeout(r, wait));
      let shared;
      try {
        const { books, ...rest } = sourceDoc || cleanDoc();
        shared = { ...rest, version: version != null ? version : (baseVersion || 0),
          updatedAt: SV(), owner: auth.currentUser.uid, expiresAt: tokenExp };
        if (docTooBig(shared)) { mirrorFailed(new Error('books too large for live QR view')); return false; }
      } catch (e) { mirrorFailed(e); return false; }
      lastMirrorAt = Date.now();
      return db.ref('shared/' + token).set(shared)
        .then(() => { mirrorFailing = false; return true; })
        .catch(e => { mirrorFailed(e); return false; });
    };
    const p = mirrorChain.then(run, run);
    mirrorChain = p.catch(() => false);
    return p;
  };
  function mirrorFailed(e) {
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
    if (!t || !auth || !auth.currentUser) return;
    try {
      await db.ref('sharedTombstones/' + t).set({ owner: auth.currentUser.uid, at: SV(), expiresAt: tokenExp || Date.now() });
    } catch (e) { /* already tombstoned / node gone: delete below still runs */ }
    try { await db.ref('shared/' + t).remove(); } catch (e) {}
  }
  window.mmRevokeShared = async () => { const t = token; token = ''; tokenExp = 0; clearTimeout(tokenTimer); await revokeToken(t); };
  let qrChain = Promise.resolve();
  if (typeof encodeQrSnapshot === 'function') window.encodeQrSnapshot = () => {
    const run = async () => {
      // Reuse the live token: reopening the dialog / editing / typing in
      // the URL field updates the SAME shared node, scanned phones stay.
      if (token && Date.now() < tokenExp) {
        const ok = await mirror();
        if (ok) { window.mmSharedOwner = auth.currentUser.uid; return token; }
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
      clearTimeout(tokenTimer);
      tokenTimer = setTimeout(() => { if (token === t) { token = ''; tokenExp = 0; } revokeToken(t); },
        Math.max(0, tokenExp - Date.now()) + 1000);
      const ok = await mirror();
      if (!ok) {
        token = ''; tokenExp = 0; clearTimeout(tokenTimer);
        toast('QR could not be created because the live view failed to save. Check your connection and try again.', 'error');
        return '';
      }
      if (old && old !== t) revokeToken(old);
      window.mmSharedOwner = auth.currentUser.uid;
      auditWrite('qr-create', baseVersion);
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
    view(`<div class="mm-auth-split"><aside class="mm-auth-aside mm-ruled-dark"><svg class="mm-mark mm-mark-lg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#0E5B45"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#B98A2F"/></svg><div class="mm-auth-word">Money Mind</div><div class="mm-auth-est">Ledger · Est. 2026</div><p class="mm-auth-line">Every debit has its credit.<br>Every book, balanced.</p><div class="mm-auth-folio">Dr&nbsp;&nbsp;·&nbsp;&nbsp;Cr</div></aside>
    <form id="mm-f" class="mm-auth-card space-y-3">
      <div class="mm-auth-lockup"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#0E5B45"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#B98A2F"/></svg><div><div class="mm-auth-lockup-word">Money Mind</div><div class="eyebrow">Ledger · Est. 2026</div></div></div>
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

  /* ===== History snapshots + append-only audit (round-3) =====
     Every committed save writes a full snapshot (history/<id>) + meta
     (historyMeta/<id>) + an audit record (audit/<id>: who/when/action/
     version) in one multi-path update. Rules: history/meta create-only
     for members, delete admin/owner-only (prune to last 20); audit
     create-only own-uid, NO update/delete for anyone, admin/owner read.
     A destructive member write is therefore always recoverable by the
     admin restoring the previous snapshot as a new version. */
  const histBase = () => ED === 'company' ? 'company' : 'users/' + enteredUid;
  const canRestore = () => ED !== 'company' || myRole === 'admin';
  function auditWrite(action, version, detail) {
    if (isDash || !enteredUid || !auth || !auth.currentUser) return Promise.resolve(false);
    const id = db.ref(histBase() + '/audit').push().key;
    const rec = { action, by: auth.currentUser.uid, at: SV(), version: version || 0 };
    if (detail) rec.detail = String(detail).slice(0, 200);
    return db.ref(histBase() + '/audit/' + id).set(rec).then(() => true).catch(() => false);
  }
  async function writeHistoryAudit(committed, action) {
    if (isDash || !enteredUid || !auth || !auth.currentUser) return;
    try {
      const base = histBase();
      const hid = db.ref(base + '/history').push().key;
      const aid = db.ref(base + '/audit').push().key;
      const updates = {};
      updates[base + '/history/' + hid] = { ...committed, savedAt: SV() };
      updates[base + '/historyMeta/' + hid] = {
        version: committed.version, by: auth.currentUser.uid, at: SV(), action,
        accounts: arr(committed.accounts).length,
        entries: committed.entriesEmpty ? 0 : arr(committed.entries).length };
      updates[base + '/audit/' + aid] = { action, by: auth.currentUser.uid, at: SV(), version: committed.version };
      await db.ref().update(updates);
      if (canRestore()) pruneHistory(committed.version);
    } catch (e) {
      console.error('Money Mind history/audit write failed', e);
      toast('Your books saved, but the backup snapshot/audit record failed to write. Tell the admin before making destructive changes.', 'error');
    }
  }
  async function pruneHistory(currentVersion) {
    try {
      const base = histBase();
      const meta = (await db.ref(base + '/historyMeta').once('value')).val() || {};
      const rows = Object.entries(meta).sort((a, b) => (b[1].version || 0) - (a[1].version || 0));
      const updates = {};
      rows.slice(20).forEach(([id]) => { updates[base + '/history/' + id] = null; updates[base + '/historyMeta/' + id] = null; });
      if (Object.keys(updates).length) await db.ref().update(updates);
    } catch (e) { /* prune is best-effort; snapshots remain */ }
  }
  async function restoreSnapshot(id, version) {
    if (!canRestore()) { toast('Only the admin can restore a backup snapshot.', 'error'); return; }
    if (!confirm('Restore the backup snapshot of version ' + version + '?\n\nIt becomes the current books and saves as a NEW version (the current books stay in history, so this is reversible).')) return;
    try {
      const snap = (await db.ref(histBase() + '/history/' + id).once('value')).val();
      if (!snap) { toast('That snapshot no longer exists.', 'error'); return; }
      if (!adopt(snap)) { toast('That snapshot was empty or invalid and was NOT restored.', 'error'); return; }
      persistLocalCache();
      if (typeof applyCompanyInfoToUI === 'function') applyCompanyInfoToUI();
      if (typeof updateBusinessTemplateButtons === 'function') updateBusinessTemplateButtons();
      if (typeof refreshAllViews === 'function') refreshAllViews();
      if (typeof window.mmRebuildJournal === 'function') window.mmRebuildJournal();
      window.mmDirty = true;
      auditAction = 'restore';
      persistDirty();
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
    panel.textContent = 'Loading history…';
    try {
      const base = histBase();
      const [metaSnap, auditSnap] = await Promise.all([
        db.ref(base + '/historyMeta').once('value'),
        db.ref(base + '/audit').orderByChild('at').limitToLast(20).once('value').catch(() => null)
      ]);
      const meta = metaSnap.val() || {};
      const rows = Object.entries(meta).sort((a, b) => (b[1].version || 0) - (a[1].version || 0));
      panel.textContent = '';
      const title = document.createElement('strong');
      title.textContent = 'Backup snapshots (last ' + rows.length + ')';
      panel.appendChild(title);
      if (!rows.length) {
        const d = document.createElement('div');
        d.textContent = 'No snapshots yet — one is written on every cloud save from now on.';
        panel.appendChild(d);
      }
      rows.forEach(([id, m]) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:8px';
        const who = document.createElement('span');
        who.style.cssText = 'flex:1;word-break:break-all';
        who.textContent = 'v' + m.version + ' · ' + (m.action || 'save') + ' · ' +
          (m.entries || 0) + ' entries' + (m.at ? ' · ' + new Date(m.at).toLocaleString() : '');
        row.appendChild(who);
        const rb = document.createElement('button');
        rb.textContent = 'Restore';
        rb.style.cssText = 'background:#fff;color:#064e3b;border:0;border-radius:999px;padding:4px 12px;font-weight:700;cursor:pointer';
        rb.onclick = () => restoreSnapshot(id, m.version);
        row.appendChild(rb);
        panel.appendChild(row);
      });
      const audit = auditSnap ? (auditSnap.val() || {}) : {};
      const arows = Object.values(audit).sort((a, b) => (b.at || 0) - (a.at || 0));
      const at = document.createElement('strong');
      at.style.cssText = 'display:block;margin-top:14px';
      at.textContent = 'Audit log (recent)';
      panel.appendChild(at);
      if (!arows.length) {
        const d = document.createElement('div');
        d.textContent = 'No audit records yet.';
        panel.appendChild(d);
      }
      arows.forEach(r => {
        const d = document.createElement('div');
        d.style.cssText = 'margin-top:4px;word-break:break-all';
        d.textContent = (r.action || '?') + ' · v' + (r.version || 0) + ' · ' + (r.by || '') +
          (r.at ? ' · ' + new Date(r.at).toLocaleString() : '');
        panel.appendChild(d);
      });
    } catch (e) {
      panel.textContent = 'Could not load history: ' + ((e && e.message) || e);
    }
  }

  function bar(u, role) {
    const old = $('mm-userbar'); if (old) old.remove(); // retry after failed enter must not stack bars
    const oldPanel = $('mm-members'); if (oldPanel) oldPanel.remove();
    const oldHist = $('mm-history'); if (oldHist) oldHist.remove();
    myRole = role || ''; window.mmRole = myRole;
    const b = document.createElement('div');
    b.id = 'mm-userbar'; b.className = 'no-print';
    b.innerHTML = '<span></span><button id="mm-code" class="hidden" title="Click to copy the invite code"></button><button id="mm-copy" class="hidden" title="Copy invite code">Copy</button><button id="mm-new" class="hidden" title="Generate a new invite code" aria-label="Generate a new invite code">&#8635;</button><button id="mm-members-btn" class="hidden" title="View and remove company members">Members</button><button id="mm-history-btn" class="hidden" title="Backup snapshots, restore and audit log">History</button><button id="mm-quar" class="hidden" title="Review quarantined records">Quarantine</button><button id="mm-out">Log out</button>';
    b.firstChild.textContent = u.email + (role ? ' \u00b7 ' + role : '');
    document.body.appendChild(b);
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
        if (window.mmDirty || pendingRemote || snoozedVersion !== null || window.mmQuarantineHold) {
          if (!confirm('You have changes that are NOT saved to the cloud yet (save failed, offline, conflict unresolved, or quarantine paused saving).\n\nOK = Log out anyway and DISCARD those unsaved changes.\nCancel = Stay logged in and resolve the save first.')) {
            outBtn.disabled = false; return;
          }
        }
      } catch (e) { outBtn.disabled = false; return; }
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
            .then(() => auditWrite('invite-rotate', baseVersion))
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
            rm.onclick = () => {
              if (!confirm('Remove ' + (m.email || uid) + ' from the company workspace? They lose access to the shared books immediately, and the invite code will be rotated so they cannot rejoin with the old code.')) return;
              db.ref('company/members/' + uid).remove()
                .then(() => db.ref('company/inviteCode').set({ code: newCode(), createdAt: SV() }))
                .then(() => auditWrite('member-remove', baseVersion, uid))
                .then(() => toast('Member removed and invite code rotated. Share the new code (bottom-right) with staff who still need to join.', 'info'))
                .catch(e => toast('Member removal/invite rotation failed: ' + ((e && e.message) || e) + ' Check the member list and rotate the invite code manually.', 'error'));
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
    if (!c) throw new Error('This company workspace already exists — its admin account was created earlier, so a new account joins as staff and needs the invite code. Sign in with the original admin email to see the code (bottom-right), or enter the invite code here to join with this account.');
    try { await mem.set({ role: 'member', email: u.email, code: c, at: SV() }); }
    catch (e) { throw new Error('Invalid or expired invite code. Invite codes expire 7 days after the admin issues them — ask the admin to rotate the code (bottom-right) and send you the fresh one.'); }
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
    const ci = (raw.companyInfo && typeof raw.companyInfo === 'object')
      ? { name: str(raw.companyInfo.name, 200), tagline: str(raw.companyInfo.tagline, 400) }
      : (dropped++, { name: str(typeof companyInfo !== 'undefined' && companyInfo.name, 200), tagline: '' });
    const seen = new Set();
    const accs = [];
    arr(raw.accounts).forEach(a => {
      if (!a || typeof a !== 'object' || !str(a.code, 32) || !str(a.name, 200) || seen.has(str(a.code, 32))) { dropped++; return; }
      seen.add(str(a.code, 32));
      accs.push({ code: str(a.code, 32), name: str(a.name, 200),
        category: ['Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'].includes(a.category) ? a.category : 'Assets',
        subCategory: str(a.subCategory, 80),
        normalBalance: a.normalBalance === 'Credit' ? 'Credit' : 'Debit',
        statement: a.statement === 'Income Statement' ? 'Income Statement' : 'Balance Sheet' });
    });
    const ents = [];
    arr(raw.entries).forEach(en => {
      if (!en || typeof en !== 'object') { dropped++; return; }
      const lines = [];
      arr(en.lines).forEach(l => {
        if (!l || typeof l !== 'object' || !str(l.accountCode, 32)) { dropped++; return; }
        const debit = Number(l.debit), credit = Number(l.credit);
        if (!isFinite(debit) || !isFinite(credit) || debit < 0 || credit < 0) { dropped++; return; }
        lines.push({ accountCode: str(l.accountCode, 32), debit, credit, note: str(l.note, 300) });
      });
      if (!lines.length) { dropped++; return; }
      ents.push({ id: str(en.id, 64), date: str(en.date, 32), description: str(en.description, 500), lines });
    });
    return { book: { companyInfo: ci, accounts: accs, entries: ents }, dropped, errors: [] };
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
              ? { name: str(b.companyInfo.name, 200), tagline: str(b.companyInfo.tagline, 400) }
              : { name: '', tagline: '' },
            accounts: arr(b.accounts),
            entries: arr(b.entries).map(en => ({ id: str(en && en.id, 64), date: str(en && en.date, 32),
              description: str(en && en.description, 500),
              lines: arr(en && en.lines).map(l => ({ accountCode: str(l && l.accountCode, 32),
                debit: Number(l && l.debit) || 0, credit: Number(l && l.credit) || 0, note: str(l && l.note, 300) })) }))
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
    const newType = BIZ_TYPES.includes(d.businessType) ? d.businessType
      : (dropped++, BIZ_TYPES.includes(businessType) ? businessType : 'trading');
    const current = validateBook({ companyInfo: d.companyInfo, accounts: d.accounts, entries: d.entries });
    dropped += current.dropped || 0;
    if (!current.book) {
      toast('The saved books were invalid and were NOT loaded (' + dropped +
        ' bad record(s) quarantined). Your current books were kept.', 'error');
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
      toast('The saved books were empty and were NOT loaded. Your current books were kept.', 'error');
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
        if (!BIZ_TYPES.includes(k)) { dropped++; return; } // unknown type: quarantine
        if (k === newType) return; // current type already validated from the top level (authoritative)
        const r = validateBook(rawBooks[k]);
        dropped += r.dropped || 0;
        if (!r.book) { dropped++; return; } // invalid type: preserve the local one
        // Empty-guard EVERY type: a mentioned-but-empty type must not wipe
        // the local type (and an empty book stored for an unvisited type
        // bricks switching/saving). Preserve local / store nothing, count it.
        if (!r.book.accounts.length && !r.book.entries.length) { dropped++; return; }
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
      toast(dropped + ' invalid record(s) from the cloud were quarantined and not loaded.', 'error');
      holdQuarantine(d, dropped, 'cloud books'); // preserve raw + pause saving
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
    if (d.device === me) return;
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
    const force = confirm('Force overwrite?\n\n' +
      'OK = Overwrite the newer saved version with your local books. Their changes will be lost.\n' +
      'Cancel = Keep both for now: your changes stay on this device, unsaved, until you resolve this.');
    if (force) {
      auditAction = 'force-overwrite';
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
  async function attemptPush(depth, retried) {
    // Never write through a ref opened for a previous account (deleted /
    // switched user in the same page): enter() reloads on uid change.
    const cur = auth && auth.currentUser;
    if (cur && enteredUid && cur.uid !== enteredUid) return 'skipped';
    let snapshot;
    try { snapshot = cleanDoc(); }
    catch (e) { saveFailed(e); return 'failed'; }
    if (docTooBig(snapshot)) {
      toast('Books are too large to save to the cloud safely (over 4.5 MB). Export/archive old entries; your changes are kept on this device, unsaved.', 'error');
      return 'failed';
    }
    const snapPrint = fpHash(snapshot);
    const base = baseVersion || 0;
    let result;
    try {
      result = await ref.transaction(current => {
        const cv = current ? verOf(current) : 0;
        if (cv !== base) return; // abort: cloud moved since we last saw it
        if (!current && base !== 0) return; // doc vanished under us
        return { ...snapshot, version: base + 1, updatedAt: SV() };
      });
    } catch (e) {
      if (isPermissionDenied(e) && !retried && cur && typeof cur.getIdToken === 'function') {
        try {
          await cur.getIdToken(true); // pick up email_verified / fresh claims
          if (!auth.currentUser || auth.currentUser.uid !== cur.uid) return 'skipped';
          return attemptPush(depth, true); // rebuilt payload, latest edits
        } catch (e2) {
          saveFailed(e2, 'Your email shows verified, but the database token may still be stale: wait a moment and make any small edit to save again; if it keeps failing, sign out and back in.');
          return 'failed';
        }
      }
      saveFailed(e); // mmDirty stays set: the edit is not lost, next save/flush retries
      return 'failed';
    }
    if (!result.committed) {
      const rv = result.snapshot && result.snapshot.val();
      // Our own already-committed doc (e.g. a retry after the first attempt
      // actually landed): that is a save, not a conflict.
      // Own-commit only if content matches exactly what we tried to
      // write — a newer edit made during the ambiguous commit must not
      // be cleared as if saved.
      if (!(rv && rv.device === me && verOf(rv) === base + 1 && fpHash(rv) === snapPrint)) return handleConflict(rv, depth);
    }
    const saved = (result.snapshot && result.snapshot.val()) || {};
    setBase(base + 1, saved.updatedAt || Date.now(), saved.by || (cur && cur.uid) || '');
    snoozedVersion = null;
    if (pendingRemote && verOf(pendingRemote) <= base + 1) pendingRemote = null;
    consumedGen = requestGen;
    let nowPrint = null;
    try { nowPrint = fpHash(cleanDoc()); } catch (e) {}
    if (nowPrint === snapPrint) {
      window.mmDirty = false; // clear ONLY on committed push of exactly this state
      clearPersistedDirty(snapPrint);
      refusedMemo = null;
    } else {
      window.pushToCloud(); // edited while pushing: save the newer state too
    }
    mirror(snapshot, base + 1); // QR visitors follow the committed version
    const act = window.mmAuditAction || auditAction;
    window.mmAuditAction = null; auditAction = 'save';
    writeHistoryAudit({ ...snapshot, version: base + 1, updatedAt: saved.updatedAt || Date.now() }, act);
    return 'saved';
  }
  function pushNow() {
    const run = async () => {
      if (requestGen === consumedGen) return 'skipped'; // already saved / resolved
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
    if (!(window.mmDirty || pushPending || pushInFlight)) return Promise.resolve();
    clearTimeout(pushTimer);
    if (pushPending) { pushPending = false; return pushNow(); }
    if (!pushInFlight) { requestGen++; return pushNow(); } // retry a failed push now
    return pushChain; // a push is already running: wait for it (logout)
  }
  window.mmMarkDirty = function () { window.mmDirty = true; persistDirty(); };
  window.pushToCloud = function () {
    if (!ref || isDash) return;
    persistDirty(); // every local save (saveSystemData -> here) records dirty+fingerprint first
    if (window.mmQuarantineHold) {
      toast('Cloud saving is paused by the quarantine hold. Review the quarantined records (Quarantine button, bottom-right) to resume.', 'error');
      mirror();
      return;
    }
    requestGen++;
    pushPending = true;
    clearTimeout(pushTimer);
    // Mirror to QR visitors independently of the main push: if the push
    // fails or conflicts, visitors still follow edits/type switches, and
    // adoptRemote re-mirrors if the user reloads the latest version.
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
    applyCompanyInfoToUI();
    updateBusinessTemplateButtons();
    $('entry-date').value = (typeof localToday === 'function') ? localToday() : new Date().toISOString().slice(0, 10);
    initJournalFormLines();
    refreshAllViews();
    $('qr-url-input').value = getDefaultDashboardUrl();
    applyReadOnlyDashboardMode();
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
    if (!tok) return lock();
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
    view(`<div class="mm-auth-split"><aside class="mm-auth-aside mm-ruled-dark"><svg class="mm-mark mm-mark-lg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#0E5B45"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#B98A2F"/></svg><div class="mm-auth-word">Money Mind</div><div class="mm-auth-est">Ledger \u00b7 Est. 2026</div><p class="mm-auth-line">Every debit has its credit.<br>Every book, balanced.</p><div class="mm-auth-folio">Dr&nbsp;&nbsp;\u00b7&nbsp;&nbsp;Cr</div></aside>
    <div class="mm-auth-card space-y-3">
      <div class="mm-auth-lockup"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#0E5B45"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#B98A2F"/></svg><div><div class="mm-auth-lockup-word">Money Mind</div><div class="eyebrow">Signed in</div></div></div>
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
    view(`<div class="mm-auth-split"><aside class="mm-auth-aside mm-ruled-dark"><svg class="mm-mark mm-mark-lg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#0E5B45"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#B98A2F"/></svg><div class="mm-auth-word">Money Mind</div><div class="mm-auth-est">Ledger · Est. 2026</div><p class="mm-auth-line">Every debit has its credit.<br>Every book, balanced.</p><div class="mm-auth-folio">Dr&nbsp;&nbsp;·&nbsp;&nbsp;Cr</div></aside>
    <div class="mm-auth-card space-y-3">
      <div class="mm-auth-lockup"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#0E5B45"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#B98A2F"/></svg><div><div class="mm-auth-lockup-word">Money Mind</div><div class="eyebrow">One more step</div></div></div>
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
      view('<div class="mm-loading"><svg class="mm-mark mm-mark-pulse" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#0E5B45"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#B98A2F"/></svg><div>Loading your books</div><div class="mm-loading-bar"></div></div>');
      try { await enter(u); } catch (e) { enterError(u, e); }
    };
  }

  if (isDash) return dash();
  auth.onAuthStateChanged(async u => {
    if (!u) { if (!failedUid) login(); return; }
    if (failedUid === u.uid) return; // error view is up; token refresh must not loop/overwrite it
    if (enteredUid === u.uid) return; // already in; don't flash loading over the app
    if (!u.emailVerified) { verifyView(u); return; }
    view('<div class="mm-loading"><svg class="mm-mark mm-mark-pulse" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#0E5B45"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#B98A2F"/></svg><div>Loading your books</div><div class="mm-loading-bar"></div></div>');
    try { await enter(u); } catch (e) { enterError(u, e); }
  });
})();

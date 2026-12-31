/* Money Mind v2.1 — motion & shell behaviour.
   Pure presentation: sliding indicators (sidebar / mobile glass dock /
   segmented control / visitor toggle), glass action sheet, offline
   banner, KPI count-up, sensible defaults. No accounting/auth logic. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var TITLES = {
    dashboard: ['Dashboard', 'Executive summary & financial performance'],
    journal: ['General Journal', 'Record and review double-entry vouchers'],
    ledger: ['General Ledger', 'Account statements with running balances'],
    trial: ['Trial Balance', 'Totals & net balances, verified equal'],
    income: ['Income Statement', 'Profit & loss for the period'],
    balance: ['Balance Sheet', 'Statement of financial position'],
    accounts: ['Chart of Accounts', 'Every account in the books'],
    profile: ['Profile & Security', 'Your account, password and workspace controls']
  };

  /* Stretchy pill: overshoot scale along travel axis, then snap.
     CSS transition on transform keeps it interruptible mid-flight. */
  var pillState = {};
  function stretchPill(ind, key, axis, pos) {
    var prev = pillState[key];
    pillState[key] = pos;
    var dist = prev == null ? 0 : Math.abs(pos - prev);
    var stretch = reduced ? 1 : 1 + Math.min(0.35, dist / 420);
    var base = axis === 'x' ? 'translateX(' + pos + 'px)' : 'translateY(' + pos + 'px)';
    var scale = axis === 'x' ? ' scaleX(' + stretch + ')' : ' scaleY(' + stretch + ')';
    ind.style.transformOrigin = axis === 'x' ? 'left center' : 'center top';
    ind.style.transform = base + scale;
    if (stretch > 1) {
      clearTimeout(ind._mmSnap);
      ind._mmSnap = setTimeout(function () { ind.style.transform = base; }, 180);
    }
  }

  /* ---------- Nav indicator: vertical sidebar / horizontal dock ---------- */
  function moveIndicator() {
    var tabs = document.getElementById('nav-tabs');
    var ind = document.getElementById('mm-nav-indicator');
    if (!tabs || !ind) return;
    var active = tabs.querySelector('.tab-btn.active');
    if (!active) { ind.style.opacity = '0'; return; }
    if (window.innerWidth < 701) {
      ind.style.width = active.offsetWidth + 'px';
      stretchPill(ind, 'nav', 'x', active.offsetLeft);
    } else {
      ind.style.width = '';
      ind.style.height = active.offsetHeight + 'px';
      stretchPill(ind, 'nav', 'y', active.offsetTop);
    }
    ind.style.opacity = '1';
    if (window.innerWidth < 701) {
      active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'auto' : 'smooth' });
    }
  }

  function syncTitle(tab) {
    var t = document.getElementById('mm-view-title');
    var s = document.getElementById('mm-view-sub');
    if (t && TITLES[tab]) { t.textContent = TITLES[tab][0]; s.textContent = TITLES[tab][1]; }
  }

  /* ---------- Segmented control indicator ---------- */
  function moveSegIndicator() {
    var seg = document.querySelector('.mm-seg');
    if (!seg) return;
    var ind = seg.querySelector('.mm-seg-indicator');
    if (!ind) {
      ind = document.createElement('div');
      ind.className = 'mm-seg-indicator';
      seg.insertBefore(ind, seg.firstChild);
    }
    var active = seg.querySelector('button.bg-pine-700') || seg.querySelector('button');
    if (!active) return;
    ind.style.width = active.offsetWidth + 'px';
    stretchPill(ind, 'seg', 'x', active.offsetLeft);
    ind.style.opacity = '1';
  }
  /* app.js calls this after the active segment class actually
     changes (confirm/cancel of a type switch). Moving it on click
     was wrong: the confirm modal had not run yet, so the pill
     stretched under the old segment and never followed the new
     active button after confirmation. */
  window.mmMoveSegIndicator = moveSegIndicator;

  /* ---------- Topbar relocation + glass action sheet ---------- */
  function relocateControls() {
    var actions = document.getElementById('mm-top-actions');
    var sideFoot = document.getElementById('mm-side-foot');
    if (!actions) return;
    var badge = document.getElementById('global-balance-badge');
    if (badge) {
      var home = window.innerWidth < 701 ? actions : sideFoot;
      if (home && badge.parentElement !== home) home.appendChild(badge);
    }
    var tpl = document.getElementById('btn-tpl-trading');
    if (tpl && tpl.parentElement && !tpl.parentElement.classList.contains('mm-seg')) {
      var seg = tpl.parentElement;
      seg.className = 'mm-seg no-print';
      seg.removeAttribute('title');
      seg.setAttribute('title', 'Switch business model & income statement format');
      actions.appendChild(seg);
    }
    document.querySelectorAll('header button[onclick]').forEach(function (btn) {
      var oc = btn.getAttribute('onclick') || '';
      if (oc.indexOf('toggleQrModal') !== -1) { btn.className = 'mm-btn mm-btn-primary no-print'; btn.dataset.mmAction = 'qr'; btn.setAttribute('aria-label', 'Share live dashboard QR'); actions.appendChild(btn); }
      else if (oc.indexOf('exportToCSV') !== -1) { btn.className = 'mm-btn no-print mm-expand'; btn.dataset.mmAction = 'csv'; btn.setAttribute('aria-label', 'Export journal to CSV'); markExpandLabel(btn); actions.appendChild(btn); }
      else if (oc.indexOf('window.print') !== -1) { btn.className = 'mm-btn no-print mm-expand'; btn.dataset.mmAction = 'print'; btn.setAttribute('aria-label', 'Print current report'); markExpandLabel(btn); actions.appendChild(btn); }
    });
    buildGlassMenu(actions);
    moveSegIndicator();
  }

  function markExpandLabel(btn) {
    var label = btn.querySelector('span');
    if (label) { label.className = 'mm-expand-label'; }
  }

  function buildGlassMenu(actions) {
    if (document.getElementById('mm-more-btn')) { syncGlassMenu(); return; }
    var more = document.createElement('button');
    more.id = 'mm-more-btn';
    more.type = 'button';
    more.className = 'mm-btn no-print mm-morph';
    more.setAttribute('aria-label', 'More actions');
    more.setAttribute('aria-haspopup', 'menu');
    more.setAttribute('aria-expanded', 'false');
    more.innerHTML = '<i class="fa-solid fa-ellipsis"></i>';
    var menu = document.createElement('div');
    menu.id = 'mm-glass-menu';
    menu.className = 'no-print';
    menu.setAttribute('role', 'menu');
    document.body.appendChild(menu);
    actions.appendChild(more);
    more.addEventListener('click', function (e) {
      e.stopPropagation();
      syncGlassMenu();
      var open = menu.classList.toggle('open');
      more.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target)) { menu.classList.remove('open'); more.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { menu.classList.remove('open'); more.setAttribute('aria-expanded', 'false'); }
    });
    syncGlassMenu();
  }

  function syncGlassMenu() {
    var menu = document.getElementById('mm-glass-menu');
    var more = document.getElementById('mm-more-btn');
    if (!menu || !more) return;
    var mobile = window.innerWidth < 701;
    more.style.display = mobile ? '' : 'none';
    if (!mobile) menu.classList.remove('open');
    ['csv', 'print'].forEach(function (k) {
      var btn = document.querySelector('[data-mm-action="' + k + '"]');
      if (btn) btn.style.display = mobile ? 'none' : '';
    });
    var qr = document.querySelector('[data-mm-action="qr"]');
    if (qr) {
      var label = qr.querySelector('span');
      if (label) label.style.display = mobile ? 'none' : '';
    }
    menu.innerHTML = '';
    [['profile', '', 'Profile & Security'],
     ['qr', 'fa-qrcode', 'Share live dashboard QR'],
     ['csv', 'fa-file-csv', 'Export journal to CSV'],
     ['print', 'fa-print', 'Print current report']].forEach(function (item) {
      var src = item[0] === 'profile'
        ? document.querySelector('.tab-btn[data-tab="profile"]')
        : document.querySelector('[data-mm-action="' + item[0] + '"]');
      if (!src) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.innerHTML = '<i class="fa-solid ' + item[1] + '"></i><span>' + item[2] + '</span>';
      b.addEventListener('click', function () {
        menu.classList.remove('open');
        src.click();
      });
      menu.appendChild(b);
    });
  }

  /* ---------- Offline state ----------
     False-positive fix: Firebase .info/connected starts false on
     every load until the socket connects, and navigator.onLine can
     flap on mobile. The banner now shows only for a SUSTAINED loss:
     browser offline event, or RTDB disconnected for 8s after having
     connected once (20s grace if it never connected). Wording says
     connection paused, not "you are offline", when the browser is
     online but the database socket is down. (2026-12-31: the banner
     also LOOKED stuck on mobile while connected — design.css hid it
     with translateY(-80px), a top-hide, while the mobile rule moved
     it to bottom:92px, so "hidden" sat on screen. Fixed in CSS with
     opacity/visibility + a downward mobile hide.) */
  function initOffline() {
    var bar = document.createElement('div');
    bar.id = 'mm-offline';
    bar.className = 'no-print';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<span id="mm-offline-text">Connection paused \u2014 changes save on this device and sync when reconnected.</span>';
    document.body.appendChild(bar);
    var browserOnline = navigator.onLine !== false;
    var dbConnected = null;      /* null = unknown yet */
    var everConnected = false;
    var downSince = null;
    var timer = null;
    function render() {
      var show = false;
      if (!browserOnline) show = true;
      else if (dbConnected === false && downSince) {
        var grace = everConnected ? 8000 : 20000;
        show = (Date.now() - downSince) >= grace;
      }
      var txt = document.getElementById('mm-offline-text');
      if (txt) txt.textContent = !browserOnline
        ? 'You are offline \u2014 changes save on this device and sync when you reconnect.'
        : 'Connection paused \u2014 changes save on this device and sync when reconnected.';
      bar.classList.toggle('show', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      window.mmConnectionState = !browserOnline ? 'browser-offline'
        : dbConnected === true ? 'connected'
        : dbConnected === false ? (show ? 'paused' : 'connecting') : 'unknown';
    }
    function nudgeReconnect() {
      /* Background tabs / locked phones drop the RTDB socket; that is
         normal, not an outage. On return, ask Firebase to reconnect
         and restart the grace clock instead of instantly accusing. */
      try {
        if (window.firebase && firebase.apps && firebase.apps.length && firebase.database) {
          firebase.database().goOnline();
        }
      } catch (e) { /* presentation only */ }
      if (dbConnected === false) downSince = Date.now();
      arm();
    }
    function arm() {
      clearTimeout(timer);
      if (browserOnline && dbConnected === false && downSince) {
        var grace = everConnected ? 8000 : 20000;
        var wait = Math.max(0, grace - (Date.now() - downSince));
        timer = setTimeout(render, wait + 50);
      }
      render();
    }
    window.addEventListener('offline', function () { browserOnline = false; arm(); });
    window.addEventListener('online', function () { browserOnline = true; nudgeReconnect(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) nudgeReconnect(); });
    arm();
    var tries = 0;
    (function hookFirebase() {
      try {
        if (window.firebase && firebase.apps && firebase.apps.length && firebase.database) {
          firebase.database().ref('.info/connected').on('value', function (snap) {
            var v = snap.val() === true;
            if (v) { everConnected = true; dbConnected = true; downSince = null; }
            else { if (dbConnected !== false) downSince = Date.now(); dbConnected = false; }
            arm();
          });
          return;
        }
      } catch (e) { /* presentation only */ }
      if (++tries < 20) setTimeout(hookFirebase, 1200);
    })();
  }

  /* ---------- KPI count-up (from previous value) ---------- */
  var counting = false;
  function countUp(el) {
    var raw = el.textContent.trim();
    var target = parseFloat(raw.replace(/,/g, ''));
    if (!isFinite(target) || raw.indexOf('%') !== -1 || /[A-Za-z✓✗]/.test(raw)) return;
    var from = parseFloat(el.dataset.mmPrev || '0');
    el.dataset.mmPrev = String(target);
    if (reduced || from === target) return;
    var start = null, dur = 800;
    counting = true;
    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3); /* ease-out cubic */
      var val = from + (target - from) * eased;
      el.textContent = val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      if (p < 1) requestAnimationFrame(frame);
      else { el.textContent = raw; counting = false; }
    }
    requestAnimationFrame(frame);
  }

  function watchKpis() {
    var grid = document.getElementById('kpi-grid');
    if (!grid) return;
    if (!grid.children.length) grid.innerHTML = '<div class="mm-skeleton mm-skeleton-mark"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg></div>' + '<div class="mm-skeleton"></div>'.repeat(3);
    var obs = new MutationObserver(function () {
      if (counting) return;
      grid.querySelectorAll('.mm-kpi-value').forEach(countUp);
    });
    obs.observe(grid, { childList: true });
  }

  /* ---------- Visitor toggle indicator ---------- */
  function moveVisitorIndicator() {
    var wrap = document.getElementById('mm-visitor-seg');
    var ind = document.getElementById('mm-visitor-indicator');
    if (!wrap || !ind) return;
    var active = wrap.querySelector('button.mm-active') || wrap.querySelector('button');
    if (!active) return;
    ind.style.width = active.offsetWidth + 'px';
    stretchPill(ind, 'visitor', 'x', active.offsetLeft);
    ind.style.opacity = '1';
  }

  /* ---------- Sensible defaults (default effect) ---------- */
  function applyDefaults() {
    var date = document.getElementById('entry-date');
    if (date && !date.value) {
      var now = new Date();
      date.value = now.getFullYear() + '-' +
        String(now.getMonth() + 1).padStart(2, '0') + '-' +
        String(now.getDate()).padStart(2, '0');
    }
  }

  /* ---------- Magnetic CTA + mouse spotlight (fine pointers) ---------- */
  function initPointerPolish() {
    if (reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.addEventListener('pointermove', function (e) {
      var tile = e.target.closest && e.target.closest('.mm-kpi, .mm-ratio');
      if (tile) {
        var r = tile.getBoundingClientRect();
        tile.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        tile.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      }
    }, { passive: true });
    var cta = document.querySelector('.mm-hero-primary');
    if (cta) {
      cta.style.transition = 'transform .45s cubic-bezier(.34,1.56,.64,1), background-color .18s';
      cta.addEventListener('pointermove', function (e) {
        var r = cta.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        cta.style.transform = 'translate(' + (dx * 8).toFixed(1) + 'px,' + (dy * 8).toFixed(1) + 'px)';
      });
      cta.addEventListener('pointerleave', function () { cta.style.transform = ''; });
    }
  }

  /* ---------- Accessibility: decorative icons, icon-button labels,
     modal Esc / focus-in / Tab trap ---------- */
  function sweepA11y(root) {
    (root || document).querySelectorAll('i.fa-solid, i.fa-regular, i.fa-brands').forEach(function (i) {
      if (!i.hasAttribute('aria-hidden')) i.setAttribute('aria-hidden', 'true');
    });
    (root || document).querySelectorAll('button').forEach(function (b) {
      if (!b.getAttribute('aria-label') && !b.textContent.trim() && b.title) {
        b.setAttribute('aria-label', b.title);
      }
    });
  }
  function initA11y() {
    sweepA11y(document);
    var pending = false;
    new MutationObserver(function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { pending = false; sweepA11y(document); });
    }).observe(document.body, { childList: true, subtree: true });

    var MODALS = ['qr-modal', 'confirm-modal'];
    function openModal() {
      for (var i = 0; i < MODALS.length; i++) {
        var m = document.getElementById(MODALS[i]);
        if (m && !m.classList.contains('hidden')) return m;
      }
      return null;
    }
    MODALS.forEach(function (id) {
      var m = document.getElementById(id);
      if (!m) return;
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      new MutationObserver(function () {
        if (!m.classList.contains('hidden')) {
          var first = m.querySelector('input, select, textarea, button:not([disabled])');
          if (first) setTimeout(function () { first.focus(); }, 60);
        }
      }).observe(m, { attributes: true, attributeFilter: ['class'] });
    });
    document.addEventListener('keydown', function (e) {
      var m = openModal();
      if (!m) return;
      if (e.key === 'Escape') {
        var cancel = m.querySelector('#modal-cancel') ||
          m.querySelector('button[onclick*="toggleQrModal(false)"]');
        if (cancel) cancel.click();
      } else if (e.key === 'Tab') {
        var focusables = Array.prototype.filter.call(
          m.querySelectorAll('button, input, select, textarea, a[href], [tabindex]'),
          function (el) { return !el.disabled && el.offsetParent !== null; });
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  function init() {
    relocateControls();
    initPointerPolish();
    initA11y();
    watchKpis();
    initOffline();
    applyDefaults();
    var active = document.querySelector('.tab-btn.active');
    if (active) syncTitle(active.getAttribute('data-tab'));
    moveIndicator();
    moveVisitorIndicator();
    window.addEventListener('resize', function () {
      moveIndicator(); moveVisitorIndicator(); moveSegIndicator(); syncGlassMenu(); relocateControls();
    });

    var NAV_ORDER = ['dashboard', 'journal', 'ledger', 'trial', 'income', 'balance', 'accounts', 'profile'];
    var prevTabIdx = 0;
    if (typeof window.switchTab === 'function') {
      var origSwitch = window.switchTab;
      window.switchTab = function (tab) {
        var idx = NAV_ORDER.indexOf(tab);
        origSwitch(tab);
        if (!reduced && idx !== -1 && idx !== prevTabIdx) {
          var view = document.getElementById('view-' + tab);
          if (view) {
            view.classList.remove('mm-slide-fwd', 'mm-slide-back');
            void view.offsetWidth;
            view.classList.add(idx > prevTabIdx ? 'mm-slide-fwd' : 'mm-slide-back');
          }
        }
        if (idx !== -1) prevTabIdx = idx;
        syncTitle(tab);
        applyDefaults();
        requestAnimationFrame(moveIndicator);
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      };
    }
    var VIS_ORDER = ['dashboard', 'income', 'balance'];
    var prevVisIdx = 0;
    if (typeof window.showVisitorView === 'function') {
      var origVisitor = window.showVisitorView;
      window.showVisitorView = function (view) {
        var vidx = VIS_ORDER.indexOf(view);
        origVisitor(view);
        if (!reduced && vidx !== -1 && vidx !== prevVisIdx) {
          var vEl = document.getElementById('view-' + view);
          if (vEl) {
            vEl.classList.remove('mm-slide-fwd', 'mm-slide-back');
            void vEl.offsetWidth;
            vEl.classList.add(vidx > prevVisIdx ? 'mm-slide-fwd' : 'mm-slide-back');
          }
        }
        if (vidx !== -1) prevVisIdx = vidx;
        /* showVisitorView (dashboard.js) owns the .mm-active class;
           only move the indicator here. */
        requestAnimationFrame(moveVisitorIndicator);
      };
      var first = document.getElementById('visitor-tab-dashboard');
      if (first) first.classList.add('mm-active');
      moveVisitorIndicator();
    }
    if (typeof Chart !== 'undefined') {
      Chart.defaults.font.family = 'Inter, sans-serif';
      Chart.defaults.color = '#55655C';
      Chart.defaults.borderColor = '#EFE9DC';
      if (reduced && Chart.defaults.animation) Chart.defaults.animation.duration = 0;
    }
    /* Fonts settling can shift indicator geometry — re-measure once. */
    setTimeout(function () { moveIndicator(); moveSegIndicator(); moveVisitorIndicator(); }, 350);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

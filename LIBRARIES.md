# Money Mind v3 — vendored libraries inventory

All files under `assets/` are self-hosted (no CDN requests). Hashes computed
2026-12-21 for audit supply-chain tracking: re-hash after any replacement and
update this file in the same change. "Unidentifiable" means the file itself
carries no version header/string — do not guess; replace from a known release
and record it here.

| File | Library | Version | Size (bytes) | SHA-256 | Purpose |
|---|---|---|---:|---|---|
| `assets/chart.umd.js` | Chart.js | 4.4.3 (file header: jsDelivr `/npm/chart.js@4.4.3/dist/chart.umd.js`) | 205637 | `d46d97a1fd022c5fb29fa2f45ebcbc32202d73aeebf076ce5f7248f5498fc7d7` | Dashboard/report charts |
| `assets/design.css` | Money Mind design system (first-party) | v2.1 (file header) | 76595 | `62923c9f56a3ebb18f0ed98067bdf851a256af5d3ee21b2eb969c23383ab9e40` | Editorial-ledger + liquid-glass UI styles |
| `assets/firebase-app-compat.js` | Firebase JS SDK — app (compat) | 10.12.2 (version string in file) | 31444 | `24a1fd90a9424647636669f59013201ba385eff82a58f88c76a7d400d4d71139` | Firebase app initialization |
| `assets/firebase-auth-compat.js` | Firebase JS SDK — auth (compat) | unidentifiable from file alone (no version header; shipped with the 10.12.2 compat bundle) | 139582 | `277f6ef70525168247921e7a51fe995ecc66f9c3cf56c97f0d2bc262f74b5906` | Email/password auth, email verification |
| `assets/firebase-database-compat.js` | Firebase JS SDK — Realtime Database (compat) | unidentifiable from file alone (no version header; shipped with the 10.12.2 compat bundle) | 166145 | `274e3b01a7b86dc52441f9d0980ba765b7df6e5eff6e2d05a5ae62980140eca8` | Cloud sync, transactions, QR shared node |
| `assets/fontawesome.css` | Font Awesome Free (CSS + embedded woff2 fonts) | 6.5.1 (file header) | 499459 | `520ce733c1b277bf08c27d13c237b363dffd1fee715ab4620c480a67ea346cbe` | Icons |
| `assets/inter.css` | Inter font (embedded woff2 subsets) | unidentifiable from file (no version header) | 324184 | `a8b1e6d7d7ef608dd620c0caf1b60cdd29a0e2b09fc3940b9bfa4383f2fc53f1` | UI typeface |
| `assets/logo.svg` | Money Mind logo (first-party) | — | 307 | `1324f92b1daf930c10d2a1d6db81268840632474ea5663a3ad1c29a21b4f556f` | Favicon / brand mark ("Ledger M") |
| `assets/motion.js` | Money Mind motion/shell behaviour (first-party) | v2.1 (file header) | 18755 | `6574326392ade330c999229a1ebfc36300413b61502d80d146e4822c58be2e76` | Sliding indicators, glass action sheet, offline banner |
| `assets/qrcode.min.js` | QRCode generator (minified) | unidentifiable from file (no header/version string) | 19927 | `c541ef06327885a8415bca8df6071e14189b4855336def4f36db54bde8484f36` | Renders the dashboard QR code |
| `assets/serif.css` | Noto Serif subset, latin (embedded woff2, "MM Serif") | unidentifiable from file (header names the family only) | 78445 | `6c148a179a7ecd6ba5339ab97aeec659df9dba092d3f17b4476d1b43a7b4c120` | Display serif for hero/statement headings |
| `assets/tailwind.js` | Tailwind CSS Play CDN runtime (self-hosted) | 3.4.17 (version string in file) | 407279 | `176e894661aa9cdc9a5cba6c720044cbbf7b8bd80d1c9a142a7c24b1b6c50d15` | Utility CSS compiled in the browser |

## Notes

- Tailwind is the Play CDN JIT runtime, self-hosted: it compiles CSS in the
  browser and blocks a strict CSP (audit medium). Precompiling it is deferred.
- Firebase compat builds are the namespaced (`firebase.*`) API used by
  `mm-cloud.js`; upgrading means re-testing auth, transactions, and
  `ServerValue.TIMESTAMP` in both editions.
- Font Awesome / Inter / serif CSS embed their fonts as base64 data URIs,
  so the CSS file alone is the whole dependency (and most of its size).

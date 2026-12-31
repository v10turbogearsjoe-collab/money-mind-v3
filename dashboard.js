/* Money Mind — dashboard.js: shared by both editions (multi at root, company in /company/).
   Extracted verbatim from the HTML pages; edit here once, both editions update. */
const BUSINESS_TEMPLATES = {
    trading: {
        label: 'Trading Company',
        companyName: 'Horizon Trading & Supplies Co.',
        tagline: 'Trading Enterprise — Multi-Step Income Statement & Perpetual Inventory Cycle',
        accounts: [
            { code: '101', name: 'Cash & Bank', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '102', name: 'Accounts Receivable', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '103', name: 'Merchandise Inventory', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '104', name: 'Furniture & Equipment', category: 'Assets', subCategory: 'Fixed Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '201', name: 'Accounts Payable', category: 'Liabilities', subCategory: 'Current Liabilities', normalBalance: 'Credit', statement: 'Balance Sheet' },
            { code: '202', name: 'Accrued Expenses', category: 'Liabilities', subCategory: 'Current Liabilities', normalBalance: 'Credit', statement: 'Balance Sheet' },
            { code: '301', name: 'Share Capital', category: 'Equity', subCategory: 'Shareholders Equity', normalBalance: 'Credit', statement: 'Balance Sheet' },
            { code: '401', name: 'Sales Revenue', category: 'Revenue', subCategory: 'Operating Revenue', normalBalance: 'Credit', statement: 'Income Statement' },
            { code: '501', name: 'Cost of Goods Sold', category: 'Expenses', subCategory: 'Cost of Goods Sold', normalBalance: 'Debit', statement: 'Income Statement' },
            { code: '502', name: 'Salaries & Wages Expense', category: 'Expenses', subCategory: 'Operating Expenses', normalBalance: 'Debit', statement: 'Income Statement' },
            { code: '503', name: 'Rent & Utilities Expense', category: 'Expenses', subCategory: 'Operating Expenses', normalBalance: 'Debit', statement: 'Income Statement' },
            { code: '504', name: 'Marketing & Admin Expense', category: 'Expenses', subCategory: 'Operating Expenses', normalBalance: 'Debit', statement: 'Income Statement' }
        ],
        entries: [
            { id: 'JV-001', date: '2025-01-01', description: 'Initial capital deposit into company bank account', lines: [{ accountCode: '101', debit: 500000, credit: 0, note: 'Bank deposit' }, { accountCode: '301', debit: 0, credit: 500000, note: 'Issued share capital' }] },
            { id: 'JV-002', date: '2025-01-03', description: 'Purchased office furniture and computer equipment in cash', lines: [{ accountCode: '104', debit: 85000, credit: 0, note: 'Office equipment' }, { accountCode: '101', debit: 0, credit: 85000, note: 'Cash payment' }] },
            { id: 'JV-003', date: '2025-01-05', description: 'Purchased merchandise inventory on credit from suppliers', lines: [{ accountCode: '103', debit: 120000, credit: 0, note: 'Inventory restock' }, { accountCode: '201', debit: 0, credit: 120000, note: 'Payable to vendors' }] },
            { id: 'JV-004', date: '2025-01-10', description: 'Cash sales collected during first half of the month', lines: [{ accountCode: '101', debit: 145000, credit: 0, note: 'Cash receipts' }, { accountCode: '401', debit: 0, credit: 145000, note: 'Cash sales' }] },
            { id: 'JV-005', date: '2025-01-15', description: 'Credit sales billed to corporate customers', lines: [{ accountCode: '102', debit: 95000, credit: 0, note: 'Customer invoices' }, { accountCode: '401', debit: 0, credit: 95000, note: 'Credit sales' }] },
            { id: 'JV-006', date: '2025-01-18', description: 'Recorded cost of goods sold and inventory reduction', lines: [{ accountCode: '501', debit: 82000, credit: 0, note: 'COGS recognition' }, { accountCode: '103', debit: 0, credit: 82000, note: 'Inventory issued' }] },
            { id: 'JV-007', date: '2025-01-22', description: 'Partial settlement of supplier accounts payable', lines: [{ accountCode: '201', debit: 50000, credit: 0, note: 'Vendor payment' }, { accountCode: '101', debit: 0, credit: 50000, note: 'Wire transfer' }] },
            { id: 'JV-008', date: '2025-01-25', description: 'Paid January staff salaries and wages', lines: [{ accountCode: '502', debit: 38000, credit: 0, note: 'January payroll' }, { accountCode: '101', debit: 0, credit: 38000, note: 'Bank disbursement' }] },
            { id: 'JV-009', date: '2025-01-28', description: 'Paid office rent, electricity, and internet bills', lines: [{ accountCode: '503', debit: 15000, credit: 0, note: 'Rent & utilities' }, { accountCode: '101', debit: 0, credit: 15000, note: 'Cash payment' }] },
            { id: 'JV-010', date: '2025-01-30', description: 'Paid digital marketing campaign and administrative expenses', lines: [{ accountCode: '504', debit: 12000, credit: 0, note: 'Marketing & admin' }, { accountCode: '101', debit: 0, credit: 12000, note: 'Cash payment' }] }
        ]
    },
    service: {
        label: 'Service Company',
        companyName: 'Apex Consulting & Digital Services',
        tagline: 'Service Enterprise — Single-Step Income Statement & Client Billing Cycle',
        accounts: [
            { code: '101', name: 'Cash & Bank', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '102', name: 'Accounts Receivable (Clients)', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '103', name: 'Prepaid Expenses', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '104', name: 'Computers & Office Equipment', category: 'Assets', subCategory: 'Fixed Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '201', name: 'Accounts Payable', category: 'Liabilities', subCategory: 'Current Liabilities', normalBalance: 'Credit', statement: 'Balance Sheet' },
            { code: '202', name: 'Unearned Service Revenue', category: 'Liabilities', subCategory: 'Current Liabilities', normalBalance: 'Credit', statement: 'Balance Sheet' },
            { code: '301', name: 'Share Capital', category: 'Equity', subCategory: 'Shareholders Equity', normalBalance: 'Credit', statement: 'Balance Sheet' },
            { code: '401', name: 'Consulting & Service Revenue', category: 'Revenue', subCategory: 'Operating Revenue', normalBalance: 'Credit', statement: 'Income Statement' },
            { code: '402', name: 'Annual Support Retainers', category: 'Revenue', subCategory: 'Operating Revenue', normalBalance: 'Credit', statement: 'Income Statement' },
            { code: '501', name: 'Professional & Staff Salaries', category: 'Expenses', subCategory: 'Operating Expenses', normalBalance: 'Debit', statement: 'Income Statement' },
            { code: '502', name: 'Cloud Hosting & Software Licenses', category: 'Expenses', subCategory: 'Operating Expenses', normalBalance: 'Debit', statement: 'Income Statement' },
            { code: '503', name: 'Office Rent & Utilities', category: 'Expenses', subCategory: 'Operating Expenses', normalBalance: 'Debit', statement: 'Income Statement' },
            { code: '504', name: 'Marketing & Business Development', category: 'Expenses', subCategory: 'Operating Expenses', normalBalance: 'Debit', statement: 'Income Statement' }
        ],
        entries: [
            { id: 'JV-001', date: '2025-01-01', description: 'Initial capital deposit into company bank account', lines: [{ accountCode: '101', debit: 300000, credit: 0, note: 'Bank deposit' }, { accountCode: '301', debit: 0, credit: 300000, note: 'Issued capital' }] },
            { id: 'JV-002', date: '2025-01-04', description: 'Purchased workstations and servers in cash', lines: [{ accountCode: '104', debit: 60000, credit: 0, note: 'IT equipment' }, { accountCode: '101', debit: 0, credit: 60000, note: 'Bank transfer' }] },
            { id: 'JV-003', date: '2025-01-08', description: 'Collected cash consulting fees from clients', lines: [{ accountCode: '101', debit: 135000, credit: 0, note: 'Client receipts' }, { accountCode: '401', debit: 0, credit: 135000, note: 'Consulting fees' }] },
            { id: 'JV-004', date: '2025-01-12', description: 'Billed corporate clients for annual support retainers', lines: [{ accountCode: '102', debit: 85000, credit: 0, note: 'Client invoices' }, { accountCode: '402', debit: 0, credit: 85000, note: 'Support retainers' }] },
            { id: 'JV-005', date: '2025-01-16', description: 'Received advance retainer deposit for upcoming project', lines: [{ accountCode: '101', debit: 40000, credit: 0, note: 'Advance payment' }, { accountCode: '202', debit: 0, credit: 40000, note: 'Unearned revenue' }] },
            { id: 'JV-006', date: '2025-01-22', description: 'Paid cloud servers and enterprise software subscriptions', lines: [{ accountCode: '502', debit: 18000, credit: 0, note: 'Cloud & SaaS' }, { accountCode: '101', debit: 0, credit: 18000, note: 'Bank payment' }] },
            { id: 'JV-007', date: '2025-01-26', description: 'Paid consultants and staff monthly salaries', lines: [{ accountCode: '501', debit: 72000, credit: 0, note: 'January payroll' }, { accountCode: '101', debit: 0, credit: 72000, note: 'Bank payroll' }] },
            { id: 'JV-008', date: '2025-01-29', description: 'Paid office rent, utilities, and marketing campaigns', lines: [{ accountCode: '503', debit: 14000, credit: 0, note: 'Rent & utilities' }, { accountCode: '504', debit: 11000, credit: 0, note: 'Marketing' }, { accountCode: '101', debit: 0, credit: 25000, note: 'Bank disbursement' }] }
        ]
    },
    manufacturing: {
        label: 'Manufacturing Company',
        companyName: 'Delta Industrial Manufacturing Co.',
        tagline: 'Industrial Enterprise — Multi-Step Income Statement & Production Inventory Cycle',
        accounts: [
            { code: '101', name: 'Cash & Bank', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '102', name: 'Accounts Receivable', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '103', name: 'Raw Materials Inventory', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '104', name: 'Work-in-Process (WIP) Inventory', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '105', name: 'Finished Goods Inventory', category: 'Assets', subCategory: 'Current Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '106', name: 'Factory Machinery & Equipment', category: 'Assets', subCategory: 'Fixed Assets', normalBalance: 'Debit', statement: 'Balance Sheet' },
            { code: '201', name: 'Accounts Payable (Suppliers)', category: 'Liabilities', subCategory: 'Current Liabilities', normalBalance: 'Credit', statement: 'Balance Sheet' },
            { code: '301', name: 'Share Capital', category: 'Equity', subCategory: 'Shareholders Equity', normalBalance: 'Credit', statement: 'Balance Sheet' },
            { code: '401', name: 'Manufactured Goods Sales', category: 'Revenue', subCategory: 'Operating Revenue', normalBalance: 'Credit', statement: 'Income Statement' },
            { code: '501', name: 'Cost of Goods Sold (COGS)', category: 'Expenses', subCategory: 'Cost of Goods Sold', normalBalance: 'Debit', statement: 'Income Statement' },
            { code: '502', name: 'Admin & Selling Salaries', category: 'Expenses', subCategory: 'Operating Expenses', normalBalance: 'Debit', statement: 'Income Statement' },
            { code: '503', name: 'Head Office Rent & Utilities', category: 'Expenses', subCategory: 'Operating Expenses', normalBalance: 'Debit', statement: 'Income Statement' }
        ],
        entries: [
            { id: 'JV-001', date: '2025-01-01', description: 'Initial industrial share capital deposited', lines: [{ accountCode: '101', debit: 900000, credit: 0, note: 'Capital deposit' }, { accountCode: '301', debit: 0, credit: 900000, note: 'Share capital' }] },
            { id: 'JV-002', date: '2025-01-03', description: 'Purchased production line machinery', lines: [{ accountCode: '106', debit: 350000, credit: 0, note: 'Production machinery' }, { accountCode: '101', debit: 0, credit: 350000, note: 'Bank transfer' }] },
            { id: 'JV-003', date: '2025-01-06', description: 'Purchased raw materials on credit', lines: [{ accountCode: '103', debit: 180000, credit: 0, note: 'Raw materials' }, { accountCode: '201', debit: 0, credit: 180000, note: 'Vendor payable' }] },
            { id: 'JV-004', date: '2025-01-10', description: 'Issued raw materials & direct factory labor to WIP production', lines: [{ accountCode: '104', debit: 165000, credit: 0, note: 'WIP production' }, { accountCode: '103', debit: 0, credit: 115000, note: 'Materials issued' }, { accountCode: '101', debit: 0, credit: 50000, note: 'Direct factory wages' }] },
            { id: 'JV-005', date: '2025-01-15', description: 'Completed production transferred from WIP to Finished Goods', lines: [{ accountCode: '105', debit: 140000, credit: 0, note: 'Finished goods' }, { accountCode: '104', debit: 0, credit: 140000, note: 'Completed batches' }] },
            { id: 'JV-006', date: '2025-01-20', description: 'Sold finished goods to distributors', lines: [{ accountCode: '101', debit: 190000, credit: 0, note: 'Cash collection' }, { accountCode: '102', debit: 110000, credit: 0, note: 'Credit invoices' }, { accountCode: '401', debit: 0, credit: 300000, note: 'Product sales' }] },
            { id: 'JV-007', date: '2025-01-21', description: 'Recognized COGS for delivered finished goods', lines: [{ accountCode: '501', debit: 110000, credit: 0, note: 'COGS' }, { accountCode: '105', debit: 0, credit: 110000, note: 'Finished goods shipped' }] },
            { id: 'JV-008', date: '2025-01-28', description: 'Paid admin salaries and head office utilities', lines: [{ accountCode: '502', debit: 42000, credit: 0, note: 'Admin salaries' }, { accountCode: '503', debit: 18000, credit: 0, note: 'Office utilities' }, { accountCode: '101', debit: 0, credit: 60000, note: 'Bank payment' }] }
        ]
    }
};

const DEFAULT_ACCOUNTS = BUSINESS_TEMPLATES.trading.accounts;
const DEFAULT_ENTRIES = BUSINESS_TEMPLATES.trading.entries;

// State Variables
let businessType = 'trading';
let companyInfo = {
    name: BUSINESS_TEMPLATES.trading.companyName,
    tagline: BUSINESS_TEMPLATES.trading.tagline
};
let accounts = [];
let entries = [];
let revExpTrendChartInstance = null;
let assetsLiabTrendChartInstance = null;
let incomeChartInstance = null;
let balanceChartInstance = null;

// Storage Keys
const STORAGE_KEYS = {
    BIZ_TYPE: 'erp_lite_en_biztype_v1',
    COMPANY: 'erp_lite_en_company_v1',
    ACCOUNTS: 'erp_lite_en_accounts_v1',
    ENTRIES: 'erp_lite_en_entries_v1'
};

// Utility: Format Number with 2 decimals and thousands separator
        // Escape user-entered text before it goes into innerHTML (stored-XSS guard).
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// =====================================================================
// SHARED BOOK VALIDATION (HIGH5) — identical copy in app.js and
// dashboard.js. Allowlist-sanitizes an untrusted book (cloud adopt,
// localStorage, per-type switch) so malformed or hostile data is
// quarantined instead of reaching the UI or being saved back.
// Returns { book, dropped, errors: [...] } where dropped counts EVERY
// lossy change, nothing is silently fixed:
//   dropped.accounts / dropped.entries — records quarantined whole
//   dropped.truncations — over-long text fields cut to their cap
//   dropped.coercions   — values rewritten to canonical form (case /
//                         whitespace fixes, numeric strings, number
//                         codes/ids, derived statement, id renames,
//                         numeric-key containers from Firebase)
//   dropped.malformed   — containers/fields of the wrong type
// Callers must warn with the SUM of all five (window.mmDroppedTotal).
// Never throws, whatever garbage it is handed (null, primitives,
// Firebase numeric-key objects instead of arrays, __proto__ keys).
// Valid books pass through with identical values and dropped all zero.
// =====================================================================
window.mmValidateBook = function (raw) {
    var errors = [];
    var dropped = { accounts: 0, entries: 0, truncations: 0, coercions: 0, malformed: 0 };
    var CATEGORIES = ['Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'];
    var SUBCATEGORIES = {
        'Assets': ['Current Assets', 'Fixed Assets'],
        'Liabilities': ['Current Liabilities', 'Long-Term Liabilities'],
        'Equity': ['Shareholders Equity'],
        'Revenue': ['Operating Revenue'],
        'Expenses': ['Cost of Goods Sold', 'Operating Expenses']
    };
    var MAX_AMOUNT = 1e12;
    function err(msg) { if (errors.length < 100) errors.push(msg); }
    function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
    // Arrays may come back from Firebase as numeric-key objects; that
    // container rewrite is counted, as is any other wrong-type container.
    function toArr(v, label) {
        if (Array.isArray(v)) return v;
        if (isObj(v)) {
            var keys = Object.keys(v);
            if (keys.length && keys.every(function (k) { return /^\d+$/.test(k); })) {
                dropped.coercions++;
                err(label + ': numeric-key object coerced to array');
                keys.sort(function (a, b) { return Number(a) - Number(b); });
                return keys.map(function (k) { return v[k]; });
            }
            dropped.malformed++;
            err(label + ': malformed container (object, not array)');
            return Object.values(v);
        }
        return null;
    }
    // Text field: over-cap is a counted truncation, wrong type is
    // counted malformed; missing/null is a plain default (no count).
    function str(v, cap, label) {
        if (typeof v === 'string') {
            if (v.length > cap) {
                dropped.truncations++;
                err(label + ': truncated to ' + cap + ' chars');
                return v.slice(0, cap);
            }
            return v;
        }
        if (v === undefined || v === null) return '';
        dropped.malformed++;
        err(label + ': not a string');
        return '';
    }
    // Accept numbers and numeric strings (Firebase/form round-trips);
    // a numeric string is a counted coercion. Reject booleans, null,
    // objects, NaN and Infinity.
    function num(v, label) {
        if (typeof v === 'number') return Number.isFinite(v) ? v : null;
        if (typeof v === 'string' && v.trim() !== '') {
            var n = Number(v);
            if (!Number.isFinite(n)) return null;
            dropped.coercions++;
            err(label + ': numeric string coerced to number');
            return n;
        }
        return null;
    }
    // Canonical enum value; case/whitespace rewrites are counted.
    function canon(v, allowed, label) {
        if (typeof v !== 'string') return null;
        var t = v.trim();
        for (var i = 0; i < allowed.length; i++) {
            if (allowed[i].toLowerCase() === t.toLowerCase()) {
                if (v !== allowed[i]) {
                    dropped.coercions++;
                    err(label + ': "' + v + '" coerced to "' + allowed[i] + '"');
                }
                return allowed[i];
            }
        }
        return null;
    }
    // Code/id fields: a number rewritten as a string is counted.
    function codeStr(v, label) {
        if (typeof v === 'number' && Number.isFinite(v)) {
            dropped.coercions++;
            err(label + ': numeric code coerced to string');
            return String(v);
        }
        if (typeof v === 'string') {
            if (v !== v.trim()) {
                dropped.coercions++;
                err(label + ': code whitespace trimmed');
            }
            return v.trim();
        }
        return '';
    }
    function validDate(s) {
        if (typeof s !== 'string') return false;
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
        if (!m) return false;
        var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
        if (y < 1900 || y > 2999 || mo < 1 || mo > 12 || d < 1 || d > 31) return false;
        var dt = new Date(Date.UTC(y, mo - 1, d));
        return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
    }
    try {
        if (!isObj(raw)) {
            dropped.malformed++;
            err('book: not an object');
            return { book: { companyInfo: { name: '', tagline: '' }, accounts: [], entries: [] }, dropped: dropped, errors: errors };
        }
        var ci = raw.companyInfo;
        if (ci !== undefined && ci !== null && !isObj(ci)) {
            dropped.malformed++;
            err('companyInfo: malformed container (not an object)');
            ci = {};
        }
        if (!isObj(ci)) ci = {};
        var companyInfo = {
            name: str(ci.name, 80, 'companyInfo.name'),
            tagline: str(ci.tagline, 160, 'companyInfo.tagline')
        };
        if (companyInfo.name && !companyInfo.name.trim()) {
            dropped.coercions++;
            err('companyInfo.name: whitespace-only coerced to empty');
            companyInfo.name = '';
        }

        // ---- Accounts (cap 500, dedupe codes keeping the first) ----
        var rawAccounts = toArr(raw.accounts, 'accounts');
        // Firebase cannot store []: accountsEmpty:true with no accounts
        // child is a valid empty chart, not dropped. Both together is a
        // counted coercion (rules forbid the pair; accounts wins).
        // Capture presence BEFORE assigning [] for the flag-only case,
        // or the both-present check below always fires on valid books.
        var accountsPresent = rawAccounts !== null;
        if (!accountsPresent && raw.accountsEmpty === true) rawAccounts = [];
        if (accountsPresent && raw.accountsEmpty === true) {
            dropped.coercions++;
            err('accounts: accounts and accountsEmpty both present, flag ignored');
        }
        if (rawAccounts === null) {
            dropped.malformed++;
            err('accounts: not an array');
            rawAccounts = [];
        }
        if (rawAccounts.length > 500) {
            dropped.accounts += rawAccounts.length - 500;
            err('accounts: capped at 500');
            rawAccounts = rawAccounts.slice(0, 500);
        }
        var accounts = [];
        var seenCodes = new Set();
        rawAccounts.forEach(function (a, i) {
            function drop(why) { dropped.accounts++; err('account[' + i + ']: ' + why); }
            if (!isObj(a)) return drop('not an object');
            var code = codeStr(a.code, 'account[' + i + '].code');
            if (!/^[A-Za-z0-9_-]{1,20}$/.test(code)) return drop('invalid code');
            if (seenCodes.has(code)) return drop('duplicate code ' + code);
            var rawName = typeof a.name === 'string' ? a.name : '';
            var name = rawName.trim();
            if (rawName && rawName !== name) {
                dropped.coercions++;
                err('account[' + i + '].name: whitespace trimmed');
            }
            if (name.length > 80) {
                dropped.truncations++;
                err('account[' + i + '].name: truncated to 80 chars');
                name = name.slice(0, 80);
            }
            if (!name) return drop('invalid name');
            var category = canon(a.category, CATEGORIES, 'account[' + i + '].category');
            if (!category) return drop('invalid category');
            var normalBalance = canon(a.normalBalance, ['Debit', 'Credit'], 'account[' + i + '].normalBalance');
            if (!normalBalance) return drop('invalid normalBalance');
            // Statement is fully determined by category (rules enforce
            // the same pairing). Derive it always; a missing, invalid,
            // case-variant or category-mismatched value is a counted
            // coercion (quarantine-warned), never silent and never a
            // whole-account drop for a field we can derive exactly.
            var statement = (category === 'Revenue' || category === 'Expenses') ? 'Income Statement' : 'Balance Sheet';
            if (a.statement !== statement) {
                dropped.coercions++;
                err('account[' + i + '].statement: ' +
                    (a.statement === undefined || a.statement === null || a.statement === ''
                        ? 'missing' : 'invalid/mismatched') +
                    ', derived from category');
            }
            // No silent subCategory fix-up: an unknown/missing value
            // quarantines the account (its entries then drop as
            // unknown-account) instead of guessing a bucket for it.
            var subCategory = canon(a.subCategory, SUBCATEGORIES[category], 'account[' + i + '].subCategory');
            if (!subCategory) return drop('invalid subCategory');
            var account = {
                code: code, name: name, category: category,
                subCategory: subCategory, normalBalance: normalBalance, statement: statement
            };
            if (a.openingBalance !== undefined && a.openingBalance !== null) {
                var opening = num(a.openingBalance, 'account[' + i + '].openingBalance');
                if (opening === null || Math.abs(opening) > MAX_AMOUNT) return drop('invalid openingBalance');
                account.openingBalance = opening;
            }
            seenCodes.add(code);
            accounts.push(account);
        });

        // ---- Entries (cap 10000, unique ids, balanced, known accounts) ----
        var rawEntries = toArr(raw.entries, 'entries');
        // Firebase cannot store []: an empty journal round-trips as
        // entriesEmpty:true with no entries child. That is valid, not dropped.
        // Capture presence BEFORE assigning [] for the flag-only case,
        // or the both-present check below always fires on valid books.
        var entriesPresent = rawEntries !== null;
        if (!entriesPresent && raw.entriesEmpty === true) rawEntries = [];
        if (entriesPresent && raw.entriesEmpty === true) {
            dropped.coercions++;
            err('entries: entries and entriesEmpty both present, flag ignored');
        }
        if (rawEntries === null) {
            dropped.malformed++;
            err('entries: not an array');
            rawEntries = [];
        }
        if (rawEntries.length > 10000) {
            dropped.entries += rawEntries.length - 10000;
            err('entries: capped at 10000');
            rawEntries = rawEntries.slice(0, 10000);
        }
        var entries = [];
        var seenIds = new Set();
        rawEntries.forEach(function (en, i) {
            function drop(why) { dropped.entries++; err('entry[' + i + ']: ' + why); }
            if (!isObj(en)) return drop('not an object');
            if (!validDate(en.date)) return drop('invalid date');
            var rawLines = toArr(en.lines, 'entry[' + i + '].lines');
            if (!rawLines || rawLines.length < 2 || rawLines.length > 50) return drop('lines must be 2..50');
            var lines = [];
            var totalDebit = 0, totalCredit = 0;
            for (var j = 0; j < rawLines.length; j++) {
                var l = rawLines[j];
                if (!isObj(l)) return drop('line ' + j + ' not an object');
                var accountCode = codeStr(l.accountCode, 'entry[' + i + '].line[' + j + '].accountCode');
                if (!seenCodes.has(accountCode)) return drop('unknown account ' + (accountCode || '(blank)'));
                var debit = (l.debit === undefined || l.debit === null || l.debit === '') ? 0 : num(l.debit, 'entry[' + i + '].line[' + j + '].debit');
                var credit = (l.credit === undefined || l.credit === null || l.credit === '') ? 0 : num(l.credit, 'entry[' + i + '].line[' + j + '].credit');
                if (debit === null || credit === null) return drop('non-finite amount');
                if (debit < 0 || credit < 0 || debit > MAX_AMOUNT || credit > MAX_AMOUNT) return drop('amount out of bounds');
                totalDebit += debit;
                totalCredit += credit;
                lines.push({ accountCode: accountCode, debit: debit, credit: credit, note: str(l.note, 120, 'entry[' + i + '].line[' + j + '].note') });
            }
            if (totalDebit <= 0 || Math.abs(totalDebit - totalCredit) >= 0.01 - 1e-9) {
                return drop('unbalanced or zero entry');
            }
            var id = codeStr(en.id, 'entry[' + i + '].id');
            if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
                dropped.coercions++;
                err('entry[' + i + ']: invalid id renamed to JV-restored-' + (i + 1));
                id = 'JV-restored-' + (i + 1);
            }
            if (seenIds.has(id)) {
                var suffix = 2, candidate;
                do {
                    var tail = '-' + suffix++;
                    candidate = id.slice(0, 64 - tail.length) + tail;
                } while (seenIds.has(candidate));
                dropped.coercions++;
                err('entry[' + i + ']: duplicate id ' + id + ' renamed to ' + candidate);
                id = candidate;
            }
            seenIds.add(id);
            entries.push({
                id: id, date: en.date,
                description: str(en.description, 200, 'entry[' + i + '].description'),
                lines: lines
            });
        });

        return {
            book: { companyInfo: companyInfo, accounts: accounts, entries: entries },
            dropped: dropped, errors: errors
        };
    } catch (e) {
        dropped.malformed++;
        err('book: validation failed: ' + (e && e.message ? e.message : String(e)));
        return { book: { companyInfo: { name: '', tagline: '' }, accounts: [], entries: [] }, dropped: dropped, errors: errors };
    }
};
// Total lossy changes in a validator result — every warning toast /
// log sums ALL of these, so truncations, coercions and malformed
// containers are never quieter than outright drops.
window.mmDroppedTotal = function (dropped) {
    if (!dropped || typeof dropped !== 'object') return 0;
    return ['accounts', 'entries', 'truncations', 'coercions', 'malformed']
        .reduce(function (sum, k) {
            var v = Number(dropped[k]);
            return sum + (Number.isFinite(v) && v > 0 ? v : 0);
        }, 0);
};
// Stored entry ids may carry a UUID suffix (JV-011-<uuid>); show
// the short JV-### form, exactly like app.js.
function displayEntryId(id) {
    const m = /^JV-(\d+)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.exec(String(id ?? ''));
    return m ? `JV-${m[1]}` : String(id ?? '');
}
window.mmDisplayEntryId = displayEntryId;

function formatMoney(num) {
    const val = Number(num) || 0;
    return val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Utility: Show Toast Notification

function loadSystemData() {
    // HIGH5: parse everything first, validate, then adopt all at
    // once — a bad parse loads defaults, never half-adopted books.
    // Empty-book guard (same as app.js): a validated book with ZERO
    // accounts is never adopted over books already in memory; on a
    // cold start the template chart is seeded instead, so an
    // empty/invalid saved book cannot blank the dashboard.
    try {
        const savedBiz = localStorage.getItem(STORAGE_KEYS.BIZ_TYPE);
        const savedCompany = localStorage.getItem(STORAGE_KEYS.COMPANY);
        const savedAcc = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
        const savedEnt = localStorage.getItem(STORAGE_KEYS.ENTRIES);

        const nextType = (savedBiz && BUSINESS_TEMPLATES[savedBiz]) ? savedBiz : businessType;
        const tpl = BUSINESS_TEMPLATES[nextType] || BUSINESS_TEMPLATES.trading;
        const parse = v => (v ? JSON.parse(v) : null);
        const parsedCompany = parse(savedCompany);
        const parsedAcc = parse(savedAcc);
        const parsedEnt = parse(savedEnt);

        const validated = window.mmValidateBook({
            companyInfo: parsedCompany ?? { name: tpl.companyName, tagline: tpl.tagline },
            accounts: parsedAcc ?? tpl.accounts,
            entries: parsedEnt ?? tpl.entries
        });
        if (window.mmDroppedTotal(validated.dropped) > 0) {
            console.warn('Money Mind: quarantined invalid saved records', validated);
        }
        if (validated.book.accounts.length === 0) {
            console.warn('Money Mind: saved books were empty/invalid and were not adopted');
            if (!(Array.isArray(accounts) && accounts.length > 0)) {
                businessType = nextType;
                companyInfo = validated.book.companyInfo.name
                    ? validated.book.companyInfo
                    : { name: tpl.companyName, tagline: validated.book.companyInfo.tagline || tpl.tagline };
                accounts = JSON.parse(JSON.stringify(tpl.accounts));
                entries = (parsedAcc === null && parsedEnt === null)
                    ? JSON.parse(JSON.stringify(tpl.entries)) : [];
            }
        } else {
            businessType = nextType;
            companyInfo = validated.book.companyInfo.name
                ? validated.book.companyInfo
                : { name: tpl.companyName, tagline: validated.book.companyInfo.tagline || tpl.tagline };
            accounts = validated.book.accounts;
            entries = validated.book.entries;
        }
    } catch (e) {
        console.error('Error reading localStorage:', e);
        if (!(Array.isArray(accounts) && accounts.length > 0)) {
            const tpl = BUSINESS_TEMPLATES[businessType] || BUSINESS_TEMPLATES.trading;
            if (!BUSINESS_TEMPLATES[businessType]) businessType = 'trading';
            companyInfo = { name: tpl.companyName, tagline: tpl.tagline };
            accounts = JSON.parse(JSON.stringify(tpl.accounts));
            entries = JSON.parse(JSON.stringify(tpl.entries));
        }
    }
    updateBusinessTemplateButtons();
    applyCompanyInfoToUI();
}

function updateBusinessTemplateButtons() {
    // Toggle only the active-state classes. Never assign className:
    // that wiped the buttons' base layout classes, and the sliding
    // indicator (assets/motion.js) keys off .bg-pine-700 — if the
    // indicator is not moved in the same beat, the new active button
    // is white text on light glass (invisible) and the old one is
    // dark text on the pine pill.
    ['trading', 'service', 'manufacturing'].forEach(type => {
        const btn = document.getElementById(`btn-tpl-${type}`);
        if (!btn) return;
        const active = type === businessType;
        btn.classList.toggle('bg-pine-700', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('shadow-sm', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    // Slide the segmented indicator to the (possibly new) active
    // segment now that the active class has actually changed.
    if (typeof window !== 'undefined' && typeof window.mmMoveSegIndicator === 'function') {
        requestAnimationFrame(window.mmMoveSegIndicator);
    }
}

function applyCompanyInfoToUI() {
    document.getElementById('header-company-name').textContent = companyInfo.name;
    document.getElementById('header-company-tagline').textContent = companyInfo.tagline || '';
    document.title = `Money Mind | ${companyInfo.name} - Integrated Accounting System`;

    document.querySelectorAll('.company-name-ref').forEach(el => {
        el.textContent = companyInfo.name;
    });
}

function computeAccountingState() {
    // HIGH6: phantom books can never read "Balanced". Discrepancies:
    // unknown-account lines; invalid-category / invalid normal-balance
    // / duplicate-code accounts; statement that does not match the
    // category (Revenue/Expenses -> Income Statement, else Balance
    // Sheet); normalBalance flipped vs the category default
    // (Assets/Expenses Debit, Liabilities/Equity/Revenue Credit),
    // except recognised contra accounts (see MM_CONTRA_PATTERNS);
    // wash entries (same account debited AND credited in one entry,
    // incl. both sides on one line); sub-cent amounts; unbalanced or
    // zero entries; negative/non-finite amounts; opening balances
    // whose debits do not net against their credits (below).
    //
    // openingBalance convention: signed in the account's NORMAL
    // direction. Positive = an opening balance on the normal side
    // (Debit-normal account: opening debit; Credit-normal: opening
    // credit); negative = an opening balance on the opposite side.
    // Account balance (normal direction) = openingBalance + journal
    // movement in the normal direction, and debitBalance/creditBalance
    // are derived from that total, so trial balance, income statement,
    // balance sheet, ratios and the badge all include openings.
    // Openings are NOT auto-plugged into equity: across accounts they
    // must net debit = credit (e.g. Cash opening debit against Share
    // Capital opening credit); if they do not, the badge flags the
    // discrepancy instead of reading Balanced. The account form does
    // not set openingBalance (it is preserved on edit); the validator
    // keeps a finite one from imported/cloud books.
    const MM_CATEGORIES = ['Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'];
    const MM_DEFAULT_NORMAL = { Assets: 'Debit', Expenses: 'Debit', Liabilities: 'Credit', Equity: 'Credit', Revenue: 'Credit' };
    // Sub-cent = not representable in whole cents. Tolerance scales
    // with magnitude so binary float error on large exact-cent amounts
    // (e.g. 816,000.00) never false-flags, while a real fraction of a
    // cent (816,000.001) still does.
    const isSubCent = v => Math.abs(v * 100 - Math.round(v * 100)) > Math.max(1e-6, Math.abs(v) * 1e-13);
    let discrepancyCount = 0;
    const discrepancyReasons = [];
    const flag = reason => {
        discrepancyCount++;
        if (discrepancyReasons.length < 50) discrepancyReasons.push(reason);
    };
    const accLabel = acc => `${acc?.code ?? '?'} ${acc?.name ?? '(unnamed account)'}`;
    const entryLabel = entry => `entry ${entry?.id ?? '(no id)'}${entry?.date ? ' (' + entry.date + ')' : ''}`;
    const rawAmt = v => {
        const n = Number(v);
        return Number.isFinite(n) ? String(n) : JSON.stringify(v ?? null);
    };
    // Legitimate contra accounts carry the opposite normal balance by
    // design and must NOT flag: Accumulated Depreciation (credit
    // Assets), Allowance for Doubtful Accounts, Sales Returns /
    // Discounts (debit Revenue), Purchase Returns (credit Expenses),
    // Treasury Stock / Owner's Drawings (debit Equity), Discount on
    // Bonds Payable (debit Liabilities). Templates have no contra
    // subCategory, so recognise by subCategory text or account name.
    const MM_CONTRA_PATTERNS = {
        Assets: /accumulated (depreciation|amorti[sz]ation)|allowance for (doubtful|bad)|provision for doubtful|contra/i,
        Liabilities: /discount on (bonds|notes) payable|contra/i,
        Equity: /treasury (stock|shares)|drawings|contra/i,
        Revenue: /sales returns|returns and allowances|sales discounts?|contra/i,
        Expenses: /purchase returns|returns and allowances|purchase discounts?|contra/i
    };
    const isContraAccount = acc => {
        const pat = MM_CONTRA_PATTERNS[acc?.category];
        return !!pat && (pat.test(String(acc?.name ?? '')) || /contra/i.test(String(acc?.subCategory ?? '')));
    };
    let openingDebitTotal = 0;
    let openingCreditTotal = 0;
    const accountMap = Object.create(null);
    // Trend running totals start from the opening balances so the
    // charts agree with the statements from the first entry on.
    let runningRev = 0;
    let runningExp = 0;
    let runningAssets = 0;
    let runningLiabilities = 0;
    (Array.isArray(accounts) ? accounts : []).forEach((acc, accIdx) => {
        if (!acc || typeof acc !== 'object') { flag(`account[${accIdx}]: not an object`); return; }
        if (Object.prototype.hasOwnProperty.call(accountMap, acc.code)) flag(`${accLabel(acc)}: duplicate account code ${acc.code}`);
        const categoryOk = MM_CATEGORIES.includes(acc.category);
        if (!categoryOk) flag(`${accLabel(acc)}: invalid category ${JSON.stringify(acc.category ?? null)}`);
        const normalOk = acc.normalBalance === 'Debit' || acc.normalBalance === 'Credit';
        if (!normalOk) flag(`${accLabel(acc)}: invalid normal balance ${JSON.stringify(acc.normalBalance ?? null)}`);
        if (categoryOk) {
            const expectedStatement = (acc.category === 'Revenue' || acc.category === 'Expenses')
                ? 'Income Statement' : 'Balance Sheet';
            if (acc.statement !== expectedStatement) flag(`${accLabel(acc)}: statement ${JSON.stringify(acc.statement ?? null)} does not match category ${acc.category} (expected ${expectedStatement})`);
            if (normalOk && acc.normalBalance !== MM_DEFAULT_NORMAL[acc.category] && !isContraAccount(acc))
                flag(`${accLabel(acc)}: ${acc.category} account has ${acc.normalBalance} normal balance (expected ${MM_DEFAULT_NORMAL[acc.category]}; not a recognised contra account)`);
        }
        let openingBalance = 0;
        if (acc.openingBalance !== undefined && acc.openingBalance !== null) {
            const rawOpening = (typeof acc.openingBalance === 'number'
                || (typeof acc.openingBalance === 'string' && acc.openingBalance.trim() !== ''))
                ? Number(acc.openingBalance) : NaN;
            if (!Number.isFinite(rawOpening)) flag(`${accLabel(acc)}: opening balance ${JSON.stringify(acc.openingBalance)} is not a finite number`);
            else {
                openingBalance = rawOpening;
                if (isSubCent(openingBalance)) flag(`${accLabel(acc)}: opening balance ${rawAmt(openingBalance)} has a fraction of a cent`);
            }
        }
        // Opening on the debit side, signed: Debit-normal positive
        // opening is a debit; Credit-normal positive is a credit.
        const openingSignedDebit = acc.normalBalance === 'Credit' ? -openingBalance : openingBalance;
        if (openingSignedDebit > 0) openingDebitTotal += openingSignedDebit;
        else openingCreditTotal += -openingSignedDebit;
        if (acc.category === 'Revenue') runningRev += -openingSignedDebit;
        else if (acc.category === 'Expenses') runningExp += openingSignedDebit;
        else if (acc.category === 'Assets') runningAssets += openingSignedDebit;
        else if (acc.category === 'Liabilities') runningLiabilities += -openingSignedDebit;
        accountMap[acc.code] = {
            ...acc,
            openingBalance,
            totalDebit: 0,
            totalCredit: 0,
            debitBalance: 0,
            creditBalance: 0,
            netBalance: openingBalance,
            movements: []
        };
    });
    const openingImbalance = Math.abs(openingDebitTotal - openingCreditTotal);
    if (openingImbalance >= 0.005) flag(`opening balances do not net to zero: debits ${formatMoney(openingDebitTotal)} vs credits ${formatMoney(openingCreditTotal)}, imbalance ${rawAmt(Math.round(openingImbalance * 10000) / 10000)}`);

    const sortedEntries = [...(Array.isArray(entries) ? entries : [])]
        .sort((a, b) => String(a?.date ?? '').localeCompare(String(b?.date ?? '')) || String(a?.id ?? '').localeCompare(String(b?.id ?? '')));

    let grandTotalJournalDebit = 0;
    let grandTotalJournalCredit = 0;

    // Chronological Trend Tracking by Date
    const dateSnapshots = {};

    sortedEntries.forEach(entry => {
        const entryLines = Array.isArray(entry?.lines) ? entry.lines
            : (entry?.lines && typeof entry.lines === 'object' ? Object.values(entry.lines) : []);
        let entryDebit = 0;
        let entryCredit = 0;
        const washByAccount = Object.create(null);
        entryLines.forEach(line => {
            const rawDebit = Number(line?.debit);
            const rawCredit = Number(line?.credit);
            if ((line?.debit !== undefined && line?.debit !== null && line?.debit !== '' && !Number.isFinite(rawDebit))
                || (line?.credit !== undefined && line?.credit !== null && line?.credit !== '' && !Number.isFinite(rawCredit))
                || rawDebit < 0 || rawCredit < 0)
                flag(`${entryLabel(entry)}, account ${line?.accountCode ?? '?'}: invalid/negative amount (debit ${JSON.stringify(line?.debit ?? null)}, credit ${JSON.stringify(line?.credit ?? null)})`);
            const debit = Number.isFinite(rawDebit) && rawDebit > 0 ? rawDebit : 0;
            const credit = Number.isFinite(rawCredit) && rawCredit > 0 ? rawCredit : 0;
            if (debit > 0 && isSubCent(debit)) flag(`${entryLabel(entry)}, account ${line?.accountCode ?? '?'}: debit ${rawAmt(debit)} has a fraction of a cent`);
            if (credit > 0 && isSubCent(credit)) flag(`${entryLabel(entry)}, account ${line?.accountCode ?? '?'}: credit ${rawAmt(credit)} has a fraction of a cent`);
            grandTotalJournalDebit += debit;
            grandTotalJournalCredit += credit;
            entryDebit += debit;
            entryCredit += credit;
            const wash = washByAccount[line?.accountCode]
                || (washByAccount[line?.accountCode] = { debit: 0, credit: 0 });
            wash.debit += debit;
            wash.credit += credit;

            if (accountMap[line.accountCode]) {
                const acc = accountMap[line.accountCode];
                acc.totalDebit += debit;
                acc.totalCredit += credit;

                const delta = acc.normalBalance === 'Debit' ? (debit - credit) : (credit - debit);
                acc.netBalance += delta;

                // Update running category totals for time-series charts
                if (acc.category === 'Revenue') runningRev += (credit - debit);
                else if (acc.category === 'Expenses') runningExp += (debit - credit);
                else if (acc.category === 'Assets') runningAssets += (debit - credit);
                else if (acc.category === 'Liabilities') runningLiabilities += (credit - debit);

                acc.movements.push({
                    date: entry.date,
                    entryId: entry.id,
                    description: line.note ? `${entry.description ?? ''} (${line.note})` : (entry.description ?? ''),
                    debit,
                    credit,
                    runningBalance: acc.netBalance
                });
            } else {
                flag(`${entryLabel(entry)}: line points at unknown account ${line?.accountCode ?? '?'}`);
            }
        });
        // Wash: one account both debited and credited in this entry
        // (two lines, or both sides of a single line) nets to nothing
        // real and must not let the books read Balanced.
        Object.entries(washByAccount).forEach(([code, w]) => {
            if (w.debit > 0 && w.credit > 0)
                flag(`${entryLabel(entry)}: wash — account ${code}${accountMap[code] ? ' ' + accountMap[code].name : ''} is both debited ${formatMoney(w.debit)} and credited ${formatMoney(w.credit)} in the same entry`);
        });
        if (entryDebit <= 0) flag(`${entryLabel(entry)}: zero/empty entry (debits ${formatMoney(entryDebit)}, credits ${formatMoney(entryCredit)})`);
        else if (Math.abs(entryDebit - entryCredit) >= 0.005) flag(`${entryLabel(entry)}: unbalanced — debits ${formatMoney(entryDebit)} vs credits ${formatMoney(entryCredit)}, difference ${rawAmt(Math.round(Math.abs(entryDebit - entryCredit) * 10000) / 10000)}`);

        dateSnapshots[entry.date] = {
            date: entry.date,
            revenue: runningRev,
            expenses: runningExp,
            assets: runningAssets,
            liabilities: runningLiabilities
        };
    });

    const trendSeries = {
        labels: Object.keys(dateSnapshots),
        revenues: Object.values(dateSnapshots).map(d => d.revenue),
        expenses: Object.values(dateSnapshots).map(d => d.expenses),
        assets: Object.values(dateSnapshots).map(d => d.assets),
        liabilities: Object.values(dateSnapshots).map(d => d.liabilities)
    };

    let tbTotalDebitMov = 0;
    let tbTotalCreditMov = 0;
    let tbTotalDebitBal = 0;
    let tbTotalCreditBal = 0;

    Object.values(accountMap).forEach(acc => {
        tbTotalDebitMov += acc.totalDebit;
        tbTotalCreditMov += acc.totalCredit;

        // Balance incl. openingBalance, signed debit-minus-credit:
        // normal-direction netBalance flipped for Credit-normal.
        const signedDebitBalance = acc.normalBalance === 'Credit' ? -acc.netBalance : acc.netBalance;
        if (signedDebitBalance > 0) {
            acc.debitBalance = signedDebitBalance;
            acc.creditBalance = 0;
        } else if (signedDebitBalance < 0) {
            acc.creditBalance = -signedDebitBalance;
            acc.debitBalance = 0;
        } else {
            acc.debitBalance = 0;
            acc.creditBalance = 0;
        }

        tbTotalDebitBal += acc.debitBalance;
        tbTotalCreditBal += acc.creditBalance;
    });

    const revenueAccounts = Object.values(accountMap).filter(a => a.category === 'Revenue');
    const cogsAccounts = Object.values(accountMap).filter(a => a.category === 'Expenses' && a.subCategory === 'Cost of Goods Sold');
    const opexAccounts = Object.values(accountMap).filter(a => a.category === 'Expenses' && a.subCategory !== 'Cost of Goods Sold');

    const totalRevenue = revenueAccounts.reduce((sum, a) => sum + (a.creditBalance - a.debitBalance), 0);
    const totalCOGS = cogsAccounts.reduce((sum, a) => sum + (a.debitBalance - a.creditBalance), 0);
    const grossProfit = totalRevenue - totalCOGS;
    const totalOpex = opexAccounts.reduce((sum, a) => sum + (a.debitBalance - a.creditBalance), 0);
    const totalAllExpenses = totalCOGS + totalOpex;
    const netProfit = totalRevenue - totalAllExpenses;
    const netProfitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    const currentAssets = Object.values(accountMap).filter(a => a.category === 'Assets' && a.subCategory === 'Current Assets');
    const fixedAssets = Object.values(accountMap).filter(a => a.category === 'Assets' && a.subCategory !== 'Current Assets');
    const liabilities = Object.values(accountMap).filter(a => a.category === 'Liabilities');
    const currentLiabilitiesList = liabilities.filter(a => a.subCategory === 'Current Liabilities');
    const equityAccounts = Object.values(accountMap).filter(a => a.category === 'Equity');

    const totalCurrentAssets = currentAssets.reduce((sum, a) => sum + (a.debitBalance - a.creditBalance), 0);
    const totalFixedAssets = fixedAssets.reduce((sum, a) => sum + (a.debitBalance - a.creditBalance), 0);
    const totalAssets = totalCurrentAssets + totalFixedAssets;

    const totalLiabilities = liabilities.reduce((sum, a) => sum + (a.creditBalance - a.debitBalance), 0);
    const totalCurrentLiabilities = currentLiabilitiesList.length > 0
        ? currentLiabilitiesList.reduce((sum, a) => sum + (a.creditBalance - a.debitBalance), 0)
        : totalLiabilities;

    const totalPaidInEquity = equityAccounts.reduce((sum, a) => sum + (a.creditBalance - a.debitBalance), 0);
    const totalEquityWithNetProfit = totalPaidInEquity + netProfit;
    const totalLiabilitiesAndEquity = totalLiabilities + totalEquityWithNetProfit;

    // Inventory total for Quick Ratio calculation
    const inventoryTotal = currentAssets
        .filter(a => String(a.name ?? '').toLowerCase().includes('inventory') || String(a.name ?? '').toLowerCase().includes('prepaid'))
        .reduce((sum, a) => sum + (a.debitBalance - a.creditBalance), 0);

    // Key Financial Ratios
    const currentRatio = totalCurrentLiabilities > 0 ? (totalCurrentAssets / totalCurrentLiabilities) : null;
    const quickRatio = totalCurrentLiabilities > 0 ? ((totalCurrentAssets - inventoryTotal) / totalCurrentLiabilities) : null;
    const debtToEquity = totalEquityWithNetProfit > 0 ? (totalLiabilities / totalEquityWithNetProfit) : null;
    const debtToAssetsPct = totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : 0;
    const roe = totalEquityWithNetProfit > 0 ? (netProfit / totalEquityWithNetProfit) * 100 : null;
    const roa = totalAssets > 0 ? (netProfit / totalAssets) * 100 : null;

    const cashBalance = accountMap['101'] ? (accountMap['101'].debitBalance - accountMap['101'].creditBalance) : 0;
    const hasDiscrepancy = discrepancyCount > 0
        || Math.abs(grandTotalJournalDebit - grandTotalJournalCredit) >= 0.005;
    const isSystemBalanced = !hasDiscrepancy
        && Math.abs(tbTotalDebitBal - tbTotalCreditBal) < 0.01 && Math.abs(totalAssets - totalLiabilitiesAndEquity) < 0.01;

    return {
        accountMap,
        sortedEntries,
        trendSeries,
        grandTotalJournalDebit,
        grandTotalJournalCredit,
        tbTotalDebitMov,
        tbTotalCreditMov,
        tbTotalDebitBal,
        tbTotalCreditBal,
        openingDebitTotal,
        openingCreditTotal,
        openingImbalance,
        revenueAccounts,
        cogsAccounts,
        opexAccounts,
        totalRevenue,
        totalCOGS,
        grossProfit,
        totalOpex,
        totalAllExpenses,
        netProfit,
        netProfitMargin,
        currentAssets,
        fixedAssets,
        liabilities,
        equityAccounts,
        totalCurrentAssets,
        totalFixedAssets,
        totalAssets,
        totalLiabilities,
        totalCurrentLiabilities,
        totalPaidInEquity,
        totalEquityWithNetProfit,
        totalLiabilitiesAndEquity,
        currentRatio,
        quickRatio,
        debtToEquity,
        debtToAssetsPct,
        roe,
        roa,
        cashBalance,
        discrepancyCount,
        discrepancyReasons,
        hasDiscrepancy,
        isSystemBalanced
    };
}

// =====================================================================
// RENDER ALL VIEWS
// =====================================================================

function renderDashboard(state = computeAccountingState()) {
    const kpis = [
        {
            title: 'Total Revenue',
            value: formatMoney(state.totalRevenue),
            sub: 'Period sales & service income',
            icon: 'fa-arrow-trend-up',
            accent: '#0E5B45'
        },
        {
            title: 'Total Costs & Expenses',
            value: formatMoney(state.totalAllExpenses),
            sub: 'All period costs & expenses',
            icon: 'fa-arrow-trend-down',
            accent: '#B3402E'
        },
        {
            title: 'Net Income / (Loss)',
            value: formatMoney(state.netProfit),
            sub: `Net Profit Margin: ${state.netProfitMargin.toFixed(1)}%`,
            icon: 'fa-sack-dollar',
            accent: state.netProfit >= 0 ? '#0E5B45' : '#B3402E'
        },
        {
            title: 'Available Cash Balance',
            value: formatMoney(state.cashBalance),
            sub: 'Cash & Bank Account (101)',
            icon: 'fa-wallet',
            accent: '#35755A'
        },
        {
            title: 'Total Assets',
            value: formatMoney(state.totalAssets),
            sub: 'Current + Fixed Assets',
            icon: 'fa-building',
            accent: '#14503B'
        },
        {
            title: 'Total Liabilities',
            value: formatMoney(state.totalLiabilities),
            sub: 'Vendor payables & accruals',
            icon: 'fa-hand-holding-dollar',
            accent: '#B98A2F'
        },
        {
            title: 'Shareholders\' Equity',
            value: formatMoney(state.totalEquityWithNetProfit),
            sub: 'Paid-in capital + net income',
            icon: 'fa-chart-line',
            accent: '#1E6449'
        },
        {
            title: 'Accounting Balance Status',
            value: state.isSystemBalanced ? 'Balanced 100% ✓' : (mmSidesEqual(state.tbTotalDebitBal, state.tbTotalCreditBal) && mmSidesEqual(state.totalAssets, state.totalLiabilitiesAndEquity) ? 'Discrepancy ⚠' : 'Unbalanced ✗'),
            sub: state.hasDiscrepancy ? mmDiscrepancyReasonsText(state, 1) : `Posted Entries: ${entries.length}`,
            icon: 'fa-scale-balanced',
            accent: state.isSystemBalanced ? '#0E5B45' : '#B3402E'
        }
    ];

    const kpiSpans = ['kpi-wide', '', 'kpi-hero', '', '', '', 'kpi-wide', 'kpi-wide'];
    document.getElementById('kpi-grid').innerHTML = kpis.map((kpi, i) => `
        <div class="mm-kpi ${kpiSpans[i] || ''} ${String(kpi.value).trim().startsWith('-') ? 'is-negative' : ''}" style="--kpi-accent:${kpi.accent};--d:${i}">
            <div class="mm-kpi-label"><span>${esc(kpi.title)}</span></div>
            <div class="mm-kpi-value">${esc(kpi.value)}</div>
            <p class="mm-kpi-sub">${esc(kpi.sub)}</p>
        </div>
    `).join('');

    // Render 4 Financial Ratios Cards
    const crVal = state.currentRatio !== null ? `${state.currentRatio.toFixed(2)}x` : 'N/A (No Debt)';
    const qrVal = state.quickRatio !== null ? `${state.quickRatio.toFixed(2)}x` : 'N/A';
    const crBadge = state.currentRatio === null
        ? { text: 'Debt-Free', cls: 'bg-pine-100 text-pine-800' }
        : state.currentRatio >= 1.5
            ? { text: 'Strong Liquidity', cls: 'bg-pine-100 text-pine-800' }
            : state.currentRatio >= 1.0
                ? { text: 'Adequate', cls: 'bg-brass-100 text-brass-800' }
                : { text: 'Low Liquidity', cls: 'bg-rose-100 text-rose-800' };

    const levVal = state.debtToEquity !== null ? `${state.debtToEquity.toFixed(2)}x` : 'N/A';
    const levBadge = state.debtToEquity === null
        ? { text: 'N/A', cls: 'bg-stone-100 text-stone-700' }
        : state.debtToEquity <= 1.0
            ? { text: 'Conservative', cls: 'bg-pine-100 text-pine-800' }
            : state.debtToEquity <= 2.0
                ? { text: 'Moderate', cls: 'bg-brass-100 text-brass-800' }
                : { text: 'High Leverage', cls: 'bg-rose-100 text-rose-800' };

    const roeVal = state.roe !== null ? `${state.roe.toFixed(2)}%` : 'N/A';
    const roeBadge = state.roe === null
        ? { text: 'N/A', cls: 'bg-stone-100 text-stone-700' }
        : state.roe >= 15
            ? { text: 'Excellent Return', cls: 'bg-pine-100 text-pine-800' }
            : state.roe > 0
                ? { text: 'Positive Return', cls: 'bg-pine-100 text-pine-800' }
                : { text: 'Negative Return', cls: 'bg-rose-100 text-rose-800' };

    const roaVal = state.roa !== null ? `${state.roa.toFixed(2)}%` : 'N/A';
    const roaBadge = state.roa === null
        ? { text: 'N/A', cls: 'bg-stone-100 text-stone-700' }
        : state.roa >= 8
            ? { text: 'High Efficiency', cls: 'bg-pine-100 text-pine-800' }
            : state.roa > 0
                ? { text: 'Profitable', cls: 'bg-pine-100 text-pine-800' }
                : { text: 'Loss Making', cls: 'bg-rose-100 text-rose-800' };

    const ratios = [
        {
            title: 'Liquidity Ratio (Current)',
            formula: 'Current Assets ÷ Current Liabilities',
            value: crVal,
            sub: `Quick Ratio (Acid-Test): ${qrVal}`,
            badge: crBadge,
            icon: 'fa-droplet',
            accent: 'text-pine-700 bg-pine-50 border-pine-200'
        },
        {
            title: 'Financial Leverage (D/E)',
            formula: 'Total Liabilities ÷ Shareholders\' Equity',
            value: levVal,
            sub: `Debt-to-Assets Ratio: ${state.debtToAssetsPct.toFixed(1)}%`,
            badge: levBadge,
            icon: 'fa-scale-unbalanced',
            accent: 'text-brass-700 bg-brass-50 border-brass-200'
        },
        {
            title: 'Return on Equity (ROE)',
            formula: 'Net Income ÷ Shareholders\' Equity',
            value: roeVal,
            sub: `Net Profit: ${formatMoney(state.netProfit)}`,
            badge: roeBadge,
            icon: 'fa-percent',
            accent: 'text-pine-700 bg-pine-50 border-pine-200'
        },
        {
            title: 'Return on Assets (ROA)',
            formula: 'Net Income ÷ Total Assets',
            value: roaVal,
            sub: `Total Assets: ${formatMoney(state.totalAssets)}`,
            badge: roaBadge,
            icon: 'fa-chart-column',
            accent: 'text-pine-700 bg-pine-50 border-pine-200'
        }
    ];

    document.getElementById('ratios-grid').innerHTML = ratios.map((r, i) => `
        <div class="mm-ratio mm-ratio-row" style="--d:${i}">
            <div class="flex items-center justify-between gap-2 mb-3">
                <span class="eyebrow" style="color:#55655C">${esc(r.title)}</span>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${r.badge.cls}">${esc(r.badge.text)}</span>
            </div>
            <div class="mm-ratio-value">${esc(r.value)}</div>
            <div class="text-[11px] font-mono mt-1.5" style="color:#A39B88">${esc(r.formula)}</div>
            <div class="text-xs font-semibold mt-3 pt-3" style="color:#3D4A44;border-top:1px solid #EFE9DC">${esc(r.sub)}</div>
        </div>
    `).join('');

    const recent = [...state.sortedEntries].reverse().slice(0, 5);
    const recentBody = document.getElementById('dashboard-recent-entries');
    const dateChip = (d) => {
        const dt = new Date(d + 'T00:00:00');
        if (isNaN(dt)) return `<div class="mm-date-chip"><b>—</b><span>${esc(d)}</span></div>`;
        return `<div class="mm-date-chip"><b>${dt.getDate()}</b><span>${dt.toLocaleDateString('en-US', { month: 'short' })} ${String(dt.getFullYear()).slice(2)}</span></div>`;
    };
    if (recent.length === 0) {
        recentBody.innerHTML = `<div class="mm-empty"><div class="mm-empty-mark"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#0E5B45"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#B98A2F"/></svg></div><div class="mm-empty-title">No entries yet</div><p class="mm-empty-sub">Posted journal entries will appear here, newest first.</p></div>`;
    } else {
        recentBody.innerHTML = recent.map((ent, i) => {
            const total = ent.lines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
            const accountsSummary = ent.lines.map(l => {
                const acc = state.accountMap[l.accountCode];
                return esc(acc ? acc.name : l.accountCode);
            }).join(' / ');
            return `
                <div class="mm-tl-item" style="--d:${i}">
                    ${dateChip(ent.date)}
                    <div class="mm-tl-rail"><span class="mm-tl-dot"></span></div>
                    <div>
                        <div class="mm-tl-title">${esc(ent.description)}</div>
                        <div class="mm-tl-sub">${esc(displayEntryId(ent.id))} · ${accountsSummary}</div>
                    </div>
                    <div class="mm-tl-amount">${formatMoney(total)}<small>Posted</small></div>
                </div>`;
        }).join('');
    }

    renderDashboardCharts(state);
}

function renderDashboardCharts(state) {
    Chart.defaults.font.family = 'Inter, sans-serif';
    Chart.defaults.color = '#55655C';
    const areaFill = (hex) => (context) => {
        const { ctx, chartArea } = context.chart;
        if (!chartArea) return hex + '22';
        const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
        g.addColorStop(0, hex + '4D');
        g.addColorStop(1, hex + '00');
        return g;
    };
    const tooltipStyle = {
        backgroundColor: '#06231B', titleFont: { weight: '800', size: 12 },
        bodyFont: { weight: '700', size: 12.5 }, padding: 12, cornerRadius: 11,
        displayColors: false, caretSize: 6
    };
    // Direct series labels at line ends / doughnut arcs — no legend boxes.
    if (!Chart.registry.plugins.get('mmDirectLabels')) Chart.register({
        id: 'mmDirectLabels',
        afterDatasetsDraw(chart) {
            const { ctx } = chart;
            ctx.save(); ctx.font = '800 11px Inter, sans-serif'; ctx.textBaseline = 'middle';
            if (chart.config.type === 'line') {
                chart.data.datasets.forEach((ds, di) => {
                    const pts = chart.getDatasetMeta(di).data;
                    if (!pts.length) return;
                    const last = pts[pts.length - 1];
                    ctx.fillStyle = ds.borderColor; ctx.textAlign = 'left';
                    ctx.fillText(ds.label.replace('Cumulative ', ''), last.x + 10, last.y);
                });
            } else if (chart.config.type === 'doughnut') {
                const meta = chart.getDatasetMeta(0);
                chart.data.labels.forEach((label, i) => {
                    const arc = meta.data[i]; if (!arc) return;
                    const mid = (arc.startAngle + arc.endAngle) / 2, r = arc.outerRadius + 14;
                    const x = arc.x + Math.cos(mid) * r, y = arc.y + Math.sin(mid) * r;
                    ctx.fillStyle = '#3D4A44';
                    ctx.textAlign = Math.cos(mid) >= 0 ? 'left' : 'right';
                    ctx.fillText(label.replace(' & Retained Profit', ''), x, y);
                });
            }
            ctx.restore();
        }
    });
    const drawIn = { duration: 850, easing: 'easeOutQuart', delay: (c) => c.datasetIndex * 140 };

    // 1. Revenue & Expenses Time-Series Line Chart
    const ctxTrend1 = document.getElementById('revExpTrendChart').getContext('2d');
    if (revExpTrendChartInstance) revExpTrendChartInstance.destroy();

    revExpTrendChartInstance = new Chart(ctxTrend1, {
        type: 'line',
        data: {
            labels: state.trendSeries.labels,
            datasets: [
                {
                    label: 'Cumulative Revenue',
                    data: state.trendSeries.revenues,
                    borderColor: '#1E6449',
                    backgroundColor: areaFill('#1E6449'),
                    borderWidth: 3,
                    pointRadius: 0, pointBackgroundColor: '#F7F4EE', pointBorderWidth: 2.5,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.38
                },
                {
                    label: 'Cumulative Expenses',
                    data: state.trendSeries.expenses,
                    borderColor: '#B3402E',
                    backgroundColor: areaFill('#B3402E'),
                    borderWidth: 3,
                    pointRadius: 0, pointBackgroundColor: '#F7F4EE', pointBorderWidth: 2.5,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.38
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            animation: drawIn,
            layout: { padding: { right: 118, top: 6 } },
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...tooltipStyle,
                    callbacks: {
                        label: ctx => ` ${ctx.dataset.label}: ${formatMoney(ctx.raw)}`
                    }
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: '#EFE9DC' } },
                x: { grid: { display: false } }
            }
        }
    });

    // 2. Assets & Liabilities Time-Series Line Chart
    const ctxTrend2 = document.getElementById('assetsLiabTrendChart').getContext('2d');
    if (assetsLiabTrendChartInstance) assetsLiabTrendChartInstance.destroy();

    assetsLiabTrendChartInstance = new Chart(ctxTrend2, {
        type: 'line',
        data: {
            labels: state.trendSeries.labels,
            datasets: [
                {
                    label: 'Total Assets',
                    data: state.trendSeries.assets,
                    borderColor: '#0E5B45',
                    backgroundColor: areaFill('#0E5B45'),
                    borderWidth: 3,
                    pointRadius: 0, pointBackgroundColor: '#F7F4EE', pointBorderWidth: 2.5,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.38
                },
                {
                    label: 'Total Liabilities',
                    data: state.trendSeries.liabilities,
                    borderColor: '#B98A2F',
                    backgroundColor: areaFill('#B98A2F'),
                    borderWidth: 3,
                    pointRadius: 0, pointBackgroundColor: '#F7F4EE', pointBorderWidth: 2.5,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.38
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            animation: drawIn,
            layout: { padding: { right: 118, top: 6 } },
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...tooltipStyle,
                    callbacks: {
                        label: ctx => ` ${ctx.dataset.label}: ${formatMoney(ctx.raw)}`
                    }
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: '#EFE9DC' } },
                x: { grid: { display: false } }
            }
        }
    });

    // 3. Summary Bar Chart (Income Statement)
    const ctx1 = document.getElementById('incomeChart').getContext('2d');
    if (incomeChartInstance) incomeChartInstance.destroy();

    incomeChartInstance = new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: ['Total Revenue', 'Total Expenses', 'Net Income'],
            datasets: [{
                label: 'Amount',
                data: [
                    state.totalRevenue,
                    state.totalAllExpenses,
                    state.netProfit
                ],
                backgroundColor: [
                    'rgba(30, 100, 73, 0.88)',
                    'rgba(179, 64, 46, 0.88)',
                    'rgba(14, 91, 69, 0.92)'
                ],
                borderRadius: 13, borderSkipped: false,
                maxBarThickness: 56
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...tooltipStyle,
                    callbacks: {
                        label: ctx => ` ${formatMoney(ctx.raw)}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#EFE9DC' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });

    // 4. Financial Position Structure Doughnut Chart
    const ctx2 = document.getElementById('balanceChart').getContext('2d');
    if (balanceChartInstance) balanceChartInstance.destroy();

    balanceChartInstance = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: ['Current Assets', 'Fixed Assets', 'Liabilities', 'Equity & Retained Profit'],
            datasets: [{
                data: [
                    Math.max(0, state.totalCurrentAssets),
                    Math.max(0, state.totalFixedAssets),
                    Math.max(0, state.totalLiabilities),
                    Math.max(0, state.totalEquityWithNetProfit)
                ],
                backgroundColor: [
                    '#5C8F73',
                    '#0E3D2E',
                    '#B98A2F',
                    '#1E6449'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '68%', hoverOffset: 10,
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...tooltipStyle,
                    callbacks: {
                        label: ctx => ` ${ctx.label}: ${formatMoney(ctx.raw)}`
                    }
                }
            }
        }
    });
}

// ---------------------------------------------------------------------
// RENDER TAB 2: GENERAL JOURNAL
// ---------------------------------------------------------------------

function renderIncomeStatement(state = computeAccountingState()) {
    const netEl = document.getElementById('is-header-net-profit');
    netEl.textContent = formatMoney(state.netProfit);
    netEl.className = `text-2xl font-extrabold tabular-nums ${state.netProfit >= 0 ? 'text-pine-400' : 'text-rose-400'}`;

    const isSingleStep = (businessType === 'service');
    const badgeEl = document.getElementById('is-mode-badge');
    const titleEl = document.getElementById('is-report-title');
    const subEl = document.getElementById('is-report-subtitle');

    if (isSingleStep) {
        badgeEl.textContent = 'Single-Step Format (Service)';
        titleEl.textContent = 'Single-Step Income Statement (Profit & Loss)';
        subEl.textContent = 'Groups all Service Revenues together and subtracts all Expenses in a single step to determine Net Income';
    } else {
        badgeEl.textContent = 'Multi-Step Format (Trading / Industrial)';
        titleEl.textContent = 'Multi-Step Income Statement (Profit & Loss)';
        subEl.textContent = 'Separates Gross Profit (Sales − Cost of Goods Sold) from Operating Expenses to evaluate core margin';
    }

    const pct = (val) => state.totalRevenue > 0 ? `${((val / state.totalRevenue) * 100).toFixed(1)}%` : '0.0%';
    let html = '';

    if (isSingleStep) {
        html += `
            <tr class="stmt-section">
                <td colspan="3" class="py-3 px-4 flex items-center gap-2">
                    <i class="fa-solid fa-circle-plus text-pine-600"></i>
                    <span>Revenues</span>
                </td>
            </tr>
        `;
        state.revenueAccounts.forEach(acc => {
            const val = acc.creditBalance - acc.debitBalance;
            html += `
                <tr class="hover:bg-pine-50/30 transition">
                    <td class="py-2.5 px-6 text-stone-700 font-medium">${esc(acc.name)} <span class="text-xs font-mono text-stone-400">(${esc(acc.code)})</span></td>
                    <td class="py-2.5 px-4 text-right font-bold tabular-nums text-stone-800">${formatMoney(val)}</td>
                    <td class="py-2.5 px-4 text-right tabular-nums text-stone-500">${pct(val)}</td>
                </tr>
            `;
        });
        html += `
            <tr class="stmt-total">
                <td class="py-3 px-4">Total Revenues</td>
                <td class="py-3 px-4 text-right tabular-nums text-base">${formatMoney(state.totalRevenue)}</td>
                <td class="py-3 px-4 text-right tabular-nums">100.0%</td>
            </tr>
        `;

        const allExpenseAccounts = [...state.cogsAccounts, ...state.opexAccounts];
        html += `
            <tr class="stmt-section">
                <td colspan="3" class="py-3 px-4 flex items-center gap-2">
                    <i class="fa-solid fa-circle-minus text-rose-600"></i>
                    <span>Expenses</span>
                </td>
            </tr>
        `;
        allExpenseAccounts.forEach(acc => {
            const val = acc.debitBalance - acc.creditBalance;
            html += `
                <tr class="hover:bg-rose-50/30 transition">
                    <td class="py-2.5 px-6 text-stone-700 font-medium">${esc(acc.name)} <span class="text-xs font-mono text-stone-400">(${esc(acc.code)})</span></td>
                    <td class="py-2.5 px-4 text-right font-bold tabular-nums text-stone-800">${formatMoney(val)}</td>
                    <td class="py-2.5 px-4 text-right tabular-nums text-stone-500">${pct(val)}</td>
                </tr>
            `;
        });
        html += `
            <tr class="stmt-total">
                <td class="py-3 px-4">Total Expenses</td>
                <td class="py-3 px-4 text-right tabular-nums text-base text-rose-800">(${formatMoney(state.totalAllExpenses)})</td>
                <td class="py-3 px-4 text-right tabular-nums">${pct(state.totalAllExpenses)}</td>
            </tr>
        `;

        html += `
            <tr class="stmt-grand">
                <td class="py-4 px-4">${state.netProfit >= 0 ? 'Net Income (Total Revenues − Total Expenses)' : 'Net Loss (Total Revenues − Total Expenses)'}</td>
                <td class="py-4 px-4 text-right tabular-nums text-lg">${formatMoney(state.netProfit)}</td>
                <td class="py-4 px-4 text-right tabular-nums">${pct(state.netProfit)}</td>
            </tr>
        `;
    } else {
        html += `
            <tr class="stmt-section">
                <td colspan="3" class="py-3 px-4 flex items-center gap-2">
                    <i class="fa-solid fa-1 text-xs w-5 h-5 rounded-full bg-pine-600 text-white inline-flex items-center justify-center"></i>
                    <span>Operating Revenues (Sales)</span>
                </td>
            </tr>
        `;
        state.revenueAccounts.forEach(acc => {
            const val = acc.creditBalance - acc.debitBalance;
            html += `
                <tr class="hover:bg-pine-50/30 transition">
                    <td class="py-2.5 px-6 text-stone-700 font-medium">${esc(acc.name)} <span class="text-xs font-mono text-stone-400">(${esc(acc.code)})</span></td>
                    <td class="py-2.5 px-4 text-right font-bold tabular-nums text-stone-800">${formatMoney(val)}</td>
                    <td class="py-2.5 px-4 text-right tabular-nums text-stone-500">${pct(val)}</td>
                </tr>
            `;
        });
        html += `
            <tr class="stmt-total">
                <td class="py-3 px-4">Net Sales Revenue</td>
                <td class="py-3 px-4 text-right tabular-nums text-base">${formatMoney(state.totalRevenue)}</td>
                <td class="py-3 px-4 text-right tabular-nums">100.0%</td>
            </tr>
        `;

        html += `
            <tr class="stmt-section">
                <td colspan="3" class="py-3 px-4 flex items-center gap-2">
                    <i class="fa-solid fa-2 text-xs w-5 h-5 rounded-full bg-brass-600 text-white inline-flex items-center justify-center"></i>
                    <span>Cost of Goods Sold (COGS)</span>
                </td>
            </tr>
        `;
        state.cogsAccounts.forEach(acc => {
            const val = acc.debitBalance - acc.creditBalance;
            html += `
                <tr class="hover:bg-brass-50/30 transition">
                    <td class="py-2.5 px-6 text-stone-700 font-medium">Less: ${esc(acc.name)} <span class="text-xs font-mono text-stone-400">(${esc(acc.code)})</span></td>
                    <td class="py-2.5 px-4 text-right font-bold tabular-nums text-brass-800">(${formatMoney(val)})</td>
                    <td class="py-2.5 px-4 text-right tabular-nums text-stone-500">${pct(val)}</td>
                </tr>
            `;
        });

        html += `
            <tr class="stmt-section">
                <td class="py-3.5 px-4">Gross Profit (Net Sales − Cost of Goods Sold)</td>
                <td class="py-3.5 px-4 text-right tabular-nums text-pine-900">${formatMoney(state.grossProfit)}</td>
                <td class="py-3.5 px-4 text-right tabular-nums text-pine-900">${pct(state.grossProfit)}</td>
            </tr>
        `;

        html += `
            <tr class="stmt-section">
                <td colspan="3" class="py-3 px-4 flex items-center gap-2">
                    <i class="fa-solid fa-3 text-xs w-5 h-5 rounded-full bg-rose-600 text-white inline-flex items-center justify-center"></i>
                    <span>Operating Expenses (SG&A)</span>
                </td>
            </tr>
        `;
        state.opexAccounts.forEach(acc => {
            const val = acc.debitBalance - acc.creditBalance;
            html += `
                <tr class="hover:bg-rose-50/30 transition">
                    <td class="py-2.5 px-6 text-stone-700 font-medium">${esc(acc.name)} <span class="text-xs font-mono text-stone-400">(${esc(acc.code)})</span></td>
                    <td class="py-2.5 px-4 text-right font-bold tabular-nums text-stone-800">${formatMoney(val)}</td>
                    <td class="py-2.5 px-4 text-right tabular-nums text-stone-500">${pct(val)}</td>
                </tr>
            `;
        });
        html += `
            <tr class="stmt-total">
                <td class="py-3 px-4">Total Operating Expenses</td>
                <td class="py-3 px-4 text-right tabular-nums text-rose-800">(${formatMoney(state.totalOpex)})</td>
                <td class="py-3 px-4 text-right tabular-nums">${pct(state.totalOpex)}</td>
            </tr>
        `;

        html += `
            <tr class="stmt-grand">
                <td class="py-4 px-4">${state.netProfit >= 0 ? 'Net Income (Gross Profit − Operating Expenses)' : 'Net Loss'}</td>
                <td class="py-4 px-4 text-right tabular-nums text-lg">${formatMoney(state.netProfit)}</td>
                <td class="py-4 px-4 text-right tabular-nums">${pct(state.netProfit)}</td>
            </tr>
        `;
    }

    document.getElementById('income-statement-tbody').innerHTML = html;
}

// ---------------------------------------------------------------------
// RENDER TAB 6: BALANCE SHEET
// ---------------------------------------------------------------------

// Equation equality is purely arithmetic (rounded to cents); a flagged
// discrepancy (wash/sub-cent/contra/opening/unknown) is a separate signal
// and must never make an equal equation read as "sides are not equal".
function mmSidesEqual(a, b) { return Math.abs(a - b) < 0.005; }
function mmDiscrepancyReasonsText(state, max = 3) {
    const reasons = [...(state.discrepancyReasons || [])];
    if (!reasons.length && Math.abs(state.grandTotalJournalDebit - state.grandTotalJournalCredit) >= 0.005)
        reasons.push(`journal debits ${formatMoney(state.grandTotalJournalDebit)} and credits ${formatMoney(state.grandTotalJournalCredit)} differ by ${formatMoney(Math.abs(state.grandTotalJournalDebit - state.grandTotalJournalCredit))}`);
    if (!reasons.length) return '';
    const shown = reasons.slice(0, max).join('; ');
    const more = state.discrepancyCount > max ? ` (+${state.discrepancyCount - max} more)` : '';
    return shown + more;
}
function mmDiscrepancyNote(state) {
    const text = mmDiscrepancyReasonsText(state);
    return text ? 'Discrepancy: ' + text + '.' : '';
}
function renderBalanceSheet(state = computeAccountingState()) {
    const banner = document.getElementById('bs-equation-banner');
    const bsDiff = Math.abs(state.totalAssets - state.totalLiabilitiesAndEquity);
    const isBalanced = mmSidesEqual(state.totalAssets, state.totalLiabilitiesAndEquity);

    if (isBalanced) {
        banner.className = 'mm-equation'; banner.style.cssText = 'background:var(--pine-ink);color:#F7F4EE;box-shadow:var(--shadow-lift)';
        banner.innerHTML = `
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-circle-check text-2xl text-pine-600"></i>
                <div>
                    <div class="font-extrabold text-sm">Accounting Equation Balanced (Assets = Liabilities + Shareholders' Equity)</div>
                    <div class="text-xs text-pine-700">${state.hasDiscrepancy ? esc(mmDiscrepancyNote(state)) : "Net Profit from the Income Statement is automatically retained within Shareholders' Equity."}</div>
                </div>
            </div>
            <div class="font-extrabold text-sm tabular-nums bg-white px-4 py-1.5 rounded-xl border border-pine-200">
                ${formatMoney(state.totalAssets)} = ${formatMoney(state.totalLiabilitiesAndEquity)}
            </div>
        `;
    } else {
        banner.className = 'mm-equation'; banner.style.cssText = 'background:var(--red-soft);color:#7A2A1D;border:1px solid #EBC9BF';
        banner.innerHTML = `
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-triangle-exclamation text-2xl text-rose-600"></i>
                <div class="font-extrabold text-sm">Warning: Balance Sheet sides are not equal!</div>
            </div>
            <div class="font-extrabold text-sm tabular-nums">Difference: ${formatMoney(bsDiff)}</div>
        `;
    }

    let assetsHtml = `<tr class="stmt-section"><td colspan="2" class="py-2 px-3 rounded-lg">Current Assets</td></tr>`;
    state.currentAssets.forEach(acc => {
        const val = acc.debitBalance - acc.creditBalance;
        assetsHtml += `
            <tr class="hover:bg-stone-50">
                <td class="py-2.5 px-4 text-stone-700">${esc(acc.name)} (${esc(acc.code)})</td>
                <td class="py-2.5 px-3 text-right font-bold tabular-nums text-stone-900">${formatMoney(val)}</td>
            </tr>
        `;
    });
    assetsHtml += `
        <tr class="stmt-total">
            <td class="py-2.5 px-3">Total Current Assets</td>
            <td class="py-2.5 px-3 text-right tabular-nums">${formatMoney(state.totalCurrentAssets)}</td>
        </tr>
        <tr class="stmt-section"><td colspan="2" class="py-2 px-3 pt-4">Fixed Assets</td></tr>
    `;
    state.fixedAssets.forEach(acc => {
        const val = acc.debitBalance - acc.creditBalance;
        assetsHtml += `
            <tr class="hover:bg-stone-50">
                <td class="py-2.5 px-4 text-stone-700">${esc(acc.name)} (${esc(acc.code)})</td>
                <td class="py-2.5 px-3 text-right font-bold tabular-nums text-stone-900">${formatMoney(val)}</td>
            </tr>
        `;
    });
    assetsHtml += `
        <tr class="stmt-total">
            <td class="py-2.5 px-3">Total Fixed Assets</td>
            <td class="py-2.5 px-3 text-right tabular-nums">${formatMoney(state.totalFixedAssets)}</td>
        </tr>
    `;
    document.getElementById('bs-assets-tbody').innerHTML = assetsHtml;
    document.getElementById('bs-total-assets').textContent = formatMoney(state.totalAssets);

    let leHtml = `<tr class="stmt-section"><td colspan="2" class="py-2 px-3">Current Liabilities</td></tr>`;
    state.liabilities.forEach(acc => {
        const val = acc.creditBalance - acc.debitBalance;
        leHtml += `
            <tr class="hover:bg-stone-50">
                <td class="py-2.5 px-4 text-stone-700">${esc(acc.name)} (${esc(acc.code)})</td>
                <td class="py-2.5 px-3 text-right font-bold tabular-nums text-stone-900">${formatMoney(val)}</td>
            </tr>
        `;
    });
    leHtml += `
        <tr class="stmt-total">
            <td class="py-2.5 px-3">Total Liabilities</td>
            <td class="py-2.5 px-3 text-right tabular-nums">${formatMoney(state.totalLiabilities)}</td>
        </tr>
        <tr class="stmt-section"><td colspan="2" class="py-2 px-3 pt-4">Shareholders' Equity</td></tr>
    `;
    state.equityAccounts.forEach(acc => {
        const val = acc.creditBalance - acc.debitBalance;
        leHtml += `
            <tr class="hover:bg-stone-50">
                <td class="py-2.5 px-4 text-stone-700">${esc(acc.name)} (${esc(acc.code)})</td>
                <td class="py-2.5 px-3 text-right font-bold tabular-nums text-stone-900">${formatMoney(val)}</td>
            </tr>
        `;
    });
    leHtml += `
        <tr class="bg-pine-50/70 hover:bg-pine-50">
            <td class="py-2.5 px-4 font-bold text-pine-800 flex items-center gap-1.5">
                <i class="fa-solid fa-link text-xs"></i>
                <span>Net Period Profit (From Income Statement)</span>
            </td>
            <td class="py-2.5 px-3 text-right font-extrabold tabular-nums text-pine-700">${formatMoney(state.netProfit)}</td>
        </tr>
        <tr class="stmt-total">
            <td class="py-2.5 px-3">Total Shareholders' Equity</td>
            <td class="py-2.5 px-3 text-right tabular-nums">${formatMoney(state.totalEquityWithNetProfit)}</td>
        </tr>
    `;
    document.getElementById('bs-liab-equity-tbody').innerHTML = leHtml;
    document.getElementById('bs-total-liab-equity').textContent = formatMoney(state.totalLiabilitiesAndEquity);
}

// ---------------------------------------------------------------------


// =====================================================================
// LIVE DASHBOARD (driven by mm-cloud.js)
// =====================================================================
// The old standalone start-up that used to live here (signed QR
// snapshot in the URL, localStorage heartbeat polling, a ?data=<url>
// arbitrary-URL fetch, and a direct Firebase subscribe against
// undefined config) was dead code: mm-cloud.js nulls window.onload
// and drives this page itself — signed-in live view via adopt() +
// renderLiveDashboard(), public QR view via the shared/<token> node
// with its 30-minute expiry, calling lockDashboard() when it ends.
// Only the three functions with live callers remain:
//   renderLiveDashboard / lockDashboard  <- mm-cloud.js
//   showVisitorView                      <- dashboard.html tab buttons

function lockDashboard() {
    document.getElementById('dash-header').style.display = 'none';
    document.getElementById('dashboard-main').style.display = 'none';
    document.getElementById('dash-footer').style.display = 'none';
    const s = document.getElementById('expired-screen');
    s.classList.remove('hidden');
    s.classList.add('flex');
}

function renderLiveDashboard() {
    const state = computeAccountingState();
    const badge = document.getElementById('global-balance-badge');
    if (state.isSystemBalanced) {
        badge.className = 'mm-stamp is-balanced'; badge.style.color = '';
        badge.innerHTML = `<span>Balanced · 100%</span>`;
    } else {
        badge.className = 'mm-stamp is-off'; badge.style.color = '';
        badge.innerHTML = `<span>Discrepancy</span>`;
    }
    renderDashboard(state);
    renderIncomeStatement(state);
    renderBalanceSheet(state);
    const el = document.getElementById('last-updated');
    if (el) el.textContent = 'Updated ' + new Date().toLocaleTimeString();
}

// Visitor view toggle: Dashboard / Income Statement / Balance
// Sheet. All views are read-only; no other tab exists in this file.
function showVisitorView(view) {
    const views = { dashboard: 'view-dashboard', income: 'view-income', balance: 'view-balance' };
    Object.keys(views).forEach(key => {
        document.getElementById(views[key]).classList.toggle('hidden', key !== view);
        // Toggle only .mm-active (the sliding indicator in motion.js
        // keys off it); assigning className wiped base classes and
        // fought with motion.js doing the same in reverse.
        const btn = document.getElementById('visitor-tab-' + key);
        btn.classList.toggle('mm-active', key === view);
        btn.setAttribute('aria-pressed', key === view ? 'true' : 'false');
    });
}

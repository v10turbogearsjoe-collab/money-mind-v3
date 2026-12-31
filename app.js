/* Money Mind — app.js: shared by both editions (multi at root, company in /company/).
   Extracted verbatim from the HTML pages; edit here once, both editions update. */
// 1. INITIAL DATA: Business Templates (Trading, Service, Manufacturing)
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
// Each company type keeps its own books. Switching type saves the
// current books here and restores the target type's books as they
// were left, instead of wiping everything back to sample data.
let booksByType = {};
let revExpTrendChartInstance = null;
let assetsLiabTrendChartInstance = null;
let incomeChartInstance = null;
let balanceChartInstance = null;

// Storage Keys
const STORAGE_KEYS = {
    BIZ_TYPE: 'erp_lite_en_biztype_v1',
    COMPANY: 'erp_lite_en_company_v1',
    ACCOUNTS: 'erp_lite_en_accounts_v1',
    ENTRIES: 'erp_lite_en_entries_v1',
    BOOKS: 'erp_lite_en_books_v1'
};

// Utility: Format Number with 2 decimals and thousands separator
        // Escape user-entered text before it goes into innerHTML (stored-XSS guard).
const escCode = v => String(v ?? '').replace(/[^A-Za-z0-9_-]/g, '');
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
function formatMoney(num) {
    const val = Number(num) || 0;
    return val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Utility: Show Toast Notification
function showToast(message, type = 'success', action = null) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const bgClass = type === 'success' ? 'bg-pine-600' : (type === 'error' ? 'bg-rose-600' : 'bg-pine-800');
    const icon = type === 'success' ? 'fa-circle-check' : (type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info');

    toast.className = `${bgClass} mm-toast-${type} text-white px-5 py-3.5 flex items-center gap-3 text-sm font-bold pointer-events-auto`;
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${esc(message)}</span>`;
    let dismissed = false;
    const dismiss = () => {
        if (dismissed) return; dismissed = true;
        toast.style.transition = 'opacity .3s, transform .3s';
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px) scale(.96)';
        setTimeout(() => toast.remove(), 300);
    };
    if (action && action.label && typeof action.onClick === 'function') {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mm-toast-undo';
        btn.textContent = action.label;
        btn.addEventListener('click', () => { dismiss(); action.onClick(); });
        toast.appendChild(btn);
    }
    container.appendChild(toast);
    setTimeout(dismiss, action ? 6500 : (type === 'error' ? 5200 : 3200));
}

// Utility: Custom Confirmation Modal
function showConfirmModal(title, message, onConfirm, onCancel) {
    const modal = document.getElementById('confirm-modal');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-message').textContent = message;

    modal.classList.remove('hidden');
    modal.classList.add('flex');

    const confirmBtn = document.getElementById('modal-confirm');
    const cancelBtn = document.getElementById('modal-cancel');

    const cleanup = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        confirmBtn.onclick = null;
        cancelBtn.onclick = null;
    };

    cancelBtn.onclick = () => { cleanup(); if (onCancel) onCancel(); };
    confirmBtn.onclick = () => {
        cleanup();
        onConfirm();
    };
}

// Load Data from LocalStorage or Seed Defaults.
// HIGH5: parse everything first, validate, then adopt all at once —
// a bad parse loads defaults with a toast, never half-adopted books.
// Empty-book guard: a validated book with ZERO accounts is never
// adopted (the app itself can never save one — the last account
// cannot be deleted), so an empty/invalid local book cannot wipe
// books already in memory, brick the app with no chart of accounts,
// or be persisted back over the saved books by the next save.
// In-memory books win; otherwise the template chart is seeded and
// the damage is toasted loudly. Per-type books that validate empty
// are preserved verbatim in booksByType (quarantined, not adopted —
// the type switch refuses them) so a later save cannot overwrite
// them with an empty book either.
// Preserve raw records + hold cloud saving (mm-cloud enforces the
// hold in attemptPush/flushPush/mirror) so a sanitized state can
// never silently overwrite quarantined records. Accumulates with
// any earlier backup instead of replacing it.
function mmPreserveQuarantine(raw, dropped, source, errors) {
    window.mmQuarantineHold = true;
    try {
        const mmAt = STORAGE_KEYS.ENTRIES.indexOf('@');
        const mmSuf = mmAt >= 0 ? STORAGE_KEYS.ENTRIES.slice(mmAt) : '';
        if (!mmSuf) return;
        // Persisted/shared hold flag (cycle-2): other tabs and reloads
        // must see the hold, not just this tab's in-memory flag.
        try { localStorage.setItem('mm_quarantine_hold' + mmSuf, '1'); } catch (e) {}
        let previous = null;
        try { previous = JSON.parse(localStorage.getItem('mm_quarantine' + mmSuf) || 'null'); } catch (e) {}
        const payload = JSON.stringify(previous
            ? { at: Date.now(), source, dropped, raw, previous }
            : { at: Date.now(), source, dropped, raw });
        if (payload.length < 2000000) localStorage.setItem('mm_quarantine' + mmSuf, payload);
        else {
            // Too large to preserve locally: never silent. Persist an
            // incomplete flag (mm-cloud repeats the warning on load
            // and demands an extra explicit acknowledge naming the
            // records as NOT backed up).
            try {
                localStorage.setItem('mm_quarantine_incomplete' + mmSuf, JSON.stringify({
                    at: Date.now(), source, dropped,
                    reason: (errors && errors[0]) || ''
                }));
            } catch (e3) {}
            showToast('WARNING: the quarantine backup was TOO LARGE to store on this device' +
                (previous ? ' (the earlier backup was kept; these newest records are not in it)'
                          : ' (no local backup of these records exists)') +
                '. Cloud saving stays paused — do NOT acknowledge until the records are safely exported elsewhere.', 'error');
        }
    } catch (e) {
        try {
            const mmAt2 = STORAGE_KEYS.ENTRIES.indexOf('@');
            const mmSuf2 = mmAt2 >= 0 ? STORAGE_KEYS.ENTRIES.slice(mmAt2) : '';
            if (mmSuf2) localStorage.setItem('mm_quarantine_incomplete' + mmSuf2, JSON.stringify({
                at: Date.now(), source, dropped, reason: (errors && errors[0]) || ''
            }));
        } catch (e3) {}
        try { showToast('WARNING: the quarantine backup could not be stored on this device (storage full/blocked). Cloud saving stays paused — do NOT acknowledge until the records are safely exported elsewhere.', 'error'); } catch (e2) {}
    }
}
// First validator reason(s) for quarantine toasts (mirrors mm-cloud).
function mmQuarantineReasonText(errors) {
    const list = (Array.isArray(errors) ? errors : []).filter(e => typeof e === 'string' && e);
    if (!list.length) return '';
    return ' Reason: ' + list.slice(0, 3).join('; ') +
        (list.length > 3 ? ' (+' + (list.length - 3) + ' more)' : '') + '.';
}

function loadSystemData() {
    let loadFailed = false;
    let emptyGuarded = false;
    let droppedTotal = 0;
    const loadErrors = [];
    const rawCount = v => (Array.isArray(v) ? v.length
        : (v && typeof v === 'object' ? Object.keys(v).length : 0));
    try {
        const savedBiz = localStorage.getItem(STORAGE_KEYS.BIZ_TYPE);
        const savedCompany = localStorage.getItem(STORAGE_KEYS.COMPANY);
        const savedAcc = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
        const savedEnt = localStorage.getItem(STORAGE_KEYS.ENTRIES);
        const savedBooks = localStorage.getItem(STORAGE_KEYS.BOOKS);

        const nextType = (savedBiz && BUSINESS_TEMPLATES[savedBiz]) ? savedBiz : businessType;
        const tpl = BUSINESS_TEMPLATES[nextType] || BUSINESS_TEMPLATES.trading;
        const parse = v => (v ? JSON.parse(v) : null);
        // Any throw here aborts before a single global is touched.
        const parsedCompany = parse(savedCompany);
        const parsedAcc = parse(savedAcc);
        const parsedEnt = parse(savedEnt);
        const parsedBooks = parse(savedBooks);

        const validated = window.mmValidateBook({
            companyInfo: parsedCompany ?? { name: tpl.companyName, tagline: tpl.tagline },
            accounts: parsedAcc ?? tpl.accounts,
            entries: parsedEnt ?? tpl.entries
        });
        droppedTotal += window.mmDroppedTotal(validated.dropped);
        (validated.errors || []).forEach(e => loadErrors.push(e));
        let nextCompany = validated.book.companyInfo.name
            ? validated.book.companyInfo
            : { name: tpl.companyName, tagline: validated.book.companyInfo.tagline || tpl.tagline };
        let nextAccounts = validated.book.accounts;
        let nextEntries = validated.book.entries;
        if (nextAccounts.length === 0) {
            // Empty validated book: never adopt it. Keep whatever is
            // already in memory; on a cold start seed the template
            // chart (with no sample entries if saved entries existed
            // but their accounts are gone — never invent books).
            emptyGuarded = true;
            if (Array.isArray(accounts) && accounts.length > 0) {
                nextCompany = companyInfo;
                nextAccounts = accounts;
                nextEntries = entries;
            } else {
                nextAccounts = JSON.parse(JSON.stringify(tpl.accounts));
                nextEntries = (parsedAcc === null && parsedEnt === null)
                    ? JSON.parse(JSON.stringify(tpl.entries)) : [];
            }
        }

        const nextBooks = {};
        if (parsedBooks && typeof parsedBooks === 'object' && !Array.isArray(parsedBooks)) {
            ['trading', 'service', 'manufacturing'].forEach(type => {
                if (!Object.prototype.hasOwnProperty.call(parsedBooks, type)) return;
                const rawBook = parsedBooks[type];
                const v = window.mmValidateBook(rawBook); // entriesEmpty rides along
                droppedTotal += window.mmDroppedTotal(v.dropped);
                (v.errors || []).forEach(e => loadErrors.push(type + ' books: ' + e));
                if (v.book.accounts.length === 0
                    && rawBook && typeof rawBook === 'object'
                    && (rawCount(rawBook.accounts) > 0 || rawCount(rawBook.entries) > 0)) {
                    // Quarantine-preserve: keep the saved book exactly
                    // as stored instead of an empty validated shell,
                    // so saving cannot persist the empty book over it.
                    // promptSwitchBusinessTemplate refuses to adopt it.
                    emptyGuarded = true;
                    nextBooks[type] = rawBook;
                    return;
                }
                if (!v.book.companyInfo.name) {
                    const t = BUSINESS_TEMPLATES[type];
                    v.book.companyInfo = { name: t.companyName, tagline: v.book.companyInfo.tagline || t.tagline };
                }
                nextBooks[type] = v.book;
            });
        }

        businessType = nextType;
        companyInfo = nextCompany;
        accounts = nextAccounts;
        entries = nextEntries;
        booksByType = nextBooks;
        // Seed this type's snapshot only when there is none, or the
        // saved one held nothing at all. A quarantined raw book (above)
        // is left exactly as stored, never persisted over.
        const rawCurrent = parsedBooks && parsedBooks[businessType];
        if (!booksByType[businessType]
            || (rawCurrent && typeof rawCurrent === 'object'
                && rawCount(rawCurrent.accounts) === 0
                && rawCount(rawCurrent.entries) === 0)) {
            booksByType[businessType] = JSON.parse(JSON.stringify({ companyInfo, accounts, entries }));
        }
    } catch (e) {
        console.error('Error reading localStorage:', e);
        loadFailed = true;
        if (!(Array.isArray(accounts) && accounts.length > 0)) {
            // Cold start with damaged storage: seed defaults. With
            // books already in memory, keep them — a failed re-read
            // must never wipe live books.
            const tpl = BUSINESS_TEMPLATES[businessType] || BUSINESS_TEMPLATES.trading;
            if (!BUSINESS_TEMPLATES[businessType]) businessType = 'trading';
            companyInfo = { name: tpl.companyName, tagline: tpl.tagline };
            accounts = JSON.parse(JSON.stringify(tpl.accounts));
            entries = JSON.parse(JSON.stringify(tpl.entries));
            booksByType = { [businessType]: JSON.parse(JSON.stringify({ companyInfo, accounts, entries })) };
        }
    }
    updateBusinessTemplateButtons();
    applyCompanyInfoToUI();
    if (loadFailed || emptyGuarded || droppedTotal > 0) {
        // Preserve the raw saved data + hold cloud saving in ALL of
        // these branches (previously the emptyGuarded branch skipped
        // the hold, so the next flush overwrote the quarantined
        // records with the sanitized/template state).
        mmPreserveQuarantine({
            company: localStorage.getItem(STORAGE_KEYS.COMPANY),
            accounts: localStorage.getItem(STORAGE_KEYS.ACCOUNTS),
            entries: localStorage.getItem(STORAGE_KEYS.ENTRIES),
            books: localStorage.getItem(STORAGE_KEYS.BOOKS)
        }, Math.max(droppedTotal, 1), loadFailed ? 'damaged local cache' : 'local cache', loadErrors);
    }
    if (loadFailed) {
        showToast('Saved data on this device was damaged, so the sample books were loaded instead. Nothing was half-loaded, and cloud saving is held \u2014 export the quarantine backup first (Quarantine button, bottom-right); do NOT acknowledge without exporting.', 'error');
    } else if (emptyGuarded) {
        showToast(`Saved books on this device were empty or invalid and were NOT loaded over your books (${droppedTotal} record(s) quarantined).${mmQuarantineReasonText(loadErrors)} Nothing was overwritten; cloud saving is held \u2014 export the quarantine backup first (Quarantine button, bottom-right); do NOT acknowledge without exporting.`, 'error');
    } else if (droppedTotal > 0) {
        showToast(`Some saved records were invalid and were quarantined (${droppedTotal} dropped/fixed) so they cannot break your books.${mmQuarantineReasonText(loadErrors)} Cloud saving is held \u2014 export the quarantine backup first (Quarantine button, bottom-right); do NOT acknowledge without exporting.`, 'error');
    }
}

function saveSystemData() {
    // HIGH3: mark unsaved local work; mm-cloud clears this only after
    // a successful push, so a remote adopt cannot silently eat it.
    // Interface with mm-cloud.js: it may provide window.mmMarkDirty()
    // to persist the dirty flag + data fingerprint (so a reload can
    // tell unsaved work apart without trusting the device clock);
    // call it when present, and always set window.mmDirty as the
    // in-memory fallback its arbitration checks.
    window.mmDirty = true;
    if (typeof window.mmMarkDirty === 'function') window.mmMarkDirty();
    if (!booksByType || typeof booksByType !== 'object' || Array.isArray(booksByType)) booksByType = {};
    // Keep this type's books snapshot current so switching away
    // and back restores them exactly as left. Empty-book guard: an
    // in-memory book with zero accounts never replaces a saved
    // per-type book that still has accounts.
    const prevTypeBook = booksByType[businessType];
    if (!(Array.isArray(accounts) && accounts.length === 0
        && prevTypeBook && Array.isArray(prevTypeBook.accounts)
        && prevTypeBook.accounts.length > 0)) {
        booksByType[businessType] = JSON.parse(JSON.stringify({ companyInfo, accounts, entries }));
    }
    try {
        localStorage.setItem(STORAGE_KEYS.BIZ_TYPE, businessType);
        localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(companyInfo));
        localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
        localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
        localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(booksByType));
        // Last-save stamp, scoped like the storage keys: mm-cloud.js
        // suffixes STORAGE_KEYS values with '@edition@uid' on enter,
        // so derive the same suffix from ENTRIES (everything from
        // its first '@' onward) -> 'mm_last_save@edition@uid'.
        const mmAt = STORAGE_KEYS.ENTRIES.indexOf('@');
        const mmSuf = mmAt >= 0 ? STORAGE_KEYS.ENTRIES.slice(mmAt) : '';
        localStorage.setItem('mm_last_save' + mmSuf, String(Date.now()));
    } catch (e) {
        console.error('Error saving to localStorage:', e);
        showToast('Could not save on this device (storage full or blocked). Your latest change may not survive a refresh.', 'error');
    }
    if (typeof pushToCloud === 'function') pushToCloud();
}


// =====================================================================
// BUSINESS MODEL SWITCHER
// =====================================================================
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

// Books coming back from the cloud / a type switch may have arrays
// stored as objects and may be malformed or hostile: run the shared
// allowlist validator (HIGH5) instead of adopting them verbatim.
function normalizeBook(book) {
    const validated = window.mmValidateBook(book);
    const out = validated.book;
    if (!out.companyInfo.name) {
        out.companyInfo = { name: companyInfo.name, tagline: companyInfo.tagline || '' };
    }
    const droppedTotal = window.mmDroppedTotal(validated.dropped);
    if (droppedTotal > 0) {
        // Type-switch drops: preserve the RAW book and hold cloud
        // saving — otherwise saveSystemData() right after the switch
        // pushes the sanitized book over the quarantined records.
        console.warn('Money Mind: quarantined invalid records', validated);
        mmPreserveQuarantine(book, droppedTotal, 'type-switch books', validated.errors);
        showToast(`Some records in those books were invalid and were quarantined (${droppedTotal} dropped/fixed).${mmQuarantineReasonText(validated.errors)} Cloud saving is held \u2014 export the quarantine backup first via the Quarantine button (bottom-right); do NOT acknowledge without exporting.`, 'error');
    }
    return out;
}

function promptSwitchBusinessTemplate(newType) {
    if (newType === businessType) {
        showToast(`Already using the ${BUSINESS_TEMPLATES[newType].label} template.`, 'info');
        return;
    }
    const tpl = BUSINESS_TEMPLATES[newType];
    const isFormatName = newType === 'service' ? 'Single-Step Income Statement' : 'Multi-Step Income Statement';
    if (!booksByType || typeof booksByType !== 'object' || Array.isArray(booksByType)) booksByType = {};
    const saved = booksByType[newType];

    showConfirmModal(
        `Switch to ${tpl.label} Template?`,
        saved
            ? `This will switch the Income Statement to "${isFormatName}" and restore your ${tpl.label} books exactly as you left them. Your current books are kept safe — switching back restores them.`
            : `This will switch the Income Statement to "${isFormatName}" and load the ${tpl.label} Chart of Accounts & sample entries. Your current books are kept safe — switching back restores them.`,
        () => {
            // Re-read at confirm time: a remote adopt may have replaced
            // booksByType while this modal was open (stale closure).
            const savedNow = (booksByType && typeof booksByType === 'object' && !Array.isArray(booksByType))
                ? booksByType[newType] : null;
            // Validate the target BEFORE touching anything. Empty-book
            // guard: a saved book that validates to zero accounts is
            // never adopted and never persisted over — stay on the
            // current books, save nothing, overwrite nothing.
            const targetBook = savedNow ? normalizeBook(savedNow) : null;
            if (targetBook && targetBook.accounts.length === 0) {
                updateBusinessTemplateButtons();
                showToast(`Your saved ${tpl.label} books are empty or damaged, so they were not loaded and nothing was overwritten. You are still on your current books.`, 'error');
                return;
            }
            // Save current books before leaving this type (validated,
            // so corruption is never carried into the other books).
            // If validation somehow emptied the current book, keep the
            // raw snapshot instead of an empty shell.
            if (!booksByType || typeof booksByType !== 'object' || Array.isArray(booksByType)) booksByType = {};
            const currentBook = normalizeBook({ companyInfo, accounts, entries });
            booksByType[businessType] = (currentBook.accounts.length === 0
                && Array.isArray(accounts) && accounts.length > 0)
                ? JSON.parse(JSON.stringify({ companyInfo, accounts, entries }))
                : currentBook;
            businessType = newType;
            if (targetBook) {
                companyInfo = targetBook.companyInfo;
                accounts = targetBook.accounts;
                entries = targetBook.entries;
            } else {
                companyInfo = { name: tpl.companyName, tagline: tpl.tagline };
                accounts = JSON.parse(JSON.stringify(tpl.accounts));
                entries = JSON.parse(JSON.stringify(tpl.entries));
            }
            saveSystemData();
            updateBusinessTemplateButtons();
            applyCompanyInfoToUI();
            initJournalFormLines();
            refreshAllViews();
            // QR visitors must see the new type's books live, without
            // regenerating the QR. Mirror explicitly here instead of
            // relying only on the debounced cloud push succeeding.
            if (typeof window.mmMirrorShared === 'function') window.mmMirrorShared();
            showToast(`Switched to ${tpl.label} (${isFormatName})!`, 'success');
        },
        () => {
            // Cancelled: nothing changed — resync buttons + indicator
            // to the type still in use.
            updateBusinessTemplateButtons();
        }
    );
}

// =====================================================================
// COMPANY NAME & TAGLINE MANAGEMENT
// =====================================================================
function applyCompanyInfoToUI() {
    document.getElementById('header-company-name').textContent = companyInfo.name;
    document.getElementById('header-company-tagline').textContent = companyInfo.tagline || '';
    document.title = `Money Mind | ${companyInfo.name} - Integrated Accounting System`;

    document.querySelectorAll('.company-name-ref').forEach(el => {
        el.textContent = companyInfo.name;
    });
}

function toggleCompanyEdit(isEditing) {
    const displayBox = document.getElementById('company-display-box');
    const editForm = document.getElementById('company-edit-form');

    if (isEditing) {
        document.getElementById('input-company-name').value = companyInfo.name;
        document.getElementById('input-company-tagline').value = companyInfo.tagline || '';
        displayBox.classList.add('hidden');
        editForm.classList.remove('hidden');
        document.getElementById('input-company-name').focus();
    } else {
        editForm.classList.add('hidden');
        displayBox.classList.remove('hidden');
    }
}

function saveCompanyInfo(e) {
    e.preventDefault();
    const newName = document.getElementById('input-company-name').value.trim().slice(0, 80);
    const newTagline = document.getElementById('input-company-tagline').value.trim().slice(0, 160);

    if (!newName) {
        showToast('Please enter a company name.', 'error');
        return;
    }

    companyInfo.name = newName;
    companyInfo.tagline = newTagline || 'Integrated Accounting System — Automated Accounting Cycle & Financial Statements';
    saveSystemData();
    applyCompanyInfoToUI();
    toggleCompanyEdit(false);
    showToast(`Company name updated to "${companyInfo.name}" across all reports!`, 'success');
}

// =====================================================================
// CORE ACCOUNTING ENGINE: Computes Trial Balance, Statements, Ratios & Trends
// =====================================================================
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
function refreshAllViews() {
    const state = computeAccountingState();

    document.getElementById('nav-journal-count').textContent = entries.length;
    const globalBadge = document.getElementById('global-balance-badge');
    if (state.isSystemBalanced) {
        globalBadge.className = 'mm-stamp is-balanced'; globalBadge.style.color = '';
        globalBadge.innerHTML = `<span>Balanced · 100%</span>`;
    } else {
        globalBadge.className = 'mm-stamp is-off'; globalBadge.style.color = '';
        globalBadge.innerHTML = `<span>Discrepancy</span>`;
    }

    populateAccountDropdowns();
    renderDashboard(state);
    renderJournalTable(state);
    renderLedgerView(state);
    renderTrialBalance(state);
    renderIncomeStatement(state);
    renderBalanceSheet(state);
    renderChartOfAccounts(state);
    prepareNextEntryNumber();
    if (!document.getElementById('editing-original-code').value) {
        onAccountClassificationChange();
    }
}

function populateAccountDropdowns() {
    const filterSelect = document.getElementById('journal-filter-account');
    const currentFilter = filterSelect.value;
    filterSelect.innerHTML = `<option value="">All Accounts (${accounts.length})</option>` +
        accounts.map(a => `<option value="${esc(a.code)}">${esc(a.code)} - ${esc(a.name)}</option>`).join('');
    filterSelect.value = currentFilter;

    const ledgerSelect = document.getElementById('ledger-account-select');
    const currentLedger = ledgerSelect.value;
    ledgerSelect.innerHTML = accounts.map(a => `<option value="${esc(a.code)}">${esc(a.code)} - ${esc(a.name)} (${esc(a.category)})</option>`).join('');
    if (currentLedger && accounts.some(a => a.code === currentLedger)) {
        ledgerSelect.value = currentLedger;
    } else if (accounts.length > 0) {
        ledgerSelect.value = accounts[0].code;
    }
    renderLedgerChips(ledgerSelect.value);
}

function renderLedgerChips(activeCode) {
    const wrap = document.getElementById('ledger-chips');
    if (!wrap) return;
    wrap.innerHTML = accounts.map(a => `
        <button type="button" role="tab" aria-selected="${a.code === activeCode}" class="mm-chip ${a.code === activeCode ? 'active' : ''}" onclick="openAccountInLedger('${escCode(a.code)}')">
            <span class="code">${esc(a.code)}</span><span>${esc(a.name)}</span>
        </button>`).join('');
    const active = wrap.querySelector('.mm-chip.active');
    if (active) active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
}

// ---------------------------------------------------------------------
// RENDER TAB 3: GENERAL LEDGER
// ---------------------------------------------------------------------
function renderLedgerView(state = computeAccountingState()) {
    const selectedCode = document.getElementById('ledger-account-select').value;
    const acc = state.accountMap[selectedCode];
    if (!acc) return;

    document.getElementById('ledger-table-title').textContent = `Account Ledger: ${acc.name} (${acc.code})`;

    const metaItems = [
        { label: 'Account Code', val: acc.code, color: 'text-pine-800' },
        { label: 'Primary Category', val: acc.category, color: 'text-stone-800' },
        { label: 'Normal Balance', val: acc.normalBalance, color: acc.normalBalance === 'Debit' ? 'text-pine-700' : 'text-pine-700' },
        { label: 'Total Debits', val: formatMoney(acc.totalDebit), color: 'text-pine-700' },
        { label: 'Total Credits', val: formatMoney(acc.totalCredit), color: 'text-pine-700' },
        { label: 'Ending Balance', val: formatMoney(acc.netBalance), color: 'text-pine-900 bg-pine-50' }
    ];
    // Ending balance includes any opening balance (normal direction);
    // show it explicitly so the ledger foots: opening + movements.
    if (acc.openingBalance) {
        metaItems.splice(metaItems.length - 1, 0,
            { label: 'Opening Balance', val: formatMoney(acc.openingBalance), color: 'text-stone-800' });
    }

    document.getElementById('ledger-meta-cards').innerHTML = metaItems.map((m, i) => `
        <div class="mm-meta ${i === metaItems.length - 1 ? 'hero' : ''}">
            <div class="lbl">${m.label}</div>
            <div class="val">${esc(m.val)}</div>
        </div>
    `).join('');
    renderLedgerChips(selectedCode);

    const tbody = document.getElementById('ledger-tbody');
    const tfoot = document.getElementById('ledger-tfoot');
    const chip = (d) => {
        const dt = new Date(d + 'T00:00:00');
        if (isNaN(dt)) return `<div class="mm-date-chip"><b>—</b><span>${esc(d)}</span></div>`;
        return `<div class="mm-date-chip"><b>${dt.getDate()}</b><span>${dt.toLocaleDateString('en-US', { month: 'short' })} ${String(dt.getFullYear()).slice(2)}</span></div>`;
    };

    if (acc.movements.length === 0) {
        tbody.innerHTML = `<div class="mm-empty"><div class="mm-empty-mark"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg></div><div class="mm-empty-title">No movements in this account</div><p class="mm-empty-sub">Post a journal entry touching this account and it will show here with a running balance.</p><button type="button" onclick="switchTab('journal')" class="mm-empty-btn"><i class="fa-solid fa-plus"></i>Record an entry</button></div>`;
        tfoot.innerHTML = '';
    } else {
        tbody.innerHTML = acc.movements.map((mov, i) => `
            <div class="mm-tl-item" style="--d:${Math.min(i, 8)}">
                ${chip(mov.date)}
                <div class="mm-tl-rail"><span class="mm-tl-dot ${mov.credit > 0 ? 'credit' : ''}"></span></div>
                <div>
                    <div class="mm-tl-title">${esc(mov.description)}</div>
                    <div class="mm-tl-sub">${esc(displayEntryId(mov.entryId))} · ${mov.debit > 0 ? 'Debit ' + formatMoney(mov.debit) : 'Credit ' + formatMoney(mov.credit)}</div>
                </div>
                <div class="mm-tl-amount">${formatMoney(mov.runningBalance)}<small>Balance</small></div>
            </div>
        `).join('');

        tfoot.innerHTML = `
            <div class="mm-register-foot">
                <span class="lbl">Account Totals & Ending Balance</span>
                <span>Dr&nbsp;${formatMoney(acc.totalDebit)}</span>
                <span>Cr&nbsp;${formatMoney(acc.totalCredit)}</span>
                <span>${formatMoney(acc.netBalance)} (${esc(acc.normalBalance)})</span>
            </div>`;
    }
}

// ---------------------------------------------------------------------
// RENDER TAB 4: TRIAL BALANCE
// ---------------------------------------------------------------------
function renderTrialBalance(state = computeAccountingState()) {
    const tbody = document.getElementById('trial-balance-tbody');
    const tfoot = document.getElementById('trial-balance-tfoot');
    const badge = document.getElementById('trial-balance-badge');

    const isBalanced = !state.hasDiscrepancy && mmSidesEqual(state.tbTotalDebitBal, state.tbTotalCreditBal);
    if (isBalanced) {
        badge.className = 'px-4 py-2 rounded-xl text-sm font-extrabold flex items-center gap-2 bg-pine-100 text-pine-800 border border-pine-300';
        badge.innerHTML = `<i class="fa-solid fa-circle-check"></i><span>Trial Balance 100% Balanced ✓</span>`;
    } else {
        const diff = Math.abs(state.tbTotalDebitBal - state.tbTotalCreditBal);
        badge.className = 'px-4 py-2 rounded-xl text-sm font-extrabold flex items-center gap-2 bg-rose-100 text-rose-800 border border-rose-300';
        badge.innerHTML = diff >= 0.005
            ? `<i class="fa-solid fa-triangle-exclamation"></i><span>Difference of ${formatMoney(diff)}</span>`
            : `<i class="fa-solid fa-triangle-exclamation"></i><span>Discrepancy: ${esc(mmDiscrepancyReasonsText(state))}</span>`;
    }

    tbody.innerHTML = Object.values(state.accountMap).map(acc => `
        <tr class="hover:bg-stone-50 transition">
            <td class="py-3 px-4 font-mono text-xs font-bold text-stone-500 border-r border-stone-100">${esc(acc.code)}</td>
            <td class="py-3 px-4 font-bold text-pine-900 border-r border-stone-100">
                <button onclick="openAccountInLedger('${escCode(acc.code)}')" class="hover:underline text-left flex items-center gap-1.5" title="Inspect in General Ledger">
                    <span>${esc(acc.name)}</span>
                    <i class="fa-solid fa-arrow-up-right-from-square text-[10px] text-stone-400"></i>
                </button>
            </td>
            <td class="py-3 px-4 text-xs font-semibold text-stone-600 border-r border-stone-100">${esc(acc.category)}</td>
            <td class="py-3 px-4 text-right tabular-nums text-stone-700 border-r border-stone-100">${formatMoney(acc.totalDebit)}</td>
            <td class="py-3 px-4 text-right tabular-nums text-stone-700 border-r border-stone-100">${formatMoney(acc.totalCredit)}</td>
            <td class="py-3 px-4 text-right font-extrabold tabular-nums border-r border-stone-100 ${acc.debitBalance > 0 ? 'text-pine-700 bg-pine-50/30' : 'text-stone-300'}">
                ${acc.debitBalance > 0 ? formatMoney(acc.debitBalance) : '0.00'}
            </td>
            <td class="py-3 px-4 text-right font-extrabold tabular-nums ${acc.creditBalance > 0 ? 'text-pine-700 bg-pine-50/30' : 'text-stone-300'}">
                ${acc.creditBalance > 0 ? formatMoney(acc.creditBalance) : '0.00'}
            </td>
        </tr>
    `).join('');

    // Balance columns include opening balances; movement columns do
    // not. Show the opening row so the table visibly foots.
    const openingRow = (state.openingDebitTotal > 0 || state.openingCreditTotal > 0) ? `
        <tr>
            <td colspan="3" class="py-2 px-4 text-right text-stone-500">Opening Balances (included in balances):</td>
            <td class="py-2 px-4 text-right tabular-nums text-stone-500">—</td>
            <td class="py-2 px-4 text-right tabular-nums text-stone-500">—</td>
            <td class="py-2 px-4 text-right tabular-nums text-stone-500">${formatMoney(state.openingDebitTotal)}</td>
            <td class="py-2 px-4 text-right tabular-nums text-stone-500">${formatMoney(state.openingCreditTotal)}</td>
        </tr>` : '';
    tfoot.innerHTML = openingRow + `
        <tr>
            <td colspan="3" class="py-4 px-4 text-right">Trial Balance Grand Totals:</td>
            <td class="py-4 px-4 text-right tabular-nums">${formatMoney(state.tbTotalDebitMov)}</td>
            <td class="py-4 px-4 text-right tabular-nums">${formatMoney(state.tbTotalCreditMov)}</td>
            <td class="py-4 px-4 text-right tabular-nums text-pine-800 bg-pine-100/60">${formatMoney(state.tbTotalDebitBal)}</td>
            <td class="py-4 px-4 text-right tabular-nums text-pine-800 bg-pine-100/60">${formatMoney(state.tbTotalCreditBal)}</td>
        </tr>
    `;
}

function openAccountInLedger(code) {
    document.getElementById('ledger-account-select').value = code;
    switchTab('ledger');
}

// ---------------------------------------------------------------------
// RENDER TAB 7: CHART OF ACCOUNTS
// ---------------------------------------------------------------------
const CATEGORY_PREFIX_MAP = {
    'Assets': '1',
    'Liabilities': '2',
    'Equity': '3',
    'Revenue': '4',
    'Expenses': '5'
};

function generateNextAccountCode(category) {
    const prefix = CATEGORY_PREFIX_MAP[category] || '9';
    let maxSeq = 0;

    accounts.forEach(acc => {
        if (acc.code && acc.code.startsWith(prefix) && /^\d+$/.test(acc.code)) {
            const num = parseInt(acc.code, 10);
            if (num > maxSeq) maxSeq = num;
        }
    });

    if (maxSeq === 0) {
        return `${prefix}01`;
    }

    let candidate = maxSeq + 1;
    while (accounts.some(a => a.code === String(candidate))) {
        candidate++;
    }
    return String(candidate);
}

function onAccountClassificationChange() {
    const fullType = document.getElementById('acc-full-type').value;
    const [category] = fullType.split('|');

    const natureSelect = document.getElementById('acc-nature');
    natureSelect.value = (category === 'Assets' || category === 'Expenses') ? 'Debit' : 'Credit';

    const originalCode = document.getElementById('editing-original-code').value;
    const codeInput = document.getElementById('acc-code');

    if (!originalCode) {
        codeInput.value = generateNextAccountCode(category);
    } else {
        const origAcc = accounts.find(a => a.code === originalCode);
        if (origAcc && origAcc.category === category) {
            codeInput.value = origAcc.code;
        } else {
            codeInput.value = generateNextAccountCode(category);
        }
    }
}

function startEditAccount(code) {
    const acc = accounts.find(a => a.code === code);
    if (!acc) return;

    document.getElementById('editing-original-code').value = acc.code;
    document.getElementById('acc-code').value = acc.code;
    document.getElementById('acc-name').value = acc.name;

    const combinedVal = `${acc.category}|${acc.subCategory}`;
    const typeSelect = document.getElementById('acc-full-type');
    if ([...typeSelect.options].some(o => o.value === combinedVal)) {
        typeSelect.value = combinedVal;
    }
    document.getElementById('acc-nature').value = acc.normalBalance;

    const card = document.getElementById('account-form-card');
    card.classList.remove('border-stone-200');
    card.classList.add('border-brass-400', 'bg-brass-50/20');

    document.getElementById('account-form-title').innerHTML = `
        <i class="fa-solid fa-pen-to-square text-brass-600"></i>
        <span>Edit Account: ${esc(acc.name)} (${esc(acc.code)})</span>
    `;
    document.getElementById('account-form-subtitle').textContent = 'Update the account name, classification, or normal balance (changing category updates the account code prefix automatically).';
    document.getElementById('cancel-edit-account-btn').classList.remove('hidden');

    const submitBtn = document.getElementById('acc-submit-btn');
    submitBtn.className = 'w-full py-2.5 px-4 rounded-xl bg-brass-600 hover:bg-brass-700 text-white font-bold text-sm transition flex items-center justify-center gap-1.5 shadow-sm';
    submitBtn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i><span>Save Changes</span>`;

    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cancelEditAccount() {
    document.getElementById('editing-original-code').value = '';
    document.getElementById('acc-name').value = '';
    document.getElementById('acc-full-type').selectedIndex = 0;
    onAccountClassificationChange();

    const card = document.getElementById('account-form-card');
    card.classList.remove('border-brass-400', 'bg-brass-50/20');
    card.classList.add('border-stone-200');

    document.getElementById('account-form-title').innerHTML = `
        <i class="fa-solid fa-folder-plus text-pine-600"></i>
        <span>Add New Account to Chart of Accounts</span>
    `;
    document.getElementById('account-form-subtitle').textContent = 'Select the classification and enter the account name — the system automatically assigns the sequential account code.';
    document.getElementById('cancel-edit-account-btn').classList.add('hidden');

    const submitBtn = document.getElementById('acc-submit-btn');
    submitBtn.className = 'w-full py-2.5 px-4 rounded-xl bg-pine-800 hover:bg-pine-700 text-white font-bold text-sm transition flex items-center justify-center gap-1.5 shadow-sm';
    submitBtn.innerHTML = `<i class="fa-solid fa-plus"></i><span>Add Account</span>`;
}

document.getElementById('add-account-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const originalCode = document.getElementById('editing-original-code').value;
    const name = document.getElementById('acc-name').value.trim().slice(0, 80);
    const fullType = document.getElementById('acc-full-type').value;
    const [category, subCategory] = fullType.split('|');
    const normalBalance = document.getElementById('acc-nature').value;
    const statement = (category === 'Revenue' || category === 'Expenses') ? 'Income Statement' : 'Balance Sheet';

    let code = document.getElementById('acc-code').value.trim();
    if (!originalCode) {
        code = generateNextAccountCode(category);
    }

    if (!code || !name) {
        showToast('Please enter the account name.', 'error');
        return;
    }

    if (originalCode) {
        if (code !== originalCode && accounts.some(a => a.code === code)) {
            code = generateNextAccountCode(category);
        }

        const idx = accounts.findIndex(a => a.code === originalCode);
        if (idx !== -1) {
            const prevOpening = accounts[idx].openingBalance;
            if (prevOpening && Number(prevOpening) !== 0 && normalBalance !== accounts[idx].normalBalance) {
                showToast(`Cannot flip the normal balance of "${accounts[idx].name}": it has an opening balance (${formatMoney(prevOpening)}) that would silently invert. Clear the opening balance first (admin/import) or create a new account.`, 'error');
                return;
            }
            accounts[idx] = { code, name, category, subCategory, normalBalance, statement };
            if (prevOpening !== undefined && prevOpening !== null) accounts[idx].openingBalance = prevOpening;
            if (code !== originalCode) {
                entries.forEach(ent => {
                    ent.lines.forEach(line => {
                        if (line.accountCode === originalCode) {
                            line.accountCode = code;
                        }
                    });
                });
            }
        }

        accounts.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
        saveSystemData();
        cancelEditAccount();
        initJournalFormLines();
        refreshAllViews();
        showToast(`Account "${name}" (${code}) updated successfully!`, 'success');
    } else {
        if (accounts.length >= 500) {
            showToast('Chart of accounts is full (500 accounts max). Delete an unused account before adding another.', 'error');
            return;
        }
        accounts.push({ code, name, category, subCategory, normalBalance, statement });
        accounts.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
        saveSystemData();

        document.getElementById('acc-name').value = '';
        onAccountClassificationChange();

        initJournalFormLines();
        refreshAllViews();
        showToast(`Account "${name}" added with auto-generated code (${code})!`, 'success');
    }
});

function confirmDeleteAccount(code) {
    const acc = accounts.find(a => a.code === code);
    if (!acc) return;
    if (accounts.length <= 1) {
        showToast('Cannot delete the last account — the chart of accounts must keep at least one account.', 'error');
        return;
    }

    if (acc.openingBalance && Number(acc.openingBalance) !== 0) {
        showToast(`Cannot delete "${acc.name}": it carries an opening balance (${formatMoney(acc.openingBalance)}). Deleting it would destroy that balance and unbalance the books.`, 'error');
        return;
    }
    const usedInEntries = entries.filter(ent => ent.lines.some(l => l.accountCode === code));
    if (usedInEntries.length > 0) {
        const entryIds = usedInEntries.map(e => e.id).join(', ');
        showToast(`Cannot delete "${acc.name}" because it is linked to ${usedInEntries.length} journal entr${usedInEntries.length > 1 ? 'ies' : 'y'} (${entryIds}).`, 'error');
        return;
    }

    showConfirmModal(
        'Delete Account',
        `Are you sure you want to permanently delete "${acc.name}" (${acc.code}) from the Chart of Accounts?`,
        () => {
            accounts = accounts.filter(a => a.code !== code);
            if (document.getElementById('editing-original-code').value === code) {
                cancelEditAccount();
            }
            saveSystemData();
            onAccountClassificationChange();
            initJournalFormLines();
            refreshAllViews();
            showToast(`Account "${acc.name}" removed from Chart of Accounts.`, 'info');
        }
    );
}

function renderChartOfAccounts(state = computeAccountingState()) {
    const searchQuery = (document.getElementById('accounts-search')?.value || '').toLowerCase().trim();
    let list = Object.values(state.accountMap);

    if (searchQuery) {
        list = list.filter(a =>
            String(a.code ?? '').toLowerCase().includes(searchQuery) ||
            String(a.name ?? '').toLowerCase().includes(searchQuery) ||
            String(a.category ?? '').toLowerCase().includes(searchQuery) ||
            String(a.subCategory ?? '').toLowerCase().includes(searchQuery)
        );
    }

    document.getElementById('accounts-count-badge').textContent = `${list.length} Account${list.length === 1 ? '' : 's'}`;
    const tbody = document.getElementById('accounts-tbody');

    if (list.length === 0) {
        tbody.innerHTML = `<div class="mm-empty" style="grid-column:1/-1"><div class="mm-empty-mark"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg></div><div class="mm-empty-title">No accounts match</div><p class="mm-empty-sub">Try a different code or name, or clear the search.</p></div>`;
        return;
    }

    tbody.innerHTML = list.map((acc, i) => {
        const hasMovements = acc.movements.length > 0;
        return `
            <div class="mm-acc-card" style="--d:${Math.min(i, 9)}">
                <div class="mm-acc-top">
                    <span class="mm-acc-code">${esc(acc.code)}</span>
                    <span class="mm-acc-cat">${esc(acc.category)}</span>
                </div>
                <div class="mm-acc-name">${esc(acc.name)}</div>
                <div class="mm-acc-sub">${esc(acc.subCategory)} · ${esc(acc.statement)}</div>
                <div class="mm-acc-bal"><span>${formatMoney(acc.netBalance)}</span><small>${esc(acc.normalBalance)} balance</small></div>
                <div class="mm-acc-actions no-print">
                    <button onclick="startEditAccount('${escCode(acc.code)}')" title="Edit Account"><i class="fa-solid fa-pen-to-square"></i> Edit</button>
                    <button onclick="confirmDeleteAccount('${escCode(acc.code)}')" class="del ${hasMovements ? 'is-locked' : ''}" title="${hasMovements ? 'Protected: this account has posted journal entries — click for details' : 'Delete Account'}"><i class="fa-solid fa-trash-can"></i> ${hasMovements ? 'Protected' : 'Delete'}</button>
                </div>
            </div>`;
    }).join('');
}

// ---------------------------------------------------------------------
// EXPORT TO CSV
// ---------------------------------------------------------------------
// Proper CSV cell: always quoted, embedded quotes doubled, and a
// leading = + - @ tab or CR neutralized with an apostrophe so a
// description like "=cmd|..." can never run as a spreadsheet formula.
function csvCell(value) {
    let text = String(value ?? '');
    if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
}
window.mmCsvCell = csvCell;

function exportToCSV() {
    const state = computeAccountingState();
    let csvContent = "\uFEFF";
    csvContent += csvCell(companyInfo.name) + "\n";
    csvContent += ['Entry #', 'Date', 'Account Code', 'Account Name', 'Category', 'Description', 'Debit', 'Credit'].map(csvCell).join(',') + "\n";

    state.sortedEntries.forEach(ent => {
        (Array.isArray(ent.lines) ? ent.lines : []).forEach(line => {
            const acc = state.accountMap[line.accountCode] || { name: '', category: '' };
            csvContent += [ent.id, ent.date, line.accountCode, acc.name, acc.category, ent.description, line.debit, line.credit]
                .map(csvCell).join(',') + "\n";
        });
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const safeName = String(companyInfo.name ?? '').replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_') || 'Money_Mind';
    link.setAttribute('download', `${safeName}_Journal_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('General Journal exported to CSV successfully!', 'success');
}

// ---------------------------------------------------------------------
// RENDER TAB 1: DASHBOARD (KPIs, Financial Ratios & 4 Interactive Charts)
// ---------------------------------------------------------------------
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
        recentBody.innerHTML = `<div class="mm-empty"><div class="mm-empty-mark"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg></div><div class="mm-empty-title">No entries yet</div><p class="mm-empty-sub">Posted journal entries will appear here, newest first.</p><button type="button" onclick="switchTab('journal')" class="mm-empty-btn"><i class="fa-solid fa-plus"></i>Record your first entry</button></div>`;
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
// New entries keep the JV-### display style but carry a UUID suffix
// in their stored id (JV-011-<uuid>), so two devices posting at the
// same time can never create the same id and delete/undo always hit
// exactly one entry. Legacy JV-### ids keep working as-is.
function mmUuid() {
    if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = new Uint8Array(16);
    if (window.crypto && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(bytes);
    else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
function makeUniqueEntryId(displayId) {
    let id;
    do { id = `${displayId}-${mmUuid()}`; } while (entries.some(e => e.id === id));
    return id;
}
function displayEntryId(id) {
    const m = /^JV-(\d+)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.exec(String(id ?? ''));
    return m ? `JV-${m[1]}` : String(id ?? '');
}
window.mmDisplayEntryId = displayEntryId;

let lastAutoEntryNumber = '';
function prepareNextEntryNumber() {
    let maxNum = 0;
    (Array.isArray(entries) ? entries : []).forEach(e => {
        const match = /^JV-(\d+)(?:-|$)/.exec(String(e?.id ?? ''));
        if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) maxNum = num;
        }
    });
    const nextId = `JV-${String(maxNum + 1).padStart(3, '0')}`;
    const field = document.getElementById('entry-number');
    if (!field) return;
    // Never clobber the field while it is focused / being typed in,
    // or if it holds something other than our last auto value.
    if (document.activeElement === field) return;
    if (field.value && field.value !== lastAutoEntryNumber) return;
    field.value = nextId;
    lastAutoEntryNumber = nextId;
}

function initJournalFormLines() {
    const tbody = document.getElementById('journal-lines-body');
    tbody.innerHTML = '';
    addJournalLineRow();
    addJournalLineRow();
    updateJournalFormTotals();
}

// HIGH3: after a remote adopt, mm-cloud calls this to rebuild the
// journal form's account dropdowns from the adopted chart of
// accounts — without wiping lines the user is in the middle of
// typing (account, amounts, note and focus are preserved; the
// entry-number field is left exactly as it is).
window.mmRebuildJournal = function () {
    const tbody = document.getElementById('journal-lines-body');
    if (!tbody) return;
    const savedRows = [...tbody.querySelectorAll('.journal-line-row')].map(row => ({
        code: row.querySelector('.line-account')?.value || '',
        debit: row.querySelector('.line-debit')?.value || '',
        credit: row.querySelector('.line-credit')?.value || '',
        note: row.querySelector('.line-note')?.value || ''
    }));
    const active = document.activeElement;
    const activeRow = active && tbody.contains(active) ? [...tbody.children].indexOf(active.closest('tr')) : -1;
    const activeClass = activeRow >= 0 ? [...active.classList].find(c => c.startsWith('line-')) : null;
    const activeSel = activeRow >= 0 && typeof active.selectionStart === 'number' ? active.selectionStart : null;

    initJournalFormLines();
    savedRows.forEach((saved, i) => {
        while (tbody.children.length <= i) addJournalLineRow();
        const row = tbody.children[i];
        const select = row.querySelector('.line-account');
        if (saved.code && accounts.some(a => a.code === saved.code)) {
            select.value = saved.code;
            onLineAccountChange(select);
        }
        row.querySelector('.line-debit').value = saved.debit;
        row.querySelector('.line-credit').value = saved.credit;
        row.querySelector('.line-note').value = saved.note;
    });
    updateJournalFormTotals();
    if (typeof populateAccountDropdowns === 'function') populateAccountDropdowns();
    if (activeRow >= 0 && activeClass && tbody.children[activeRow]) {
        const el = tbody.children[activeRow].querySelector('.' + activeClass);
        if (el) {
            el.focus();
            if (activeSel !== null && typeof el.setSelectionRange === 'function') {
                try { el.setSelectionRange(activeSel, activeSel); } catch (e) { /* number inputs */ }
            }
        }
    }
};

function addJournalLineRow() {
    const tbody = document.getElementById('journal-lines-body');
    if (tbody.children.length >= 50) {
        showToast('A journal entry can have at most 50 lines.', 'error');
        return;
    }
    const rowIndex = tbody.children.length + 1;
    const tr = document.createElement('tr');
    tr.className = 'journal-line-row hover:bg-stone-50/70';

    const optionsHtml = `<option value="">-- Select Account --</option>` +
        accounts.map(a => `<option value="${esc(a.code)}" data-cat="${esc(a.category)}">${esc(a.code)} - ${esc(a.name)}</option>`).join('');

    tr.innerHTML = `
        <td class="py-2.5 px-3 text-center font-bold text-stone-400 row-idx">${rowIndex}</td>
        <td class="py-2.5 px-3">
            <select required onchange="onLineAccountChange(this)" class="line-account w-full px-3 py-2 rounded-lg border border-stone-300 text-xs font-bold text-stone-800 bg-white focus:border-pine-700 outline-none">
                ${optionsHtml}
            </select>
        </td>
        <td class="py-2.5 px-3">
            <span class="line-cat-badge inline-block px-2.5 py-1 rounded-md text-xs font-bold bg-stone-100 text-stone-500">—</span>
        </td>
        <td class="py-2.5 px-3">
            <input type="number" step="0.01" min="0" placeholder="0.00" oninput="onLineAmountInput(this, 'debit')" class="line-debit w-full px-3 py-2 rounded-lg border border-stone-300 text-xs font-bold text-pine-700 tabular-nums focus:border-pine-600 outline-none">
        </td>
        <td class="py-2.5 px-3">
            <input type="number" step="0.01" min="0" placeholder="0.00" oninput="onLineAmountInput(this, 'credit')" class="line-credit w-full px-3 py-2 rounded-lg border border-stone-300 text-xs font-bold text-pine-700 tabular-nums focus:border-pine-600 outline-none">
        </td>
        <td class="py-2.5 px-3">
            <input type="text" maxlength="120" placeholder="Line memo..." class="line-note w-full px-3 py-2 rounded-lg border border-stone-200 text-xs focus:border-pine-700 outline-none">
        </td>
        <td class="py-2.5 px-3 text-center">
            <button type="button" onclick="removeJournalLineRow(this)" class="text-stone-400 hover:text-rose-600 transition p-1" title="Remove Line">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </td>
    `;
    tbody.appendChild(tr);
    renumberJournalLines();
}

function removeJournalLineRow(btn) {
    const tbody = document.getElementById('journal-lines-body');
    if (tbody.children.length <= 2) {
        showToast('A double-entry voucher requires at least two lines.', 'error');
        return;
    }
    btn.closest('tr').remove();
    renumberJournalLines();
    updateJournalFormTotals();
}

function renumberJournalLines() {
    document.querySelectorAll('#journal-lines-body .row-idx').forEach((el, idx) => {
        el.textContent = idx + 1;
    });
}

function onLineAccountChange(selectEl) {
    const selectedOption = selectEl.options[selectEl.selectedIndex];
    const cat = selectedOption?.getAttribute('data-cat') || '—';
    const badge = selectEl.closest('tr')?.querySelector('.line-cat-badge');
    if (!badge) return;
    badge.textContent = cat;
    badge.className = cat === '—'
        ? 'line-cat-badge inline-block px-2.5 py-1 rounded-md text-xs font-bold bg-stone-100 text-stone-500'
        : 'line-cat-badge inline-block px-2.5 py-1 rounded-md text-xs font-bold bg-pine-50 text-pine-800';
}

function onLineAmountInput(inputEl, side) {
    const row = inputEl.closest('tr');
    const val = parseFloat(inputEl.value) || 0;
    if (val > 0) {
        if (side === 'debit') {
            row.querySelector('.line-credit').value = '';
        } else {
            row.querySelector('.line-debit').value = '';
        }
    }
    updateJournalFormTotals();
}

function updateJournalFormTotals() {
    let totalDebit = 0;
    let totalCredit = 0;
    let validLinesCount = 0;

    document.querySelectorAll('#journal-lines-body .journal-line-row').forEach(row => {
        const acc = row.querySelector('.line-account').value;
        const d = parseFloat(row.querySelector('.line-debit').value) || 0;
        const c = parseFloat(row.querySelector('.line-credit').value) || 0;
        totalDebit += d;
        totalCredit += c;
        if (acc && (d > 0 || c > 0)) validLinesCount++;
    });

    document.getElementById('form-total-debit').textContent = formatMoney(totalDebit);
    document.getElementById('form-total-credit').textContent = formatMoney(totalCredit);

    const statusBadge = document.getElementById('form-balance-status');
    const submitBtn = document.getElementById('submit-entry-btn');
    const diff = Math.abs(totalDebit - totalCredit);

    if (totalDebit === 0 && totalCredit === 0) {
        statusBadge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-stone-200 text-stone-600';
        statusBadge.innerHTML = 'Enter amounts...';
        submitBtn.disabled = true;
        submitBtn.title = 'Add at least two balanced lines (debits = credits) to enable posting';
    } else if (diff < 0.01 && validLinesCount >= 2) {
        statusBadge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-pine-100 text-pine-800 border border-pine-300';
        statusBadge.innerHTML = '<i class="fa-solid fa-circle-check"></i> Entry Balanced & Ready to Post';
        submitBtn.disabled = false;
        submitBtn.title = 'Post this voucher to the General Ledger';
    } else {
        statusBadge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300';
        statusBadge.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Out of Balance (Diff: ${formatMoney(diff)})`;
        submitBtn.disabled = true;
        submitBtn.title = `Debits and credits differ by ${formatMoney(diff)} — balance them to enable posting`;
    }
}

let journalSubmitting = false;
document.getElementById('journal-form').addEventListener('submit', function(e) {
    e.preventDefault();
    if (journalSubmitting) return; // double-tap guard: one voucher per submit
    journalSubmitting = true;
    const releaseSubmit = () => { journalSubmitting = false; };

    const displayId = /^JV-\d+$/.test(document.getElementById('entry-number').value.trim())
        ? document.getElementById('entry-number').value.trim()
        : (() => { lastAutoEntryNumber = ''; document.getElementById('entry-number').value = ''; prepareNextEntryNumber(); return document.getElementById('entry-number').value; })();
    const id = makeUniqueEntryId(displayId);
    const date = document.getElementById('entry-date').value;
    const rawDesc = document.getElementById('entry-desc').value.trim().slice(0, 200);
    const description = rawDesc || `Journal Entry ${displayId}`;

    const lines = [];
    let totalDebit = 0;
    let totalCredit = 0;
    let missingAccount = false;

    document.querySelectorAll('#journal-lines-body .journal-line-row').forEach(row => {
        const accountCode = row.querySelector('.line-account').value;
        const debit = parseFloat(row.querySelector('.line-debit').value) || 0;
        const credit = parseFloat(row.querySelector('.line-credit').value) || 0;
        const note = row.querySelector('.line-note').value.trim().slice(0, 120);

        if ((debit > 0 || credit > 0) && !accountCode) {
            missingAccount = true;
        }
        if (accountCode && (debit > 0 || credit > 0)) {
            lines.push({ accountCode, debit, credit, note });
            totalDebit += debit;
            totalCredit += credit;
        }
    });

    if (missingAccount) {
        showToast('Please select an account for every line with an amount.', 'error');
        releaseSubmit();
        return;
    }

    if (!date) {
        showToast('Please pick the entry date.', 'error');
        releaseSubmit();
        return;
    }
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!dateMatch || Number(dateMatch[1]) < 1900 || Number(dateMatch[1]) > 2999) {
        showToast('Entry date must be between year 1900 and 2999.', 'error');
        releaseSubmit();
        return;
    }
    if (entries.length >= 10000) {
        showToast('Journal is full (10,000 entries max). This entry was not posted.', 'error');
        releaseSubmit();
        return;
    }
    if (lines.length > 50) {
        showToast('A journal entry can have at most 50 lines. This entry was not posted.', 'error');
        releaseSubmit();
        return;
    }
    if (lines.some(l => l.debit < 0 || l.credit < 0 || l.debit > 1e12 || l.credit > 1e12)) {
        showToast('Line amounts must be between 0 and 1,000,000,000,000. This entry was not posted.', 'error');
        releaseSubmit();
        return;
    }
    if (lines.length < 2 || Math.abs(totalDebit - totalCredit) >= 0.01 || totalDebit === 0) {
        showToast('Journal entry is incomplete or out of balance!', 'error');
        releaseSubmit();
        return;
    }

    entries.push({ id, date, description, lines });
    saveSystemData();

    document.getElementById('entry-desc').value = '';
    initJournalFormLines();
    refreshAllViews();
    showToast(`Journal entry (${displayId}) posted successfully!`, 'success');
    releaseSubmit();
});

function renderJournalTable(state = computeAccountingState()) {
    const searchQuery = (document.getElementById('journal-search').value || '').toLowerCase().trim();
    const filterAccount = document.getElementById('journal-filter-account').value;

    const tbody = document.getElementById('journal-entries-tbody');
    let filteredEntries = state.sortedEntries;

    if (searchQuery) {
        filteredEntries = filteredEntries.filter(ent =>
            String(ent.id ?? '').toLowerCase().includes(searchQuery) ||
            String(ent.description ?? '').toLowerCase().includes(searchQuery) ||
            (Array.isArray(ent.lines) ? ent.lines : []).some(l => String(state.accountMap[l.accountCode]?.name ?? '').toLowerCase().includes(searchQuery))
        );
    }

    if (filterAccount) {
        filteredEntries = filteredEntries.filter(ent =>
            (Array.isArray(ent.lines) ? ent.lines : []).some(l => l.accountCode === filterAccount)
        );
    }

    let sumDebit = 0;
    let sumCredit = 0;

    const chip = (d) => {
        const dt = new Date(d + 'T00:00:00');
        if (isNaN(dt)) return `<div class="mm-date-chip"><b>—</b><span>${esc(d)}</span></div>`;
        return `<div class="mm-date-chip"><b>${dt.getDate()}</b><span>${dt.toLocaleDateString('en-US', { month: 'short' })} ${String(dt.getFullYear()).slice(2)}</span></div>`;
    };
    if (filteredEntries.length === 0) {
        tbody.innerHTML = `<div class="mm-empty"><div class="mm-empty-mark"><svg class="mm-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="22" fill="#1D4E6B"/><path d="M22 74 V30 L50 56 L78 30 V74" fill="none" stroke="#F7F4EE" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/><circle cx="50" cy="24" r="6" fill="#A63D2A"/></svg></div><div class="mm-empty-title">Nothing matches that filter</div><p class="mm-empty-sub">Clear the search or account filter to see the full register.</p></div>`;
    } else {
        tbody.innerHTML = filteredEntries.map((ent, entIdx) => {
            const entLines = Array.isArray(ent.lines) ? ent.lines : [];
            const total = entLines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
            const lines = entLines.map(line => {
                const acc = state.accountMap[line.accountCode] || { code: line.accountCode, name: 'Unknown Account' };
                sumDebit += line.debit;
                sumCredit += line.credit;
                const isCredit = line.credit > 0;
                return `
                    <div class="mm-line-row">
                        <span class="mm-drcr ${isCredit ? 'cr' : ''}">${isCredit ? 'CR' : 'DR'}</span>
                        <span class="mm-line-acc" style="${isCredit ? 'padding-left:22px' : ''}"><span class="code">${esc(acc.code)}</span>${esc(acc.name)}${line.note ? `<span class="note">${esc(line.note)}</span>` : ''}</span>
                        <span class="mm-line-amt ${line.debit > 0 ? '' : 'dim'}">${line.debit > 0 ? formatMoney(line.debit) : '—'}</span>
                        <span class="mm-line-amt ${line.credit > 0 ? '' : 'dim'}">${line.credit > 0 ? formatMoney(line.credit) : '—'}</span>
                    </div>`;
            }).join('');
            return `
                <article class="mm-entry-card" style="--d:${Math.min(entIdx, 8)}">
                    <div class="mm-entry-head">
                        ${chip(ent.date)}
                        <div>
                            <div class="mm-entry-id">${esc(displayEntryId(ent.id))}</div>
                            <div class="mm-entry-desc">${esc(ent.description)}</div>
                        </div>
                        <div class="mm-entry-total">${formatMoney(total)}<small>Voucher total</small></div>
                        <button onclick="confirmDeleteEntry('${escCode(ent.id)}')" class="mm-entry-del mm-expand no-print" title="Delete Entry" aria-label="Delete entry ${esc(displayEntryId(ent.id))}">
                            <i class="fa-solid fa-trash-can"></i><span class="mm-expand-label">Delete</span>
                        </button>
                    </div>
                    <div class="mm-entry-lines">
                        <div class="mm-line-row" style="border-bottom:1.5px solid var(--ink);padding-bottom:6px">
                            <span></span><span style="font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-3)">Account</span>
                            <span class="mm-line-amt" style="font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-3)">Debit</span>
                            <span class="mm-line-amt" style="font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-3)">Credit</span>
                        </div>
                        ${lines}
                    </div>
                </article>`;
        }).join('');
    }

    document.getElementById('journal-footer-debit').textContent = formatMoney(sumDebit);
    document.getElementById('journal-footer-credit').textContent = formatMoney(sumCredit);
}

function confirmDeleteEntry(entryId) {
    showConfirmModal(
        'Delete Journal Entry',
        `Are you sure you want to delete entry (${displayEntryId(entryId)})? General Ledger and Financial Statements will recalculate automatically.`,
        () => {
            const idx = entries.findIndex(e => e.id === entryId);
            const snapshot = idx >= 0 ? JSON.parse(JSON.stringify(entries[idx])) : null;
            const doDelete = () => {
                // Remove exactly this one entry (ids are unique now;
                // legacy duplicates must not be wiped together).
                const at = entries.findIndex(e => e.id === entryId);
                if (at >= 0) entries.splice(at, 1);
                saveSystemData();
                refreshAllViews();
                let restored = false;
                showToast(`Entry (${displayEntryId(entryId)}) deleted and balances updated.`, 'info',
                    snapshot ? { label: 'Undo', onClick: () => {
                        if (!restored) {
                            restored = true;
                            entries.splice(Math.min(idx, entries.length), 0, snapshot);
                        }
                        saveSystemData();
                        refreshAllViews();
                        showToast(`Entry (${displayEntryId(entryId)}) restored.`, 'success');
                    } } : null);
            };
            const card = document.querySelector(`button[onclick="confirmDeleteEntry('${escCode(entryId)}')"]`);
            const cardEl = card ? card.closest('.mm-entry-card') : null;
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (cardEl && !reducedMotion) {
                cardEl.style.height = cardEl.offsetHeight + 'px';
                requestAnimationFrame(() => {
                    cardEl.classList.add('mm-deleting');
                    cardEl.style.height = '0px';
                    cardEl.style.marginBottom = '-14px';
                });
                setTimeout(doDelete, 380);
            } else {
                doDelete();
            }
        }
    );
}

function confirmResetSampleData() {
    if (window.mmRole === 'member') {
        showToast('Only the company admin can restore sample data over the shared books. Ask the admin — a backup snapshot is kept of every save.', 'error');
        return;
    }
    const tpl = BUSINESS_TEMPLATES[businessType] || BUSINESS_TEMPLATES.trading;
    showConfirmModal(
        'Restore Sample Data',
        `This will replace your current journal entries with the default ${tpl.label} sample entries. Do you wish to continue?`,
        () => {
            entries = JSON.parse(JSON.stringify(tpl.entries));
            window.mmAuditAction = 'reset-sample';
            saveSystemData();
            refreshAllViews();
            showToast(`${tpl.label} sample journal data restored successfully.`, 'success');
        }
    );
}

function confirmClearAllEntries() {
    if (window.mmRole === 'member') {
        showToast('Only the company admin can clear all journal entries in the shared books. Ask the admin — a backup snapshot is kept of every save.', 'error');
        return;
    }
    showConfirmModal(
        'Clear All Journal Entries',
        'All recorded entries will be deleted so you can start fresh with your own company transactions. Are you sure?',
        () => {
            entries = [];
            window.mmAuditAction = 'clear-all';
            saveSystemData();
            refreshAllViews();
            showToast('General Journal cleared. You may now record your own entries.', 'info');
        }
    );
}

// ---------------------------------------------------------------------
// RENDER TAB 5: INCOME STATEMENT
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
// TAB NAVIGATION
// ---------------------------------------------------------------------
// The old ?view=dashboard hiding mode is gone: it only hid controls
// on the full app page, which is not isolation. QR visitors open the
// separate dashboard.html (no editing code at all) via the token
// link below; this page is always the full app for its signed-in
// owner. applyReadOnlyDashboardMode stays as a no-op only because
// mm-cloud.js enter() still calls it — it must never hide anything.
function applyReadOnlyDashboardMode() {}

function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });
    document.querySelectorAll('.tab-view').forEach(view => {
        view.classList.toggle('hidden', view.id !== `view-${tabName}`);
    });

    if (tabName === 'dashboard') {
        renderDashboard(computeAccountingState());
    }
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        switchTab(btn.getAttribute('data-tab'));
    });
});

// ---------------------------------------------------------------------
// MONEY MIND QR CODE GENERATOR & MODAL LOGIC
// ---------------------------------------------------------------------
// The QR link is valid for 30 minutes and carries NO book data and
// NO signature: mm-cloud.js mirrors the current books to a random
// shared/<token> node with that expiry, and the link is just
// <dashboard.html>?exp=<ms>#d=<token>. dashboard.html (via
// mm-cloud.js) reads the token, subscribes to the node, and locks
// itself when it expires. The legacy snapshot-in-the-URL scheme
// (packed books + a hard-coded signing secret in this file) and the
// owner heartbeat are deleted — a secret shipped to every browser
// signed nothing, and snapshot numbers went stale.
const QR_VALIDITY_MS = 30 * 60 * 1000;
let qrExpiresAt = 0;
let currentQrUrl = '';
let qrCountdownTimer = null;
let qrDataFingerprint = '';
let qrLastError = '';

function currentDataFingerprint() {
    return JSON.stringify([businessType, companyInfo, accounts, entries]);
}

// Token hook, overridden by mm-cloud.js: it rotates a random token,
// mirrors the books to shared/<token>, and resolves the token (or ''
// if the mirror failed, in which case no QR is issued). This stub is
// fail-closed: without mm-cloud.js there is no live view to link to,
// so no QR is ever minted from local data alone.
async function encodeQrSnapshot() {
    return '';
}

// QR base URL allowlist: https only, on this exact host, no embedded
// credentials. Rejects javascript:/data:/http:, foreign hosts
// (including protocol-relative //other-host), and whitespace/control
// smuggling. A relative path resolves against this page and must
// still land on https + this host. Stale exp/sig/d/data/view params
// and any fragment are stripped. Returns '' when rejected.
function validateQrBaseUrl(raw) {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed || /[\s\u0000-\u001f\u007f]/.test(trimmed)) return '';
    let u;
    try {
        u = new URL(trimmed, window.location.href);
    } catch (e) {
        return '';
    }
    if (u.protocol !== 'https:') return '';
    if (!window.location.host || u.host !== window.location.host) return '';
    if (u.username || u.password) return '';
    u.hash = '';
    ['exp', 'sig', 'd', 'data', 'view'].forEach(k => u.searchParams.delete(k));
    return u.toString();
}
window.mmValidateQrBaseUrl = validateQrBaseUrl;

async function buildExpiringDashboardUrl() {
    const rawBase = (document.getElementById('qr-url-input').value || '').trim()
        || getDefaultDashboardUrl();
    const base = validateQrBaseUrl(rawBase);
    if (!base) {
        qrLastError = 'QR link must be an https address on this same site (the dashboard page next to this one).';
        currentQrUrl = '';
        return '';
    }
    qrExpiresAt = Date.now() + QR_VALIDITY_MS;
    const token = await encodeQrSnapshot();
    if (typeof token !== 'string' || !/^[a-z0-9]+$/i.test(token)) {
        // Live mirror failed (or mm-cloud.js absent): no QR issued.
        qrLastError = 'QR could not be created — the live view failed to save. ' + (window.mmQrLastError || 'Check your connection and reopen this dialog.');
        currentQrUrl = '';
        return '';
    }
    qrLastError = '';
    // Reopening reuses the live token with its ORIGINAL expiry:
    // the countdown must show that, not a fresh 30 minutes.
    if (typeof window.mmSharedExpiresAt === 'number' && window.mmSharedExpiresAt > 0)
        qrExpiresAt = window.mmSharedExpiresAt;
    qrDataFingerprint = currentDataFingerprint();
    const sep = base.includes('?') ? '&' : '?';
    currentQrUrl = `${base}${sep}exp=${qrExpiresAt}#d=${encodeURIComponent(token)}${window.mmSharedOwner ? '&o=' + encodeURIComponent(window.mmSharedOwner) : ''}`;
    return currentQrUrl;
}

function updateQrCountdown() {
    const el = document.getElementById('qr-countdown');
    if (!el) return;
    if (qrDataFingerprint && currentDataFingerprint() !== qrDataFingerprint) {
        // Numbers changed: the SAME token/node updates live via mirror;
        // never rotate on edit — scanned phones must not be kicked off.
        qrDataFingerprint = currentDataFingerprint();
        if (typeof window.mmMirrorShared === 'function') window.mmMirrorShared();
    }
    const left = qrExpiresAt - Date.now();
    if (left <= 0) {
        // The QR on screen just expired — issue a fresh one so the
        // code being displayed is always valid. (Printed/downloaded
        // copies still stop working 30 minutes after they were made.)
        regenerateQrCode();
        showToast('QR code refreshed for another 30 minutes.', 'info');
        return;
    }
    const m = Math.floor(left / 60000);
    const s = Math.floor((left % 60000) / 1000);
    el.innerHTML = `<i class="fa-solid fa-clock"></i><span>Valid for ${m}:${String(s).padStart(2, '0')} — then this QR stops working</span>`;
}

function getDefaultDashboardUrl() {
    // The QR code opens the isolated dashboard-only page
    // (dashboard.html, next to this page). That file contains no
    // other tabs and no editing code at all, so visitors cannot
    // reach or change anything — there is no parameter to remove
    // and nothing to unlock. No foreign fallback host: if this page
    // is not served over https, there is no valid default and the
    // QR builder refuses until an https same-host URL is entered.
    try {
        const u = new URL(window.location.href);
        u.pathname = u.pathname.replace(/[^/]*$/, 'dashboard.html');
        u.search = '';
        u.hash = '';
        return validateQrBaseUrl(u.toString());
    } catch (e) {
        return '';
    }
}

function toggleQrModal(show) {
    const modal = document.getElementById('qr-modal');
    if (show) {
        const urlInput = document.getElementById('qr-url-input');
        if (!validateQrBaseUrl(urlInput.value)) {
            urlInput.value = getDefaultDashboardUrl();
        }
        regenerateQrCode();
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        clearInterval(qrCountdownTimer);
        qrCountdownTimer = setInterval(updateQrCountdown, 1000);
    } else {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        clearInterval(qrCountdownTimer);
        qrCountdownTimer = null;
    }
}

let qrUrlTimer = null;
function mmQrUrlChanged() {
    // Typing in the URL field must not rotate the token per keystroke:
    // debounce, then rebuild the link around the same live token.
    clearTimeout(qrUrlTimer);
    qrUrlTimer = setTimeout(regenerateQrCode, 800);
}
let qrBuildToken = 0;
let qrBuilding = false, qrQueued = false;
async function regenerateQrCode() {
    if (qrBuilding) { qrQueued = true; return; } // serialize builds
    qrBuilding = true;
    try { await regenerateQrCodeInner(); }
    finally {
        qrBuilding = false;
        if (qrQueued) { qrQueued = false; regenerateQrCode(); }
    }
}
async function regenerateQrCodeInner() {
    const token = ++qrBuildToken;
    const container = document.getElementById('qrcode-canvas-container');
    const targetUrl = await buildExpiringDashboardUrl();
    if (token !== qrBuildToken) return; // a newer QR superseded this one
    if (!targetUrl) {
        container.innerHTML = `<div class="text-xs text-rose-600 text-center p-4 font-bold">${esc(qrLastError || 'QR could not be created — the live view failed to save. Check your connection and reopen this dialog.')}</div>`;
        return;
    }
    container.innerHTML = '';

    if (typeof QRCode !== 'undefined') {
        try {
            new QRCode(container, {
                text: targetUrl,
                width: 288,
                height: 288,
                colorDark: '#122A3A',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.M
            });
        } catch (e) {
            container.innerHTML = `<div class="text-xs text-rose-600 text-center p-4 font-bold">Too much data for one QR code. The dashboard link below still works — copy and share that instead.</div>`;
        }
    } else {
        container.innerHTML = `<div class="text-xs text-stone-500 text-center p-4">QR Generator loading...</div>`;
    }
    updateQrCountdown();
}

async function copyDashboardUrl() {
    // Copy the full expiring link (the same one the QR encodes).
    const link = currentQrUrl || await buildExpiringDashboardUrl();
    if (!link) { showToast(qrLastError || 'No live link to copy — the QR live view failed to save. Try again.', 'error'); return; }
    const tmp = document.createElement('textarea');
    tmp.value = link;
    document.body.appendChild(tmp);
    tmp.select();
    tmp.setSelectionRange(0, 99999);
    try {
        document.execCommand('copy');
        showToast('Dashboard link copied — valid for about ' + Math.max(1, Math.ceil((qrExpiresAt - Date.now()) / 60000)) + ' more minute(s)!', 'success');
    } catch (err) {
        showToast('Unable to copy URL automatically.', 'error');
    }
    document.body.removeChild(tmp);
}

function downloadQrCodeImage() {
    const container = document.getElementById('qrcode-canvas-container');
    const canvas = container.querySelector('canvas');
    const img = container.querySelector('img');
    let dataUrl = '';

    if (canvas) {
        dataUrl = canvas.toDataURL('image/png');
    } else if (img && img.src) {
        dataUrl = img.src;
    }

    if (!dataUrl) {
        showToast('QR Code image is not ready yet.', 'error');
        return;
    }

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'Money_Mind_Dashboard_QR.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Money Mind QR Code downloaded!', 'success');
}

// ---------------------------------------------------------------------
// INITIALIZE APP ON WINDOW LOAD
// ---------------------------------------------------------------------
function localToday() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
window.onload = function() {
    loadSystemData();
    if (typeof pullFromCloud === 'function') pullFromCloud();
    document.getElementById('entry-date').value = localToday();
    initJournalFormLines();
    refreshAllViews();
    document.getElementById('qr-url-input').value = getDefaultDashboardUrl();
};

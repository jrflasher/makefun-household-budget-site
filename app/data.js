// HearthBudget seed data — the Rivera household, September–November 2026.
// Amounts are US dollars. Transactions are compact tuples:
//   [day, type, category, amount, note]
// type is "income" or "expense". All of it is editable in the app; the first
// visit loads this demo household, and every change is saved to localStorage.

export const HOUSEHOLD_NAME = 'The Rivera Household';

export const EXPENSE_CATEGORIES = [
  { name: 'Housing', color: '#2f5d8a' },
  { name: 'Groceries', color: '#166347' },
  { name: 'Dining Out', color: '#b7791f' },
  { name: 'Transport', color: '#6b4fa1' },
  { name: 'Utilities', color: '#3a7d7a' },
  { name: 'Health', color: '#c05a7a' },
  { name: 'Entertainment', color: '#7a6a53' },
  { name: 'Shopping', color: '#8a6d3b' },
  { name: 'Kids & School', color: '#4a7c59' },
  { name: 'Pets', color: '#a15c48' },
  { name: 'Subscriptions', color: '#5b7fa6' },
  { name: 'Savings', color: '#0f4a35' },
  { name: 'Other', color: '#8a8f98' },
];

export const INCOME_CATEGORIES = [
  { name: 'Salary', color: '#166347' },
  { name: 'Freelance', color: '#2f5d8a' },
  { name: 'Refund', color: '#b7791f' },
  { name: 'Other Income', color: '#6b756e' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function categoryColor(name) {
  const found = ALL_CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#8a8f98';
}

export const DEFAULT_BUDGETS = {
  Housing: 1450,
  Groceries: 620,
  'Dining Out': 220,
  Transport: 260,
  Utilities: 310,
  Health: 180,
  Entertainment: 150,
  Shopping: 200,
  'Kids & School': 240,
  Pets: 90,
  Subscriptions: 85,
  Savings: 500,
  Other: 100,
};

const E = (day, category, amount, note) => [day, 'expense', category, amount, note];
const I = (day, category, amount, note) => [day, 'income', category, amount, note];

const SEED = {
  // November 2026 — the current month, through the 29th.
  '2026-11': [
    I(1, 'Salary', 3850, 'Maya — monthly salary'),
    E(1, 'Housing', 1450, 'Monthly rent'),
    E(2, 'Savings', 500, 'Transfer to savings account'),
    E(2, 'Utilities', 168, 'Electric + water'),
    E(3, 'Groceries', 142, 'Weekly shop — GreenMart'),
    E(4, 'Transport', 45, 'Fuel — Shell'),
    E(5, 'Dining Out', 38, 'Pizza night'),
    E(6, 'Subscriptions', 15, 'Streaming — Streamly'),
    E(7, 'Groceries', 96, 'Weekly shop — GreenMart'),
    E(8, 'Kids & School', 120, 'School lunch program'),
    E(8, 'Health', 28, 'Vitamins'),
    E(9, 'Transport', 62, 'Bus passes — both'),
    E(10, 'Health', 45, 'Pharmacy'),
    E(11, 'Dining Out', 24, 'Coffee & sandwiches'),
    E(12, 'Entertainment', 18, 'Movie rental'),
    E(13, 'Groceries', 128, 'Weekly shop — GreenMart'),
    E(14, 'Utilities', 86, 'Internet bill'),
    E(15, 'Shopping', 74, 'Winter coats — kids'),
    I(15, 'Salary', 2550, 'Daniel — monthly salary'),
    E(16, 'Pets', 52, 'Vet check — Milo'),
    E(17, 'Groceries', 88, 'Weekly shop — GreenMart'),
    E(18, 'Transport', 38, 'Fuel — Shell'),
    E(19, 'Dining Out', 56, 'Dinner with friends'),
    E(20, 'Health', 120, 'Dentist — Daniel'),
    I(20, 'Freelance', 420, 'Maya — weekend design work'),
    E(21, 'Subscriptions', 12, 'Music — TuneFlow'),
    E(22, 'Entertainment', 42, 'Board game night supplies'),
    E(23, 'Groceries', 134, 'Weekly shop — GreenMart'),
    E(24, 'Kids & School', 60, 'Art supplies'),
    E(24, 'Other', 25, 'Gift wrap & cards'),
    E(25, 'Utilities', 54, 'Gas bill'),
    E(26, 'Shopping', 89, 'Shoes — Maya'),
    E(27, 'Dining Out', 31, 'Takeaway Thai'),
    E(28, 'Groceries', 104, 'Thanksgiving groceries'),
    E(29, 'Transport', 40, 'Fuel — Shell'),
  ],
  // October 2026 — a full month.
  '2026-10': [
    I(1, 'Salary', 3850, 'Maya — monthly salary'),
    E(1, 'Housing', 1450, 'Monthly rent'),
    E(2, 'Savings', 500, 'Transfer to savings account'),
    E(2, 'Utilities', 172, 'Electric + water'),
    E(3, 'Groceries', 138, 'Weekly shop — GreenMart'),
    E(4, 'Transport', 48, 'Fuel — Shell'),
    E(6, 'Subscriptions', 15, 'Streaming — Streamly'),
    E(7, 'Dining Out', 44, 'Birthday dinner'),
    E(8, 'Kids & School', 95, 'School trip — Leo'),
    E(10, 'Groceries', 121, 'Weekly shop — GreenMart'),
    E(11, 'Health', 65, 'Eye test — Maya'),
    E(12, 'Transport', 58, 'Bus passes — both'),
    E(13, 'Entertainment', 35, 'Cinema — family'),
    E(15, 'Shopping', 112, 'Autumn clothes'),
    I(15, 'Salary', 2550, 'Daniel — monthly salary'),
    E(16, 'Groceries', 147, 'Weekly shop — GreenMart'),
    E(17, 'Utilities', 88, 'Internet bill'),
    E(18, 'Dining Out', 29, 'Lunch — work'),
    E(19, 'Pets', 38, 'Dog food — Milo'),
    E(21, 'Subscriptions', 12, 'Music — TuneFlow'),
    E(22, 'Groceries', 109, 'Weekly shop — GreenMart'),
    E(23, 'Health', 22, 'Pharmacy'),
    E(24, 'Transport', 44, 'Fuel — Shell'),
    E(25, 'Dining Out', 67, 'Anniversary dinner'),
    E(26, 'Kids & School', 45, 'Books — Sofia'),
    E(27, 'Utilities', 57, 'Gas bill'),
    E(28, 'Entertainment', 26, 'Board game — expansion'),
    E(29, 'Groceries', 133, 'Weekly shop — GreenMart'),
    E(30, 'Shopping', 58, 'Home — new lamp'),
    E(31, 'Dining Out', 41, 'Halloween takeaway'),
    I(28, 'Refund', 86, 'Returned jacket — refund'),
  ],
  // August 2026 — a full month.
  '2026-08': [
    I(1, 'Salary', 3850, 'Maya — monthly salary'),
    E(1, 'Housing', 1450, 'Monthly rent'),
    E(2, 'Savings', 500, 'Transfer to savings account'),
    E(2, 'Utilities', 165, 'Electric + water'),
    E(3, 'Groceries', 118, 'Weekly shop — GreenMart'),
    E(4, 'Transport', 47, 'Fuel — Shell'),
    E(6, 'Subscriptions', 15, 'Streaming — Streamly'),
    E(7, 'Dining Out', 41, 'Takeaway Thai'),
    E(9, 'Groceries', 103, 'Weekly shop — GreenMart'),
    E(10, 'Health', 26, 'Pharmacy'),
    E(12, 'Kids & School', 82, 'Back-to-school clothes'),
    E(13, 'Transport', 43, 'Fuel — Shell'),
    I(15, 'Salary', 2550, 'Daniel — monthly salary'),
    E(16, 'Groceries', 97, 'Weekly shop — GreenMart'),
    E(17, 'Utilities', 76, 'Internet bill'),
    E(18, 'Entertainment', 28, 'Streaming rental'),
    E(20, 'Dining Out', 48, 'Weekend brunch'),
    E(21, 'Subscriptions', 12, 'Music — TuneFlow'),
    E(23, 'Groceries', 91, 'Weekly shop — GreenMart'),
    E(24, 'Health', 33, 'Vitamins'),
    E(26, 'Transport', 39, 'Bus passes — both'),
    E(27, 'Utilities', 58, 'Gas bill'),
    E(29, 'Groceries', 99, 'Weekly shop — GreenMart'),
    E(30, 'Dining Out', 36, 'Pizza night'),
  ],
  // July 2026 — a full month.
  '2026-07': [
    I(1, 'Salary', 3850, 'Maya — monthly salary'),
    E(1, 'Housing', 1450, 'Monthly rent'),
    E(2, 'Savings', 500, 'Transfer to savings account'),
    E(2, 'Utilities', 172, 'Electric + water'),
    E(3, 'Groceries', 122, 'Weekly shop — GreenMart'),
    E(4, 'Transport', 48, 'Fuel — Shell'),
    E(6, 'Subscriptions', 15, 'Streaming — Streamly'),
    E(7, 'Dining Out', 52, 'Family dinner out'),
    E(8, 'Groceries', 98, 'Weekly shop — GreenMart'),
    E(10, 'Health', 22, 'Pharmacy'),
    E(13, 'Kids & School', 60, 'Summer camp deposit'),
    E(14, 'Groceries', 110, 'Weekly shop — GreenMart'),
    I(15, 'Salary', 2550, 'Daniel — monthly salary'),
    E(16, 'Transport', 44, 'Fuel — Shell'),
    E(17, 'Utilities', 74, 'Internet bill'),
    E(18, 'Entertainment', 30, 'Board game night supplies'),
    E(20, 'Groceries', 94, 'Weekly shop — GreenMart'),
    E(21, 'Subscriptions', 12, 'Music — TuneFlow'),
    E(22, 'Dining Out', 36, 'Coffee & pastries'),
    E(24, 'Health', 40, 'Gym membership'),
    E(26, 'Groceries', 101, 'Weekly shop — GreenMart'),
    E(27, 'Utilities', 58, 'Gas bill'),
    E(29, 'Transport', 38, 'Bus passes — both'),
    E(31, 'Dining Out', 44, 'End-of-month treat'),
  ],
  // June 2026 — a full month.
  '2026-06': [
    I(1, 'Salary', 3850, 'Maya — monthly salary'),
    E(1, 'Housing', 1450, 'Monthly rent'),
    E(2, 'Savings', 500, 'Transfer to savings account'),
    E(2, 'Utilities', 156, 'Electric + water'),
    E(3, 'Groceries', 118, 'Weekly shop — GreenMart'),
    E(4, 'Transport', 46, 'Fuel — Shell'),
    E(6, 'Subscriptions', 15, 'Streaming — Streamly'),
    E(7, 'Dining Out', 38, 'Pizza night'),
    E(8, 'Groceries', 96, 'Weekly shop — GreenMart'),
    E(10, 'Health', 28, 'Pharmacy'),
    E(12, 'Kids & School', 75, 'School supplies'),
    E(14, 'Groceries', 104, 'Weekly shop — GreenMart'),
    I(15, 'Salary', 2550, 'Daniel — monthly salary'),
    E(16, 'Transport', 42, 'Fuel — Shell'),
    E(17, 'Utilities', 78, 'Internet bill'),
    E(18, 'Entertainment', 24, 'Movie rental'),
    E(19, 'Groceries', 88, 'Weekly shop — GreenMart'),
    E(21, 'Subscriptions', 12, 'Music — TuneFlow'),
    E(22, 'Dining Out', 44, 'Lunch with friends'),
    E(23, 'Health', 35, 'Dentist checkup copay'),
    E(25, 'Groceries', 92, 'Weekly shop — GreenMart'),
    E(27, 'Transport', 40, 'Bus passes — both'),
    E(28, 'Utilities', 58, 'Gas bill'),
    E(30, 'Dining Out', 33, 'Takeaway night'),
  ],
  // September 2026 — a full month.
  '2026-09': [
    I(1, 'Salary', 3850, 'Maya — monthly salary'),
    E(1, 'Housing', 1450, 'Monthly rent'),
    E(2, 'Savings', 500, 'Transfer to savings account'),
    E(2, 'Utilities', 159, 'Electric + water'),
    E(3, 'Groceries', 126, 'Weekly shop — GreenMart'),
    E(5, 'Transport', 52, 'Fuel — Shell'),
    E(6, 'Subscriptions', 15, 'Streaming — Streamly'),
    E(7, 'Kids & School', 210, 'School supplies — new term'),
    E(9, 'Groceries', 118, 'Weekly shop — GreenMart'),
    E(11, 'Dining Out', 36, 'Lunch with friends'),
    E(12, 'Health', 84, 'Flu shots — family'),
    E(13, 'Transport', 61, 'Bus passes — both'),
    E(14, 'Entertainment', 22, 'Movie rental'),
    I(15, 'Salary', 2550, 'Daniel — monthly salary'),
    E(16, 'Groceries', 141, 'Weekly shop — GreenMart'),
    E(17, 'Utilities', 84, 'Internet bill'),
    E(18, 'Shopping', 96, 'Shoes — Leo'),
    E(20, 'Dining Out', 48, 'Sunday brunch'),
    E(21, 'Subscriptions', 12, 'Music — TuneFlow'),
    E(22, 'Pets', 44, 'Dog food + treats'),
    E(23, 'Groceries', 115, 'Weekly shop — GreenMart'),
    E(24, 'Transport', 47, 'Fuel — Shell'),
    E(25, 'Health', 38, 'Pharmacy'),
    E(26, 'Utilities', 49, 'Gas bill'),
    E(27, 'Kids & School', 70, 'Football kit — Leo'),
    E(28, 'Dining Out', 33, 'Takeaway pizza'),
    E(29, 'Groceries', 129, 'Weekly shop — GreenMart'),
    E(30, 'Entertainment', 19, 'Streaming movie night'),
    I(18, 'Freelance', 310, 'Daniel — weekend repair job'),
  ],
};

let nextId = 1;

/** Build the seed transaction list with stable ids and ISO dates. */
export function seedTransactions() {
  const out = [];
  for (const [month, rows] of Object.entries(SEED)) {
    for (const [day, type, category, amount, note] of rows) {
      out.push({
        id: `seed-${nextId++}`,
        date: `${month}-${String(day).padStart(2, '0')}`,
        type,
        category,
        amount,
        note,
      });
    }
  }
  return out;
}

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function monthKeyOf(dateStr) {
  return dateStr.slice(0, 7);
}

export function fmtMoney(n) {
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function fmtMoney0(n) {
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
}

export function fmtDate(dateStr) {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${MONTH_NAMES[m - 1].slice(0, 3)} ${d}`;
}

export function shiftMonth(key, delta) {
  let [y, m] = key.split('-').map(Number);
  m += delta;
  while (m < 1) { m += 12; y -= 1; }
  while (m > 12) { m -= 12; y += 1; }
  return `${y}-${String(m).padStart(2, '0')}`;
}

/** Months present in the data, plus the current month, newest first. */
export function availableMonths(transactions, currentKey) {
  const set = new Set(transactions.map((t) => monthKeyOf(t.date)));
  set.add(currentKey);
  return [...set].sort().reverse();
}

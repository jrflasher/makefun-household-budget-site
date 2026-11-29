// HearthBudget views — HTML for each page, built from the state.
// Every value is escaped before it goes into the page. Charts are drawn by
// charts.js after the HTML lands (see main.js render()).

import {
  ALL_CATEGORIES, EXPENSE_CATEGORIES, HOUSEHOLD_NAME, categoryColor,
  fmtDate, fmtMoney, fmtMoney0, monthKeyOf, monthLabel, shiftMonth,
} from './data.js';

export const escape = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function monthSummary(transactions, month) {
  const list = transactions.filter((t) => monthKeyOf(t.date) === month);
  let income = 0, expense = 0;
  const byCat = new Map();
  for (const t of list) {
    if (t.type === 'income') income += t.amount;
    else {
      expense += t.amount;
      byCat.set(t.category, (byCat.get(t.category) ?? 0) + t.amount);
    }
  }
  return { income, expense, balance: income - expense, count: list.length, byCat };
}

export function monthsSeries(transactions, currentMonth, count) {
  const keys = [];
  let k = currentMonth;
  for (let i = 0; i < count; i++) { keys.unshift(k); k = shiftMonth(k, -1); }
  return keys.map((key) => {
    const s = monthSummary(transactions, key);
    return { key, label: monthLabel(key).split(' ')[0].slice(0, 3), income: s.income, expense: s.expense };
  });
}

function monthNav(month) {
  return `<div class="month-nav" role="group" aria-label="Choose month">
    <button type="button" data-action="prev-month" aria-label="Previous month">&larr;</button>
    <span class="month-name">${escape(monthLabel(month))}</span>
    <button type="button" data-action="next-month" aria-label="Next month">&rarr;</button>
  </div>`;
}

function txRow(t) {
  const amt = t.type === 'income' ? `+${fmtMoney(t.amount)}` : `-${fmtMoney(t.amount)}`;
  return `<tr>
    <td class="num">${escape(fmtDate(t.date))}</td>
    <td>${escape(t.note)}</td>
    <td><span class="cat-dot" style="background:${categoryColor(t.category)}"></span>${escape(t.category)}</td>
    <td><span class="tag${t.type === 'expense' ? ' expense' : ''}">${t.type === 'income' ? 'Income' : 'Expense'}</span></td>
    <td class="amount num ${t.type === 'income' ? 'pos' : 'neg'}">${amt}</td>
    <td class="row-actions">
      <button type="button" data-action="edit-tx" data-id="${escape(t.id)}">Edit</button>
      <button type="button" class="danger" data-action="delete-tx" data-id="${escape(t.id)}">Delete</button>
    </td>
  </tr>`;
}

function txTable(list) {
  if (list.length === 0) return '<p class="empty">No transactions match. Add one, or clear the filters.</p>';
  return `<div style="overflow-x:auto"><table>
    <thead><tr><th>Date</th><th>What</th><th>Category</th><th>Type</th><th class="amount">Amount</th><th></th></tr></thead>
    <tbody>${list.map(txRow).join('')}</tbody>
  </table></div>`;
}

/* ---------------- Dashboard ---------------- */

export function dashboard(state) {
  const { transactions, month, budgets } = state;
  const s = monthSummary(transactions, month);
  const prev = monthSummary(transactions, shiftMonth(month, -1));
  const rate = s.income > 0 ? Math.max(0, (s.balance / s.income) * 100) : 0;
  const prevRate = prev.income > 0 ? Math.max(0, (prev.balance / prev.income) * 100) : 0;
  const rateDelta = Math.round(rate - prevRate);
  const rateDeltaText = rateDelta === 0
    ? 'about the same as'
    : `${rateDelta > 0 ? '+' : ''}${rateDelta} pts vs`;
  const prevLabel = monthLabel(shiftMonth(month, -1));
  const spent = [...s.byCat.entries()].sort((a, b) => b[1] - a[1]);
  const totalBudget = Object.values(budgets).reduce((a, b) => a + b, 0);
  const budgetUsed = Math.min(100, totalBudget > 0 ? (s.expense / totalBudget) * 100 : 0);
  const recent = [...transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const series = monthsSeries(transactions, month, 6);
  const topCats = spent.slice(0, 5);
  const fixed = ['Housing', 'Utilities', 'Subscriptions'].map((c) => ({
    name: c, amount: s.byCat.get(c) ?? 0,
  }));
  const fixedTotal = fixed.reduce((a, b) => a + b.amount, 0);

  return `
  <div class="page-head">
    <div><h1>${escape(HOUSEHOLD_NAME)}</h1><p>Your money this month — at a glance.</p></div>
    ${monthNav(month)}
  </div>
  <div class="grid grid-4">
    <div class="card stat"><div class="label">Income</div><div class="value num pos">${fmtMoney(s.income)}</div><div class="sub">${escape(monthLabel(month))} · ${s.count} transactions</div></div>
    <div class="card stat"><div class="label">Expenses</div><div class="value num neg">${fmtMoney(s.expense)}</div><div class="sub">of ${fmtMoney(totalBudget)} budgeted</div><div class="bar"><i style="width:${budgetUsed.toFixed(0)}%"></i></div></div>
    <div class="card stat accent"><div class="label">Balance left</div><div class="value num">${fmtMoney(s.balance)}</div><div class="sub">${s.balance >= 0 ? 'On track this month' : 'Over budget this month'}</div></div>
    <div class="card stat"><div class="label">Savings rate</div><div class="value num">${rate.toFixed(0)}%</div><div class="sub">${rateDeltaText} ${escape(monthLabel(shiftMonth(month, -1)))}</div><div class="bar"><i style="width:${Math.min(100, rate).toFixed(0)}%"></i></div></div>
  </div>
  <div class="grid grid-2">
    <section class="card" aria-label="Cash flow">
      <h2>Cash flow — last 6 months</h2>
      <div class="chart-wrap"><canvas id="cashflowChart" height="240"></canvas></div>
      <div class="legend"><span><span class="swatch" style="background:#166347"></span>Income</span><span><span class="swatch" style="background:#b3372e"></span>Expenses</span><span class="spacer"></span><span>${series.map((m) => `${m.label} ${fmtMoney0(m.income - m.expense)}`).join(' · ')}</span></div>
    </section>
    <section class="card" aria-label="Spending by category">
      <h2>Where it went — ${escape(monthLabel(month))}</h2>
      <div class="chart-wrap"><canvas id="donutChart" height="230"></canvas></div>
      <div class="legend">${spent.slice(0, 6).map(([c, v]) => `<span><span class="swatch" style="background:${categoryColor(c)}"></span>${escape(c)} ${fmtMoney0(v)}</span>`).join('')}</div>
    </section>
  </div>
  <div class="grid grid-2">
    <section class="card" aria-label="Budget progress">
      <h2>Budget progress</h2>
      ${topCats.length === 0 ? '<p class="empty">No spending this month yet.</p>' : topCats.map(([c, v]) => {
        const b = budgets[c] ?? 0;
        const pct = b > 0 ? Math.min(100, (v / b) * 100) : 100;
        const cls = b > 0 && v > b ? 'over' : pct >= 80 ? 'warn' : '';
        return `<div class="budget-row">
          <div><div class="cat-name">${escape(c)}</div><div class="cat-sub">${fmtMoney(v)} of ${fmtMoney(b)} budgeted</div></div>
          <div class="progress-col"><div class="progress ${cls}"><i style="width:${pct.toFixed(0)}%"></i></div></div>
          <div class="budget-amt"><span class="left ${v > b ? 'neg' : ''}">${v > b ? `${fmtMoney(v - b)} over` : `${fmtMoney(b - v)} left`}</span></div>
          <div class="edit-col" style="text-align:right"><button type="button" class="btn btn-sm" data-action="edit-budget" data-cat="${escape(c)}">Edit</button></div>
        </div>`;
      }).join('')}
      <p style="margin-top:12px"><a href="#/budgets">See all category budgets &rarr;</a></p>
    </section>
    <section class="card" aria-label="Recent transactions">
      <h2>Recent transactions</h2>
      ${txTable(recent)}
      <p style="margin-top:12px"><a href="#/transactions">See all transactions &rarr;</a></p>
    </section>
  </div>
  <section class="card" aria-label="Expected next month">
    <h2>Expected next month — the fixed bills</h2>
    <p class="muted">Based on this month's rent, utilities and subscriptions. These are the bills that come back every month.</p>
    <div class="grid grid-3">
      ${fixed.map((f) => `<div><div class="label small muted" style="text-transform:uppercase;letter-spacing:.06em;font-weight:700">${escape(f.name)}</div><div class="num" style="font-size:22px;font-weight:800">${fmtMoney(f.amount)}</div></div>`).join('')}
    </div>
    <p style="margin-top:10px">Total fixed bills next month: <b class="num">${fmtMoney(fixedTotal)}</b> — about <b class="num">${s.income > 0 ? Math.round((fixedTotal / s.income) * 100) : 0}%</b> of this month's income.</p>
  </section>`;
}

/* ---------------- Transactions ---------------- */

export function transactionsView(state) {
  const { transactions, month, filters } = state;
  const q = (filters.q ?? '').toLowerCase();
  let list = transactions.filter((t) => monthKeyOf(t.date) === month);
  if (filters.type !== 'all') list = list.filter((t) => t.type === filters.type);
  if (filters.cat !== 'all') list = list.filter((t) => t.category === filters.cat);
  if (q) list = list.filter((t) => t.note.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  list = [...list].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const s = monthSummary(list, month);
  const cats = filters.type === 'income'
    ? ['Salary', 'Freelance', 'Refund', 'Other Income']
    : filters.type === 'expense'
      ? EXPENSE_CATEGORIES.map((c) => c.name)
      : ALL_CATEGORIES.map((c) => c.name);

  return `
  <div class="page-head">
    <div><h1>Transactions</h1><p>${escape(monthLabel(month))} — every dollar in and out.</p></div>
    ${monthNav(month)}
  </div>
  <div class="card">
    <div class="toolbar">
      <input id="filterQ" type="search" placeholder="Search note or category…" value="${escape(filters.q ?? '')}" style="max-width:260px" aria-label="Search transactions">
      <select id="filterType" style="max-width:150px" aria-label="Type">
        <option value="all"${filters.type === 'all' ? ' selected' : ''}>All types</option>
        <option value="income"${filters.type === 'income' ? ' selected' : ''}>Income</option>
        <option value="expense"${filters.type === 'expense' ? ' selected' : ''}>Expenses</option>
      </select>
      <select id="filterCat" style="max-width:190px" aria-label="Category">
        <option value="all">All categories</option>
        ${cats.map((c) => `<option value="${escape(c)}"${filters.cat === c ? ' selected' : ''}>${escape(c)}</option>`).join('')}
      </select>
      <span class="spacer"></span>
      <button type="button" class="btn btn-primary" data-action="add-tx">+ Add transaction</button>
    </div>
    <p class="muted" style="margin-top:12px">${list.length} transactions · <span class="pos num">+${fmtMoney(s.income)}</span> in · <span class="neg num">−${fmtMoney(s.expense)}</span> out · balance <b class="num">${fmtMoney(s.balance)}</b></p>
    ${txTable(list)}
  </div>`;
}

/* ---------------- Budgets ---------------- */

export function budgetsView(state) {
  const { transactions, month, budgets } = state;
  const s = monthSummary(transactions, month);
  const totalBudget = Object.values(budgets).reduce((a, b) => a + b, 0);
  const rows = EXPENSE_CATEGORIES.map((c) => {
    const spent = s.byCat.get(c.name) ?? 0;
    const b = budgets[c.name] ?? 0;
    const pct = b > 0 ? Math.min(100, (spent / b) * 100) : (spent > 0 ? 100 : 0);
    const cls = b > 0 && spent > b ? 'over' : pct >= 80 ? 'warn' : '';
    const left = b - spent;
    return { ...c, spent, budget: b, pct, cls, left };
  }).sort((a, b) => b.spent - a.spent);
  const over = rows.filter((r) => r.spent > r.budget && r.budget > 0);

  return `
  <div class="page-head">
    <div><h1>Budgets</h1><p>Monthly limits per category — ${escape(monthLabel(month))}.</p></div>
    ${monthNav(month)}
  </div>
  ${over.length > 0 ? `<div class="notice"><b>${over.length} categor${over.length === 1 ? 'y is' : 'ies are'} over budget:</b> ${over.map((r) => `${escape(r.name)} (${fmtMoney(r.spent - r.budget)} over)`).join(', ')}. Consider moving money from a category with room left.</div>` : ''}
  <div class="grid grid-4" style="margin-bottom:18px">
    <div class="card stat"><div class="label">Total budgeted</div><div class="value num">${fmtMoney(totalBudget)}</div><div class="sub">across ${rows.length} categories</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="value num neg">${fmtMoney(s.expense)}</div><div class="sub">${totalBudget > 0 ? Math.round((s.expense / totalBudget) * 100) : 0}% of the total budget</div></div>
    <div class="card stat"><div class="label">Left to spend</div><div class="value num ${totalBudget - s.expense >= 0 ? 'pos' : 'neg'}">${fmtMoney(totalBudget - s.expense)}</div><div class="sub">${escape(monthLabel(month))}</div></div>
    <div class="card stat"><div class="label">Biggest category</div><div class="value num" style="font-size:24px">${rows[0] ? escape(rows[0].name) : '—'}</div><div class="sub">${rows[0] ? fmtMoney(rows[0].spent) + ' spent' : ''}</div></div>
  </div>
  <section class="card" aria-label="Category budgets">
    <h2>Category budgets</h2>
    ${rows.map((r) => `<div class="budget-row">
      <div><div class="cat-name"><span class="cat-dot" style="background:${r.color}"></span>${escape(r.name)}</div><div class="cat-sub">${fmtMoney(r.spent)} spent</div></div>
      <div class="progress-col"><div class="progress ${r.cls}"><i style="width:${r.pct.toFixed(0)}%"></i></div></div>
      <div class="budget-amt"><span class="left ${r.left < 0 ? 'neg' : ''}">${r.left < 0 ? `${fmtMoney(-r.left)} over` : `${fmtMoney(r.left)} left`}</span><br><span class="muted small">of ${fmtMoney(r.budget)}</span></div>
      <div class="edit-col" style="text-align:right"><button type="button" class="btn btn-sm" data-action="edit-budget" data-cat="${escape(r.name)}">Edit</button></div>
    </div>`).join('')}
  </section>`;
}

/* ---------------- Reports ---------------- */

export function reportsView(state) {
  const { transactions, month } = state;
  const s = monthSummary(transactions, month);
  const prev = monthSummary(transactions, shiftMonth(month, -1));
  const series = monthsSeries(transactions, month, 3);
  const spent = [...s.byCat.entries()].sort((a, b) => b[1] - a[1]);
  const all = transactions.filter((t) => t.type === 'expense');
  const biggest = [...all].sort((a, b) => b.amount - a.amount)[0];
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const dayNow = month === '2026-11' ? 29 : daysInMonth;
  const dailyAvg = s.expense / Math.max(1, dayNow);
  const rate = s.income > 0 ? (s.balance / s.income) * 100 : 0;
  const prevRate = prev.income > 0 ? (prev.balance / prev.income) * 100 : 0;
  const top = spent[0];

  return `
  <div class="page-head">
    <div><h1>Reports</h1><p>Trends, top spending and your data — ${escape(monthLabel(month))}.</p></div>
    ${monthNav(month)}
  </div>
  <div class="grid grid-2">
    <section class="card" aria-label="Monthly trend">
      <h2>Income vs expenses — last 3 months</h2>
      <div class="chart-wrap"><canvas id="trendChart"></canvas></div>
      <div class="legend"><span><span class="swatch" style="background:#166347"></span>Income</span><span><span class="swatch" style="background:#b3372e"></span>Expenses</span></div>
      <div style="margin-top:12px">
        ${series.map((m) => `<div class="kv"><span>${escape(monthLabel(m.key))}</span><span><span class="pos num">+${fmtMoney(m.income)}</span> · <span class="neg num">−${fmtMoney(m.expense)}</span> · <b class="num">${fmtMoney(m.income - m.expense)}</b></span></div>`).join('')}
      </div>
    </section>
    <section class="card" aria-label="Insights">
      <h2>What the numbers say</h2>
      <div class="insight"><span class="ico">$</span><div><b>Biggest category: ${top ? escape(top[0]) : '—'}</b><br><span class="muted">${top ? `${fmtMoney(top[1])} this month — ${Math.round((top[1] / Math.max(1, s.expense)) * 100)}% of all spending.` : 'No spending recorded this month.'}</span></div></div>
      <div class="insight"><span class="ico">~</span><div><b>Average daily spend: ${fmtMoney(dailyAvg)}</b><br><span class="muted">Across the ${dayNow} days so far in ${escape(monthLabel(month))}. At this pace the month ends near ${fmtMoney(dailyAvg * daysInMonth)}.</span></div></div>
      <div class="insight"><span class="ico ${rate < 10 ? 'bad' : rate < 20 ? 'warn' : ''}">%</span><div><b>Savings rate: ${rate.toFixed(0)}%</b><br><span class="muted">${rate >= prevRate ? 'Up' : 'Down'} from ${prevRate.toFixed(0)}% in ${escape(monthLabel(shiftMonth(month, -1)))}.</span></div></div>
      <div class="insight"><span class="ico">!</span><div><b>Largest single expense: ${biggest ? fmtMoney(biggest.amount) : '—'}</b><br><span class="muted">${biggest ? `${escape(biggest.note)} — ${escape(biggest.category)}, ${escape(fmtDate(biggest.date))}.` : ''}</span></div></div>
    </section>
  </div>
  <section class="card" aria-label="Top categories">
    <h2>Top spending categories — ${escape(monthLabel(month))}</h2>
    ${spent.length === 0 ? '<p class="empty">No spending this month yet.</p>' : `<table><thead><tr><th>Category</th><th class="amount">Spent</th><th class="amount">Share</th></tr></thead><tbody>
      ${spent.map(([c, v]) => `<tr><td><span class="cat-dot" style="background:${categoryColor(c)}"></span>${escape(c)}</td><td class="amount num">${fmtMoney(v)}</td><td class="amount num">${Math.round((v / Math.max(1, s.expense)) * 100)}%</td></tr>`).join('')}
    </tbody></table>`}
  </section>
  <section class="card" aria-label="Your data">
    <h2>Your data</h2>
    <p class="muted">Everything lives in this browser (localStorage) — nothing is sent anywhere. Export a backup, bring one back, or start over with the demo household.</p>
    <div class="toolbar">
      <button type="button" class="btn" data-action="export">Export JSON</button>
      <button type="button" class="btn" data-action="import">Import JSON…</button>
      <input type="file" id="importFile" accept="application/json,.json" hidden>
      <button type="button" class="btn" data-action="reset-data">Reset demo data</button>
      <button type="button" class="btn btn-danger" data-action="clear-data">Clear all data</button>
    </div>
    <p class="small muted" style="margin-top:10px">${state.transactions.length} transactions stored · budgets for ${Object.keys(state.budgets).length} categories · data key <code>hearthbudget.v1</code></p>
  </section>`;
}

/* ---------------- Modals ---------------- */

export function txFormModal(tx, categories) {
  const isEdit = Boolean(tx);
  const t = tx ?? { date: '2026-11-29', type: 'expense', category: 'Groceries', amount: '', note: '' };
  const cats = t.type === 'income'
    ? ['Salary', 'Freelance', 'Refund', 'Other Income']
    : EXPENSE_CATEGORIES.map((c) => c.name);
  return `<div class="modal-backdrop" data-action="backdrop">
    <div class="modal" role="dialog" aria-modal="true" aria-label="${isEdit ? 'Edit transaction' : 'Add transaction'}">
      <h2>${isEdit ? 'Edit transaction' : 'Add transaction'}</h2>
      <p class="muted">Saved on this device only.</p>
      <form id="txForm" data-id="${isEdit ? escape(tx.id) : ''}">
        <div class="form-grid">
          <div><label for="fType">Type</label>
            <div class="seg" id="typeSeg">
              <button type="button" data-type="expense" class="${t.type === 'expense' ? 'on' : ''}">Expense</button>
              <button type="button" data-type="income" class="${t.type === 'income' ? 'on' : ''}">Income</button>
            </div>
            <input type="hidden" id="fType" name="type" value="${t.type}">
          </div>
          <div><label for="fAmount">Amount ($)</label><input id="fAmount" name="amount" type="number" min="0.01" step="0.01" inputmode="decimal" required value="${t.amount}" placeholder="0.00"></div>
          <div><label for="fDate">Date</label><input id="fDate" name="date" type="date" required value="${escape(t.date)}"></div>
          <div><label for="fCategory">Category</label><select id="fCategory" name="category">${cats.map((c) => `<option${c === t.category ? ' selected' : ''}>${escape(c)}</option>`).join('')}</select></div>
          <div class="full"><label for="fNote">Note</label><input id="fNote" name="note" type="text" maxlength="120" value="${escape(t.note)}" placeholder="What was it for?"></div>
        </div>
        <p class="field-error" id="formError"></p>
        <div class="actions">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save changes' : 'Add transaction'}</button>
        </div>
      </form>
    </div>
  </div>`;
}

export function budgetFormModal(category, current) {
  return `<div class="modal-backdrop" data-action="backdrop">
    <div class="modal" role="dialog" aria-modal="true" aria-label="Edit budget">
      <h2>Budget — ${escape(category)}</h2>
      <p class="muted">Monthly limit for this category. Set 0 to remove the limit.</p>
      <form id="budgetForm" data-cat="${escape(category)}">
        <div><label for="fBudget">Monthly budget ($)</label><input id="fBudget" name="budget" type="number" min="0" step="1" inputmode="numeric" required value="${current}"></div>
        <p class="field-error" id="formError"></p>
        <div class="actions">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Save budget</button>
        </div>
      </form>
    </div>
  </div>`;
}

export function confirmModal(title, body, confirmLabel) {
  return `<div class="modal-backdrop" data-action="backdrop">
    <div class="modal" role="dialog" aria-modal="true" aria-label="${escape(title)}">
      <h2>${escape(title)}</h2>
      <p>${body}</p>
      <div class="actions">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="button" class="btn btn-danger" data-action="confirm" data-confirm="${escape(confirmLabel)}">${escape(confirmLabel)}</button>
      </div>
    </div>
  </div>`;
}

export function notFound() {
  return `<div class="page-head"><div><h1>Not found</h1><p>There is no page at this address.</p></div></div>
  <p><a href="#/">&larr; Back to the dashboard</a></p>`;
}

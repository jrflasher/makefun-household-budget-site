// HearthBudget — state, routing and wiring.
// Routes: #/ (dashboard), #/transactions, #/budgets, #/reports.
// State lives in localStorage under STORAGE_KEY; first visit seeds the demo
// household from data.js. window.__shotReady is false while a page renders
// and true once it is on screen, so a screenshot script knows when to capture.

import { DEFAULT_BUDGETS, EXPENSE_CATEGORIES, seedTransactions } from './data.js';
import { drawCashflow, drawDonut, drawTrend } from './charts.js';
import {
  budgetsView, budgetFormModal, confirmModal, dashboard, escape, monthSummary,
  monthsSeries, notFound, reportsView, transactionsView, txFormModal,
} from './views.js';

const STORAGE_KEY = 'hearthbudget.v1';
const CURRENT_MONTH = '2026-11';

const app = document.getElementById('app');
const modalRoot = document.getElementById('modalRoot');

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch { /* corrupted storage: reseed below */ }
  return null;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    transactions: state.transactions,
    budgets: state.budgets,
  }));
}

const seeded = loadState();
const state = {
  transactions: seeded ? seeded.transactions : seedTransactions(),
  budgets: seeded ? seeded.budgets : { ...DEFAULT_BUDGETS },
  month: CURRENT_MONTH,
  filters: { q: '', type: 'all', cat: 'all' },
  pendingConfirm: null,
};
if (!seeded) saveState();

function route() {
  const hash = location.hash || '#/';
  if (hash.startsWith('#/transactions')) return 'transactions';
  if (hash.startsWith('#/budgets')) return 'budgets';
  if (hash.startsWith('#/reports')) return 'reports';
  return 'dashboard';
}

function render() {
  window.__shotReady = false;
  const page = route();
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === page);
  });
  if (page === 'transactions') {
    app.innerHTML = transactionsView(state);
    document.title = 'Transactions | HearthBudget';
  } else if (page === 'budgets') {
    app.innerHTML = budgetsView(state);
    document.title = 'Budgets | HearthBudget';
  } else if (page === 'reports') {
    app.innerHTML = reportsView(state);
    document.title = 'Reports | HearthBudget';
    const trend = document.getElementById('trendChart');
    if (trend) drawTrend(trend, monthsSeries(state.transactions, state.month, 3));
  } else if (page === 'dashboard') {
    app.innerHTML = dashboard(state);
    document.title = 'HearthBudget · Household Budget Planner';
    const cash = document.getElementById('cashflowChart');
    if (cash) drawCashflow(cash, monthsSeries(state.transactions, state.month, 6));
    const donut = document.getElementById('donutChart');
    if (donut) {
      const s = monthSummary(state.transactions, state.month);
      const slices = [...s.byCat.entries()]
        .map(([name, value]) => ({
          name, value,
          color: (EXPENSE_CATEGORIES.find((c) => c.name === name) ?? { color: '#8a8f98' }).color,
        }))
        .sort((a, b) => b.value - a.value);
      drawDonut(donut, slices);
    }
  } else {
    app.innerHTML = notFound();
    document.title = 'Not found | HearthBudget';
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function openModal(html) {
  modalRoot.innerHTML = html;
  const first = modalRoot.querySelector('input, select, button.btn-primary');
  if (first) first.focus();
}

function closeModal() {
  modalRoot.innerHTML = '';
  state.pendingConfirm = null;
}

function newId() {
  return `tx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function refreshCategoryOptions(form, type) {
  const select = form.querySelector('#fCategory');
  const cats = type === 'income'
    ? ['Salary', 'Freelance', 'Refund', 'Other Income']
    : EXPENSE_CATEGORIES.map((c) => c.name);
  const current = select.value;
  select.innerHTML = cats.map((c) => `<option${c === current ? ' selected' : ''}>${escape(c)}</option>`).join('');
  if (!cats.includes(current)) select.value = cats[0];
}

/* ---- global clicks (delegation) ---- */
document.addEventListener('click', (event) => {
  // Type segmented control inside the transaction form (no data-action of its own).
  const typeBtn = event.target.closest('[data-type]');
  if (typeBtn) {
    const form = typeBtn.closest('form');
    if (!form) return;
    form.querySelector('#fType').value = typeBtn.dataset.type;
    form.querySelectorAll('#typeSeg button').forEach((b) => b.classList.toggle('on', b === typeBtn));
    refreshCategoryOptions(form, typeBtn.dataset.type);
    return;
  }
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'prev-month' || action === 'next-month') {
    const delta = action === 'prev-month' ? -1 : 1;
    const [y, m] = state.month.split('-').map(Number);
    let nm = m + delta, ny = y;
    while (nm < 1) { nm += 12; ny -= 1; }
    while (nm > 12) { nm -= 12; ny += 1; }
    state.month = `${ny}-${String(nm).padStart(2, '0')}`;
    render();
    return;
  }
  if (action === 'add-tx') { openModal(txFormModal(null)); return; }
  if (action === 'edit-tx') {
    const tx = state.transactions.find((t) => t.id === el.dataset.id);
    if (tx) openModal(txFormModal(tx));
    return;
  }
  if (action === 'delete-tx') {
    const tx = state.transactions.find((t) => t.id === el.dataset.id);
    if (!tx) return;
    state.pendingConfirm = { kind: 'delete-tx', id: tx.id };
    openModal(confirmModal('Delete transaction?', `Delete <b>${escape(tx.note)}</b> (${tx.type === 'income' ? '+' : '−'}$${tx.amount.toFixed(2)}, ${escape(tx.category)})? This cannot be undone.`, 'Delete'));
    return;
  }
  if (action === 'edit-budget') {
    openModal(budgetFormModal(el.dataset.cat, state.budgets[el.dataset.cat] ?? 0));
    return;
  }
  if (action === 'close-modal') { closeModal(); return; }
  if (action === 'backdrop' && event.target === el) { closeModal(); return; }
  if (action === 'confirm' && state.pendingConfirm) {
    const pending = state.pendingConfirm;
    closeModal();
    if (pending.kind === 'delete-tx') {
      state.transactions = state.transactions.filter((t) => t.id !== pending.id);
      saveState();
      render();
    } else if (pending.kind === 'reset-data') {
      state.transactions = seedTransactions();
      state.budgets = { ...DEFAULT_BUDGETS };
      state.month = CURRENT_MONTH;
      saveState();
      render();
    } else if (pending.kind === 'clear-data') {
      state.transactions = [];
      state.budgets = {};
      saveState();
      render();
    }
    return;
  }
  if (action === 'export') {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), transactions: state.transactions, budgets: state.budgets }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hearthbudget-${state.month}.json`;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }
  if (action === 'import') {
    document.getElementById('importFile')?.click();
    return;
  }
  if (action === 'reset-data') {
    state.pendingConfirm = { kind: 'reset-data' };
    openModal(confirmModal('Reset demo data?', 'This replaces everything with the original Rivera household demo data. Your changes will be lost.', 'Reset data'));
    return;
  }
  if (action === 'clear-data') {
    state.pendingConfirm = { kind: 'clear-data' };
    openModal(confirmModal('Clear all data?', 'This deletes every transaction and budget on this device. This cannot be undone.', 'Clear everything'));
    return;
  }
});
/* ---- forms ---- */
document.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const errorEl = form.querySelector('#formError');
  if (form.id === 'txForm') {
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    const date = String(data.get('date'));
    const category = String(data.get('category'));
    const note = String(data.get('note') ?? '').trim();
    const type = String(data.get('type'));
    if (!Number.isFinite(amount) || amount <= 0) { errorEl.textContent = 'Enter an amount greater than 0.'; return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { errorEl.textContent = 'Pick a date.'; return; }
    if (!note) { errorEl.textContent = 'Add a short note so you know what this was.'; return; }
    const id = form.dataset.id;
    if (id) {
      const tx = state.transactions.find((t) => t.id === id);
      if (tx) Object.assign(tx, { date, type, category, amount, note });
    } else {
      state.transactions.push({ id: newId(), date, type, category, amount, note });
    }
    state.month = date.slice(0, 7);
    saveState();
    closeModal();
    if (route() !== 'transactions') location.hash = '#/transactions';
    else render();
    return;
  }
  if (form.id === 'budgetForm') {
    const budget = Number(new FormData(form).get('budget'));
    if (!Number.isFinite(budget) || budget < 0) { errorEl.textContent = 'Enter 0 or more.'; return; }
    state.budgets[form.dataset.cat] = budget;
    saveState();
    closeModal();
    render();
  }
});

/* ---- filters (transactions page) ---- */
document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'filterQ') { state.filters.q = el.value; render(); restoreFilterFocus('filterQ', el.selectionStart); }
});
document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'filterType') { state.filters.type = el.value; state.filters.cat = 'all'; render(); }
  if (el.id === 'filterCat') { state.filters.cat = el.value; render(); }
  if (el.id === 'importFile' && el.files && el.files[0]) {
    const file = el.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!Array.isArray(data.transactions) || typeof data.budgets !== 'object') throw new Error('bad file');
        state.transactions = data.transactions.filter((t) => t && typeof t.amount === 'number' && typeof t.date === 'string');
        state.budgets = data.budgets;
        saveState();
        render();
      } catch {
        openModal(confirmModal('Import failed', 'That file is not a HearthBudget export. Nothing was changed.', 'OK'));
        const okBtn = modalRoot.querySelector('[data-action="confirm"]');
        if (okBtn) okBtn.dataset.action = 'close-modal';
      }
    };
    reader.readAsText(file);
    el.value = '';
  }
});

function restoreFilterFocus(id, pos) {
  const el = document.getElementById(id);
  if (!el) return;
  el.focus();
  try { el.setSelectionRange(pos, pos); } catch { /* not a text input */ }
}

/* ---- header add button ---- */
document.getElementById('addTxBtn')?.addEventListener('click', () => openModal(txFormModal(null)));

/* ---- keyboard ---- */
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModal();
});

window.addEventListener('hashchange', render);
render();

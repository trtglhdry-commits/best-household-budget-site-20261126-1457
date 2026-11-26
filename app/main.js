// main.js — the app's controller: hash routing, event wiring, and drawing
// the charts after each view renders. All state lives in data.js and is
// saved to localStorage on every change.

import {
  CURRENT_MONTH, loadState, saveState, resetState, newId,
  totalsForMonth, spendingByCategory, dailySpending, monthShort,
  fmtIDR, shiftMonth, MONTHLY_HISTORY,
} from './data.js';
import {
  renderDashboard, renderTransactions, renderBudgets,
  renderBills, renderGoals, renderReports,
} from './views.js';
import {
  drawDonut, drawMonthBars, drawDailyLine, drawCategoryBars,
} from './charts.js';

const ROUTES = {
  '': renderDashboard,
  dashboard: renderDashboard,
  transaksi: renderTransactions,
  anggaran: renderBudgets,
  tagihan: renderBills,
  tujuan: renderGoals,
  laporan: renderReports,
};

const NAV = [
  ['dashboard', 'Dasbor'],
  ['transaksi', 'Transaksi'],
  ['anggaran', 'Anggaran'],
  ['tagihan', 'Tagihan'],
  ['tujuan', 'Tujuan'],
  ['laporan', 'Laporan'],
];

let state = loadState();
let month = CURRENT_MONTH;
let filters = { q: '', category: '', type: '' };
let editingId = null;

const viewEl = document.getElementById('view');
const navEl = document.getElementById('nav');

// ---------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] ? hash : '';
}

function render() {
  const route = currentRoute();
  const renderFn = ROUTES[route] || renderDashboard;
  viewEl.innerHTML = renderFn(state, month, filters);
  navEl.innerHTML = NAV.map(([key, label]) =>
    `<a href="#/${key}" class="${(route === key || (route === '' && key === 'dashboard')) ? 'active' : ''}">${label}</a>`).join('');
  drawCharts(route);
  const q = document.getElementById('filter-q');
  if (q) q.addEventListener('input', () => { filters.q = q.value; render(); keepFocus('filter-q', q.selectionStart); });
  const fc = document.getElementById('filter-category');
  if (fc) fc.addEventListener('change', () => { filters.category = fc.value; render(); });
  const ft = document.getElementById('filter-type');
  if (ft) ft.addEventListener('change', () => { filters.type = ft.value; render(); });
}

function keepFocus(id, pos) {
  const el = document.getElementById(id);
  if (el) {
    el.focus();
    try { el.setSelectionRange(pos, pos); } catch { /* number/date inputs */ }
  }
}

function drawCharts(route) {
  const donut = document.getElementById('chart-donut');
  if (donut) {
    const byCat = spendingByCategory(state, month).filter((c) => c.spent > 0);
    const totals = totalsForMonth(state, month);
    drawDonut(donut, byCat, { centerTop: 'Pengeluaran', centerBottom: fmtIDR(totals.expense) });
  }
  const bars = document.getElementById('chart-bars');
  if (bars) {
    const history = MONTHLY_HISTORY.filter((h) => h.month < month)
      .concat([{ month, income: totalsForMonth(state, month).income, expense: totalsForMonth(state, month).expense }])
      .slice(-6);
    drawMonthBars(bars, history.map((h) => ({ label: monthShort(h.month), income: h.income, expense: h.expense })));
  }
  const daily = document.getElementById('chart-daily');
  if (daily) {
    const points = dailySpending(state, month).map((d) => ({
      label: d.date.slice(8, 10) + '/' + d.date.slice(5, 7),
      amount: d.amount,
    }));
    drawDailyLine(daily, points);
  }
  const cats = document.getElementById('chart-categories');
  if (cats) {
    drawCategoryBars(cats, spendingByCategory(state, month));
  }
}

// ---------------------------------------------------------------------------
// Toasts
// ---------------------------------------------------------------------------

function toast(message) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2600);
}

// ---------------------------------------------------------------------------
// Transactions
// ---------------------------------------------------------------------------

function readTransactionForm(form) {
  const data = new FormData(form);
  const amount = Math.round(Number(data.get('amount')));
  const desc = String(data.get('desc') || '').trim();
  const date = String(data.get('date') || '');
  if (!desc || !date || !Number.isFinite(amount) || amount <= 0) return null;
  return {
    date,
    desc,
    category: String(data.get('category') || 'belanja'),
    type: data.get('type') === 'income' ? 'income' : 'expense',
    amount,
  };
}

function submitTransaction(form) {
  const values = readTransactionForm(form);
  if (!values) {
    toast('Isi semua kolom dengan benar — jumlah harus lebih dari Rp 0.');
    return;
  }
  if (values.type === 'income' && values.category !== 'pendapatan') values.category = 'pendapatan';
  if (values.type === 'expense' && values.category === 'pendapatan') values.category = 'belanja';

  if (editingId) {
    const t = state.transactions.find((x) => x.id === editingId);
    if (t) Object.assign(t, values);
    editingId = null;
    toast('Transaksi diperbarui.');
  } else {
    state.transactions.push({ id: newId('t'), ...values });
    toast('Transaksi ditambahkan.');
  }
  saveState(state);
  render();
}

function startEditTransaction(id) {
  const t = state.transactions.find((x) => x.id === id);
  if (!t) return;
  editingId = id;
  const form = document.getElementById('add-transaction');
  if (!form) {
    window.location.hash = '#/transaksi';
    setTimeout(() => startEditTransaction(id), 50);
    return;
  }
  form.date.value = t.date;
  form.desc.value = t.desc;
  form.category.value = t.category;
  form.type.value = t.type;
  form.amount.value = t.amount;
  form.querySelector('button[type="submit"]').textContent = 'Simpan perubahan';
  const note = document.getElementById('edit-note');
  if (note) note.hidden = false;
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  form.desc.focus();
}

// ---------------------------------------------------------------------------
// Global click delegation — every button in every view goes through here.
// ---------------------------------------------------------------------------

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  const id = target.dataset.id;

  if (action === 'month-prev') { month = shiftMonth(month, -1); render(); }
  if (action === 'month-next') { month = shiftMonth(month, 1); render(); }

  if (action === 'edit-transaction') startEditTransaction(id);

  if (action === 'delete-transaction') {
    const t = state.transactions.find((x) => x.id === id);
    if (t && window.confirm('Hapus transaksi "' + t.desc + '" (' + fmtIDR(t.amount) + ')?')) {
      state.transactions = state.transactions.filter((x) => x.id !== id);
      saveState(state);
      toast('Transaksi dihapus.');
      render();
    }
  }

  if (action === 'cancel-edit') {
    editingId = null;
    render();
  }

  if (action === 'clear-filters') {
    filters = { q: '', category: '', type: '' };
    render();
  }

  if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (bill) {
      bill.paid = target.checked;
      saveState(state);
      toast(bill.paid ? '"' + bill.name + '" ditandai lunas.' : '"' + bill.name + '" ditandai belum dibayar.');
      render();
    }
  }

  if (action === 'delete-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (bill && window.confirm('Hapus tagihan "' + bill.name + '"?')) {
      state.bills = state.bills.filter((b) => b.id !== id);
      saveState(state);
      toast('Tagihan dihapus.');
      render();
    }
  }

  if (action === 'delete-goal') {
    const goal = state.goals.find((g) => g.id === id);
    if (goal && window.confirm('Hapus tujuan "' + goal.name + '"? Dana yang sudah terkumpul (' + fmtIDR(goal.saved) + ') ikut terhapus dari catatan.')) {
      state.goals = state.goals.filter((g) => g.id !== id);
      saveState(state);
      toast('Tujuan dihapus.');
      render();
    }
  }

  if (action === 'reset-data') {
    if (window.confirm('Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.')) {
      state = resetState();
      editingId = null;
      month = CURRENT_MONTH;
      render();
      toast('Data dikembalikan ke contoh awal.');
    }
  }
});

// ---------------------------------------------------------------------------
// Form submissions — one delegated handler for every form in every view.
// ---------------------------------------------------------------------------

document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();

  if (form.id === 'quick-add' || form.id === 'add-transaction') {
    submitTransaction(form);
    return;
  }

  if (form.classList.contains('budget-edit')) {
    const category = form.dataset.category;
    const limit = Math.round(Number(new FormData(form).get('limit')));
    if (!Number.isFinite(limit) || limit < 0) {
      toast('Anggaran harus angka Rp 0 atau lebih.');
      return;
    }
    state.budgets[category] = limit;
    saveState(state);
    toast('Anggaran diperbarui.');
    render();
    return;
  }

  if (form.id === 'add-bill') {
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const amount = Math.round(Number(data.get('amount')));
    const dueDay = Math.round(Number(data.get('dueDay')));
    if (!name || !Number.isFinite(amount) || amount <= 0 || dueDay < 1 || dueDay > 31) {
      toast('Isi nama, jumlah, dan tanggal jatuh tempo (1–31) dengan benar.');
      return;
    }
    state.bills.push({
      id: newId('b'),
      name,
      amount,
      dueDay,
      paid: false,
      note: String(data.get('note') || '').trim() || 'Tagihan baru',
    });
    saveState(state);
    toast('Tagihan ditambahkan.');
    render();
    return;
  }

  if (form.classList.contains('goal-add')) {
    const goal = state.goals.find((g) => g.id === form.dataset.id);
    const amount = Math.round(Number(new FormData(form).get('amount')));
    if (!goal || !Number.isFinite(amount) || amount <= 0) {
      toast('Masukkan jumlah dana yang valid.');
      return;
    }
    goal.saved += amount;
    saveState(state);
    toast(fmtIDR(amount) + ' ditambahkan ke ' + goal.name + '.');
    render();
    return;
  }

  if (form.id === 'add-goal') {
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const target = Math.round(Number(data.get('target')));
    const saved = Math.round(Number(data.get('saved')) || 0);
    if (!name || !Number.isFinite(target) || target <= 0 || saved < 0) {
      toast('Isi nama dan target tabungan dengan benar.');
      return;
    }
    state.goals.push({
      id: newId('g'),
      name,
      target,
      saved: Math.min(saved, target),
      note: String(data.get('note') || '').trim() || 'Tujuan baru keluarga',
    });
    saveState(state);
    toast('Tujuan "' + name + '" dibuat.');
    render();
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => drawCharts(currentRoute()));

render();

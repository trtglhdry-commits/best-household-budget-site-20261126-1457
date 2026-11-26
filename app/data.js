// data.js — the household's money: seed data, persistence, and the small
// calculations every view needs. All figures are for one fictional Jakarta
// household, the Prasetyo family, in Indonesian rupiah (IDR).

export const APP_NAME = 'DompetKeluarga';
export const STORAGE_KEY = 'dompetkeluarga-v1';
export const CURRENT_MONTH = '2026-11';

// Spending categories. Each has its own colour, used in charts, bars and dots.
export const CATEGORIES = [
  { id: 'belanja', name: 'Belanja Harian', color: '#2e7d5b' },
  { id: 'makan', name: 'Makan di Luar', color: '#e07a3f' },
  { id: 'transport', name: 'Transportasi', color: '#3a7ca5' },
  { id: 'tagihan', name: 'Tagihan & Utilitas', color: '#7a5fb0' },
  { id: 'pendidikan', name: 'Pendidikan', color: '#b08a2e' },
  { id: 'kesehatan', name: 'Kesehatan', color: '#c94f6d' },
  { id: 'hiburan', name: 'Hiburan', color: '#4fa08a' },
  { id: 'lainnya', name: 'Lainnya', color: '#8a8f98' },
];

export const INCOME_CATEGORY = { id: 'pendapatan', name: 'Pendapatan', color: '#2e7d5b' };

export function categoryById(id) {
  if (id === 'pendapatan') return INCOME_CATEGORY;
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// ---------------------------------------------------------------------------
// Seed data — November 2026 is the current month; October is seeded too so
// month navigation shows real history. Income for November is exactly
// Rp 12.500.000 (gaji Rp 10.000.000 + usaha sampingan Rp 2.500.000).
// ---------------------------------------------------------------------------

const SEED_TRANSACTIONS = [
  // --- November 2026: income ---
  { id: 't-n01', date: '2026-11-01', desc: 'Gaji bulanan — Ayah (kantor)', category: 'pendapatan', type: 'income', amount: 10000000 },
  { id: 't-n02', date: '2026-11-05', desc: 'Usaha sampingan — jualan online', category: 'pendapatan', type: 'income', amount: 2500000 },

  // --- November 2026: belanja harian ---
  { id: 't-n03', date: '2026-11-01', desc: 'Belanja mingguan — Pasar Minggu', category: 'belanja', type: 'expense', amount: 685000 },
  { id: 't-n04', date: '2026-11-04', desc: 'Supermarket — beras, minyak, telur', category: 'belanja', type: 'expense', amount: 542000 },
  { id: 't-n05', date: '2026-11-08', desc: 'Belanja mingguan — sayur & buah', category: 'belanja', type: 'expense', amount: 478000 },
  { id: 't-n06', date: '2026-11-12', desc: 'Supermarket — kebutuhan dapur', category: 'belanja', type: 'expense', amount: 396000 },
  { id: 't-n07', date: '2026-11-15', desc: 'Belanja mingguan — Pasar Minggu', category: 'belanja', type: 'expense', amount: 512000 },
  { id: 't-n08', date: '2026-11-19', desc: 'Supermarket — susu & camilan anak', category: 'belanja', type: 'expense', amount: 287000 },
  { id: 't-n09', date: '2026-11-22', desc: 'Belanja mingguan — sayur & lauk', category: 'belanja', type: 'expense', amount: 445000 },
  { id: 't-n10', date: '2026-11-25', desc: 'Toko kelontong — gula, kopi, sabun', category: 'belanja', type: 'expense', amount: 168000 },

  // --- November 2026: makan di luar ---
  { id: 't-n11', date: '2026-11-02', desc: 'Makan malam keluarga — warteg', category: 'makan', type: 'expense', amount: 96000 },
  { id: 't-n12', date: '2026-11-07', desc: 'Makan siang — ayam geprek', category: 'makan', type: 'expense', amount: 78000 },
  { id: 't-n13', date: '2026-11-14', desc: 'Makan malam — resto keluarga', category: 'makan', type: 'expense', amount: 342000 },
  { id: 't-n14', date: '2026-11-18', desc: 'Kopi & roti — kafe dekat kantor', category: 'makan', type: 'expense', amount: 86000 },
  { id: 't-n15', date: '2026-11-21', desc: 'Makan siang akhir pekan — bakso & es teh', category: 'makan', type: 'expense', amount: 124000 },
  { id: 't-n16', date: '2026-11-24', desc: 'Pesan antar — nasi goreng', category: 'makan', type: 'expense', amount: 92000 },

  // --- November 2026: transportasi ---
  { id: 't-n17', date: '2026-11-03', desc: 'Bensin motor — Pertamina', category: 'transport', type: 'expense', amount: 150000 },
  { id: 't-n18', date: '2026-11-06', desc: 'Tol & parkir — perjalanan kantor', category: 'transport', type: 'expense', amount: 185000 },
  { id: 't-n19', date: '2026-11-10', desc: 'Ojek online — antar anak les', category: 'transport', type: 'expense', amount: 96000 },
  { id: 't-n20', date: '2026-11-13', desc: 'Bensin mobil — Pertamina', category: 'transport', type: 'expense', amount: 320000 },
  { id: 't-n21', date: '2026-11-17', desc: 'Servis motor — ganti oli', category: 'transport', type: 'expense', amount: 175000 },
  { id: 't-n22', date: '2026-11-20', desc: 'Ojek online — pulang kantor', category: 'transport', type: 'expense', amount: 74000 },
  { id: 't-n23', date: '2026-11-23', desc: 'Bensin motor — Pertamina', category: 'transport', type: 'expense', amount: 150000 },

  // --- November 2026: tagihan & utilitas ---
  { id: 't-n24', date: '2026-11-10', desc: 'Internet — IndiHome bulanan', category: 'tagihan', type: 'expense', amount: 385000 },
  { id: 't-n25', date: '2026-11-15', desc: 'Air — PDAM', category: 'tagihan', type: 'expense', amount: 210000 },
  { id: 't-n26', date: '2026-11-20', desc: 'Listrik — PLN token', category: 'tagihan', type: 'expense', amount: 685000 },
  { id: 't-n27', date: '2026-11-25', desc: 'Langganan streaming film', category: 'tagihan', type: 'expense', amount: 54000 },

  // --- November 2026: pendidikan ---
  { id: 't-n28', date: '2026-11-05', desc: 'SPP sekolah anak — November', category: 'pendidikan', type: 'expense', amount: 1500000 },
  { id: 't-n29', date: '2026-11-09', desc: 'Buku & alat tulis anak', category: 'pendidikan', type: 'expense', amount: 186000 },
  { id: 't-n30', date: '2026-11-16', desc: 'Les matematika anak', category: 'pendidikan', type: 'expense', amount: 350000 },

  // --- November 2026: kesehatan ---
  { id: 't-n31', date: '2026-11-11', desc: 'Apotek — vitamin & obat flu', category: 'kesehatan', type: 'expense', amount: 142000 },
  { id: 't-n32', date: '2026-11-19', desc: 'Periksa gigi anak — klinik', category: 'kesehatan', type: 'expense', amount: 275000 },

  // --- November 2026: hiburan ---
  { id: 't-n33', date: '2026-11-08', desc: 'Bioskop — film keluarga', category: 'hiburan', type: 'expense', amount: 198000 },
  { id: 't-n34', date: '2026-11-22', desc: 'Langganan musik streaming', category: 'hiburan', type: 'expense', amount: 59000 },

  // --- November 2026: lainnya ---
  { id: 't-n35', date: '2026-11-06', desc: 'Potong rambut — ayah & anak', category: 'lainnya', type: 'expense', amount: 90000 },
  { id: 't-n36', date: '2026-11-14', desc: 'Laundry — selimut & gorden', category: 'lainnya', type: 'expense', amount: 135000 },
  { id: 't-n37', date: '2026-11-21', desc: 'Hadiah ulang tahun — keponakan', category: 'lainnya', type: 'expense', amount: 250000 },

  // --- October 2026: a shorter real history for month navigation ---
  { id: 't-o01', date: '2026-10-01', desc: 'Gaji bulanan — Ayah (kantor)', category: 'pendapatan', type: 'income', amount: 10000000 },
  { id: 't-o02', date: '2026-10-04', desc: 'Usaha sampingan — jualan online', category: 'pendapatan', type: 'income', amount: 2100000 },
  { id: 't-o03', date: '2026-10-03', desc: 'Belanja mingguan — Pasar Minggu', category: 'belanja', type: 'expense', amount: 612000 },
  { id: 't-o04', date: '2026-10-07', desc: 'Supermarket — kebutuhan dapur', category: 'belanja', type: 'expense', amount: 498000 },
  { id: 't-o05', date: '2026-10-11', desc: 'Belanja mingguan — sayur & buah', category: 'belanja', type: 'expense', amount: 455000 },
  { id: 't-o06', date: '2026-10-15', desc: 'Supermarket — beras & minyak', category: 'belanja', type: 'expense', amount: 520000 },
  { id: 't-o07', date: '2026-10-19', desc: 'Belanja mingguan — Pasar Minggu', category: 'belanja', type: 'expense', amount: 489000 },
  { id: 't-o08', date: '2026-10-24', desc: 'Supermarket — susu & camilan', category: 'belanja', type: 'expense', amount: 312000 },
  { id: 't-o09', date: '2026-10-05', desc: 'SPP sekolah anak — Oktober', category: 'pendidikan', type: 'expense', amount: 1500000 },
  { id: 't-o10', date: '2026-10-12', desc: 'Les matematika anak', category: 'pendidikan', type: 'expense', amount: 350000 },
  { id: 't-o11', date: '2026-10-10', desc: 'Internet — IndiHome bulanan', category: 'tagihan', type: 'expense', amount: 385000 },
  { id: 't-o12', date: '2026-10-15', desc: 'Air — PDAM', category: 'tagihan', type: 'expense', amount: 198000 },
  { id: 't-o13', date: '2026-10-20', desc: 'Listrik — PLN token', category: 'tagihan', type: 'expense', amount: 642000 },
  { id: 't-o14', date: '2026-10-06', desc: 'Bensin motor — Pertamina', category: 'transport', type: 'expense', amount: 150000 },
  { id: 't-o15', date: '2026-10-13', desc: 'Bensin mobil — Pertamina', category: 'transport', type: 'expense', amount: 300000 },
  { id: 't-o16', date: '2026-10-18', desc: 'Tol & parkir', category: 'transport', type: 'expense', amount: 162000 },
  { id: 't-o17', date: '2026-10-09', desc: 'Makan malam — resto keluarga', category: 'makan', type: 'expense', amount: 298000 },
  { id: 't-o18', date: '2026-10-16', desc: 'Makan siang — ayam geprek', category: 'makan', type: 'expense', amount: 72000 },
  { id: 't-o19', date: '2026-10-22', desc: 'Pesan antar — nasi goreng', category: 'makan', type: 'expense', amount: 88000 },
  { id: 't-o20', date: '2026-10-08', desc: 'Apotek — vitamin', category: 'kesehatan', type: 'expense', amount: 98000 },
  { id: 't-o21', date: '2026-10-17', desc: 'Bioskop — film keluarga', category: 'hiburan', type: 'expense', amount: 175000 },
  { id: 't-o22', date: '2026-10-21', desc: 'Potong rambut — ayah & anak', category: 'lainnya', type: 'expense', amount: 90000 },
];

// Monthly budget limits (November 2026). Total: Rp 10.200.000.
const SEED_BUDGETS = {
  belanja: 3000000,
  makan: 900000,
  transport: 1300000,
  tagihan: 1500000,
  pendidikan: 2000000,
  kesehatan: 500000,
  hiburan: 400000,
  lainnya: 600000,
};

const SEED_BILLS = [
  { id: 'b1', name: 'SPP Sekolah Anak', amount: 1500000, dueDay: 5, paid: true, note: 'Setiap tanggal 5' },
  { id: 'b2', name: 'Internet — IndiHome', amount: 385000, dueDay: 10, paid: true, note: 'Setiap tanggal 10' },
  { id: 'b3', name: 'Cicilan Motor', amount: 875000, dueDay: 12, paid: true, note: 'Sisa 8 kali lagi' },
  { id: 'b4', name: 'Air — PDAM', amount: 210000, dueDay: 15, paid: true, note: 'Setiap tanggal 15' },
  { id: 'b5', name: 'Listrik — PLN', amount: 685000, dueDay: 20, paid: true, note: 'Token, isi sebelum habis' },
  { id: 'b6', name: 'Langganan Streaming', amount: 54000, dueDay: 25, paid: true, note: 'Dipotong otomatis' },
  { id: 'b7', name: 'Asuransi Kesehatan', amount: 450000, dueDay: 28, paid: false, note: 'Jatuh tempo 28 Nov' },
  { id: 'b8', name: 'Iuran RT & Kebersihan', amount: 150000, dueDay: 30, paid: false, note: 'Bayar ke Pak RT' },
];

const SEED_GOALS = [
  { id: 'g1', name: 'Dana Darurat', target: 15000000, saved: 9750000, note: '6x pengeluaran bulanan' },
  { id: 'g2', name: 'Liburan Keluarga ke Bali', target: 8000000, saved: 3200000, note: 'Berangkat Juni 2027' },
  { id: 'g3', name: 'Dana Pendidikan Anak', target: 25000000, saved: 11250000, note: 'Untuk masuk SMP tahun depan' },
  { id: 'g4', name: 'Renovasi Dapur', target: 6000000, saved: 1800000, note: 'Ganti kompor & wastafel' },
];

// Monthly income/expense history for the trend charts (June–October 2026).
export const MONTHLY_HISTORY = [
  { month: '2026-06', income: 12100000, expense: 8940000 },
  { month: '2026-07', income: 12500000, expense: 9320000 },
  { month: '2026-08', income: 12300000, expense: 9180000 },
  { month: '2026-09', income: 12500000, expense: 9410000 },
  { month: '2026-10', income: 12100000, expense: 7394000 },
];

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------

function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SEED_BUDGETS },
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !parsed.budgets) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the site still works for this visit.
  }
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return seedState();
}

// ---------------------------------------------------------------------------
// Formatting and month helpers
// ---------------------------------------------------------------------------

export function fmtIDR(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function fmtShort(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return fmtIDR(n);
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function monthKeyOf(dateStr) {
  return dateStr.slice(0, 7);
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + y;
}

export function monthShort(key) {
  return MONTH_NAMES[Number(key.slice(5, 7)) - 1].slice(0, 3);
}

export function shiftMonth(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

export function formatDate(dateStr) {
  const [, m, d] = dateStr.split('-').map(Number);
  return d + ' ' + MONTH_NAMES[m - 1].slice(0, 3) + ' ' + dateStr.slice(0, 4);
}

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ---------------------------------------------------------------------------
// Calculations
// ---------------------------------------------------------------------------

export function transactionsInMonth(state, monthKey) {
  return state.transactions
    .filter((t) => monthKeyOf(t.date) === monthKey)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function totalsForMonth(state, monthKey) {
  let income = 0;
  let expense = 0;
  for (const t of state.transactions) {
    if (monthKeyOf(t.date) !== monthKey) continue;
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}

export function spendingByCategory(state, monthKey) {
  const totals = {};
  for (const c of CATEGORIES) totals[c.id] = 0;
  for (const t of state.transactions) {
    if (t.type !== 'expense') continue;
    if (monthKeyOf(t.date) !== monthKey) continue;
    if (totals[t.category] === undefined) totals[t.category] = 0;
    totals[t.category] += t.amount;
  }
  return CATEGORIES.map((c) => ({ ...c, spent: totals[c.id] || 0 })).sort((a, b) => b.spent - a.spent);
}

export function budgetStatus(state, monthKey) {
  const spent = spendingByCategory(state, monthKey);
  return spent.map((c) => {
    const limit = state.budgets[c.id] || 0;
    const pct = limit > 0 ? (c.spent / limit) * 100 : 0;
    return { ...c, limit, pct, remaining: limit - c.spent };
  });
}

export function totalBudget(state) {
  return Object.values(state.budgets).reduce((a, b) => a + b, 0);
}

export function billsSummary(state) {
  const paid = state.bills.filter((b) => b.paid);
  const unpaid = state.bills.filter((b) => !b.paid);
  return {
    paidCount: paid.length,
    unpaidCount: unpaid.length,
    paidTotal: paid.reduce((a, b) => a + b.amount, 0),
    unpaidTotal: unpaid.reduce((a, b) => a + b.amount, 0),
    total: state.bills.reduce((a, b) => a + b.amount, 0),
  };
}

export function goalsSummary(state) {
  const saved = state.goals.reduce((a, g) => a + g.saved, 0);
  const target = state.goals.reduce((a, g) => a + g.target, 0);
  return { saved, target, pct: target > 0 ? (saved / target) * 100 : 0 };
}

export function dailySpending(state, monthKey) {
  const days = {};
  for (const t of state.transactions) {
    if (t.type !== 'expense') continue;
    if (monthKeyOf(t.date) !== monthKey) continue;
    days[t.date] = (days[t.date] || 0) + t.amount;
  }
  return Object.keys(days).sort().map((d) => ({ date: d, amount: days[d] }));
}

export function newId(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

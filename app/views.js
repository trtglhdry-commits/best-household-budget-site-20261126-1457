// views.js — one render function per page. Each returns an HTML string for
// its route; main.js puts it in #view and wires the controls. All numbers
// come from data.js, so every page agrees with every other page.

import {
  CATEGORIES, categoryById, fmtIDR, fmtShort, monthLabel, monthShort,
  totalsForMonth, spendingByCategory, budgetStatus, totalBudget,
  billsSummary, goalsSummary, dailySpending, transactionsInMonth,
  MONTHLY_HISTORY, CURRENT_MONTH, escapeHtml,
} from './data.js';

function statCard(label, value, sub, tone) {
  return `<div class="stat ${tone || ''}">
    <div class="stat-label">${label}</div>
    <div class="stat-value">${value}</div>
    <div class="stat-sub">${sub}</div>
  </div>`;
}

function progressBar(pct, tone) {
  const capped = Math.min(pct, 100);
  return `<div class="bar"><div class="bar-fill ${tone || ''}" style="width:${capped.toFixed(1)}%"></div></div>`;
}

function monthNav(month) {
  return `<div class="month-nav">
    <button class="btn ghost" data-action="month-prev" aria-label="Bulan sebelumnya">&larr;</button>
    <strong>${monthLabel(month)}</strong>
    <button class="btn ghost" data-action="month-next" aria-label="Bulan berikutnya">&rarr;</button>
  </div>`;
}

function categoryOptions(selected) {
  return CATEGORIES.map((c) =>
    `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.name}</option>`).join('');
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export function renderDashboard(state, month) {
  const totals = totalsForMonth(state, month);
  const byCat = spendingByCategory(state, month);
  const budgets = budgetStatus(state, month);
  const bills = billsSummary(state);
  const goals = goalsSummary(state);
  const recent = transactionsInMonth(state, month).slice(0, 7);
  const overBudget = budgets.filter((b) => b.pct >= 90);
  const upcoming = state.bills.filter((b) => !b.paid);
  const spentPct = totals.income > 0 ? (totals.expense / totals.income) * 100 : 0;

  const alerts = overBudget.length
    ? `<div class="alert warn"><strong>Perhatian:</strong> ${overBudget.map((b) => `${b.name} sudah ${Math.round(b.pct)}% dari anggaran`).join('; ')}.</div>`
    : `<div class="alert ok"><strong>Semua anggaran aman.</strong> Tidak ada kategori yang melewati 90% anggaran bulan ini.</div>`;

  return `
  <section class="page-head">
    <div>
      <h1>Dasbor Keluarga Prasetyo</h1>
      <p class="lede">Ringkasan keuangan rumah tangga bulan ${monthLabel(month)} — pemasukan, pengeluaran, tagihan, dan tabungan dalam satu pandangan.</p>
    </div>
    ${monthNav(month)}
  </section>

  <div class="stats">
    ${statCard('Pemasukan', fmtIDR(totals.income), 'Gaji + usaha sampingan', 'good')}
    ${statCard('Pengeluaran', fmtIDR(totals.expense), spentPct.toFixed(0) + '% dari pemasukan', totals.expense > totals.income ? 'bad' : '')}
    ${statCard('Sisa / Ditabung', fmtIDR(totals.balance), totals.balance >= 0 ? 'Masuk ke tabungan & dana darurat' : 'Pengeluaran melebihi pemasukan!', totals.balance >= 0 ? 'good' : 'bad')}
    ${statCard('Tagihan belum dibayar', fmtIDR(bills.unpaidTotal), bills.unpaidCount + ' tagihan menanti', bills.unpaidCount ? 'warn' : 'good')}
  </div>

  ${alerts}

  <div class="grid-2">
    <div class="card">
      <h2>Pengeluaran per Kategori</h2>
      <p class="muted">Donat menunjukkan ke mana uang bulan ini pergi.</p>
      <canvas id="chart-donut" height="220" aria-label="Diagram pengeluaran per kategori"></canvas>
      <ul class="legend">
        ${byCat.filter((c) => c.spent > 0).map((c) => `
          <li><span class="dot" style="background:${c.color}"></span>${c.name}
            <strong>${fmtIDR(c.spent)}</strong>
            <span class="muted">${totals.expense > 0 ? Math.round((c.spent / totals.expense) * 100) : 0}%</span></li>`).join('')}
      </ul>
    </div>

    <div class="card">
      <h2>Anggaran Bulan Ini</h2>
      <p class="muted">Total anggaran ${fmtIDR(totalBudget(state))} untuk 8 kategori.</p>
      ${budgets.slice(0, 5).map((b) => `
        <div class="budget-row">
          <div class="budget-row-top"><span>${b.name}</span><span>${fmtShort(b.spent)} / ${fmtShort(b.limit)}</span></div>
          ${progressBar(b.pct, b.pct >= 100 ? 'over' : b.pct >= 85 ? 'warn' : '')}
          <div class="muted small">${b.pct >= 100 ? 'Melebihi anggaran ' + fmtIDR(b.spent - b.limit) : 'Sisa ' + fmtIDR(b.remaining)}</div>
        </div>`).join('')}
      <p><a class="btn" href="#/anggaran">Lihat semua anggaran &rarr;</a></p>
    </div>
  </div>

  <div class="grid-2">
    <div class="card">
      <h2>Transaksi Terakhir</h2>
      <table class="table">
        <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
        <tbody>
        ${recent.map((t) => `
          <tr><td>${t.date.slice(8, 10)}/${t.date.slice(5, 7)}</td>
          <td>${escapeHtml(t.desc)}</td>
          <td><span class="dot" style="background:${categoryById(t.category).color}"></span>${categoryById(t.category).name}</td>
          <td class="num ${t.type === 'income' ? 'in' : 'out'}">${t.type === 'income' ? '+' : '&minus;'} ${fmtIDR(t.amount)}</td></tr>`).join('')}
        </tbody>
      </table>
      <p><a class="btn" href="#/transaksi">Semua transaksi &rarr;</a></p>
    </div>

    <div class="card">
      <h2>Tagihan &amp; Tujuan Menabung</h2>
      <h3 class="subhead">Tagihan yang belum dibayar</h3>
      ${upcoming.length ? `<ul class="bill-list">
        ${upcoming.map((b) => `<li><span>${escapeHtml(b.name)}</span><strong>${fmtIDR(b.amount)}</strong><span class="muted">jatuh tempo ${b.dueDay} ${monthShort(month)}</span></li>`).join('')}
      </ul>` : '<p class="muted">Semua tagihan bulan ini sudah lunas.</p>'}
      <p><a class="btn" href="#/tagihan">Kelola tagihan &rarr;</a></p>
      <h3 class="subhead">Tujuan menabung — ${fmtIDR(goals.saved)} dari ${fmtIDR(goals.target)}</h3>
      ${progressBar(goals.pct, 'good')}
      <p class="muted small">${Math.round(goals.pct)}% tercapai di semua tujuan. Tujuan terdekat: Dana Darurat ${Math.round((state.goals[0].saved / state.goals[0].target) * 100)}%.</p>
      <p><a class="btn" href="#/tujuan">Lihat tujuan menabung &rarr;</a></p>
    </div>
  </div>

  <div class="card">
    <h2>Catat Transaksi Cepat</h2>
    <p class="muted">Tambahkan pemasukan atau pengeluaran tanpa pindah halaman.</p>
    <form id="quick-add" class="form-inline">
      <input type="date" name="date" value="${month}-26" required>
      <input type="text" name="desc" placeholder="Keterangan, mis. Belanja sayur" required maxlength="80">
      <select name="category">${categoryOptions('belanja')}</select>
      <select name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select>
      <input type="number" name="amount" placeholder="Jumlah (Rp)" min="1000" required>
      <button class="btn primary" type="submit">Simpan</button>
    </form>
  </div>`;
}

// ---------------------------------------------------------------------------
// Transactions
// ---------------------------------------------------------------------------

export function renderTransactions(state, month, filters) {
  const all = transactionsInMonth(state, month);
  const q = (filters.q || '').toLowerCase();
  const list = all.filter((t) => {
    if (filters.category && t.category !== filters.category) return false;
    if (filters.type && t.type !== filters.type) return false;
    if (q && !t.desc.toLowerCase().includes(q) && !categoryById(t.category).name.toLowerCase().includes(q)) return false;
    return true;
  });
  const totals = list.reduce((acc, t) => {
    if (t.type === 'income') acc.income += t.amount;
    else acc.expense += t.amount;
    return acc;
  }, { income: 0, expense: 0 });

  return `
  <section class="page-head">
    <div>
      <h1>Transaksi</h1>
      <p class="lede">Semua pemasukan dan pengeluaran keluarga. Cari, saring, ubah, atau hapus — perubahan tersimpan otomatis di peramban ini.</p>
    </div>
    ${monthNav(month)}
  </section>

  <div class="stats">
    ${statCard('Pemasukan (terfilter)', fmtIDR(totals.income), list.filter((t) => t.type === 'income').length + ' transaksi')}
    ${statCard('Pengeluaran (terfilter)', fmtIDR(totals.expense), list.filter((t) => t.type === 'expense').length + ' transaksi')}
    ${statCard('Selisih', fmtIDR(totals.income - totals.expense), list.length + ' transaksi ditampilkan')}
  </div>

  <div class="card">
    <h2>Tambah Transaksi</h2>
    <form id="add-transaction" class="form-grid">
      <label>Tanggal<input type="date" name="date" value="${month}-26" required></label>
      <label>Keterangan<input type="text" name="desc" placeholder="Mis. Belanja sayur di pasar" required maxlength="80"></label>
      <label>Kategori<select name="category">${categoryOptions('belanja')}<option value="pendapatan">Pendapatan</option></select></label>
      <label>Jenis<select name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></label>
      <label>Jumlah (Rp)<input type="number" name="amount" placeholder="150000" min="1000" required></label>
      <button class="btn primary" type="submit">Tambah transaksi</button>
    </form>
    <p id="edit-note" class="muted small" hidden>Sedang mengedit satu transaksi — simpan untuk mengganti, atau <button class="linklike" data-action="cancel-edit" type="button">batalkan</button>.</p>
  </div>

  <div class="card">
    <h2>Daftar Transaksi — ${monthLabel(month)}</h2>
    <div class="filters">
      <input type="search" id="filter-q" placeholder="Cari keterangan atau kategori…" value="${escapeHtml(filters.q || '')}" aria-label="Cari transaksi">
      <select id="filter-category" aria-label="Saring kategori">
        <option value="">Semua kategori</option>
        <option value="pendapatan"${filters.category === 'pendapatan' ? ' selected' : ''}>Pendapatan</option>
        ${categoryOptions(filters.category)}
      </select>
      <select id="filter-type" aria-label="Saring jenis">
        <option value="">Pemasukan &amp; pengeluaran</option>
        <option value="income"${filters.type === 'income' ? ' selected' : ''}>Pemasukan saja</option>
        <option value="expense"${filters.type === 'expense' ? ' selected' : ''}>Pengeluaran saja</option>
      </select>
    </div>
    ${list.length ? `
    <table class="table">
      <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
      <tbody>
      ${list.map((t) => `
        <tr>
          <td>${t.date.slice(8, 10)}/${t.date.slice(5, 7)}/${t.date.slice(0, 4)}</td>
          <td>${escapeHtml(t.desc)}</td>
          <td><span class="dot" style="background:${categoryById(t.category).color}"></span>${categoryById(t.category).name}</td>
          <td class="num ${t.type === 'income' ? 'in' : 'out'}">${t.type === 'income' ? '+' : '&minus;'} ${fmtIDR(t.amount)}</td>
          <td class="row-actions">
            <button class="btn small" data-action="edit-transaction" data-id="${t.id}">Ubah</button>
            <button class="btn small danger" data-action="delete-transaction" data-id="${t.id}">Hapus</button>
          </td>
        </tr>`).join('')}
      </tbody>
    </table>` : `
    <p class="empty">Tidak ada transaksi yang cocok dengan saringan ini. <button class="linklike" data-action="clear-filters" type="button">Hapus saringan</button> atau tambah transaksi baru di atas.</p>`}
  </div>`;
}

// ---------------------------------------------------------------------------
// Budgets
// ---------------------------------------------------------------------------

export function renderBudgets(state, month) {
  const budgets = budgetStatus(state, month);
  const total = totalsForMonth(state, month);
  const totalLimit = totalBudget(state);
  const totalPct = totalLimit > 0 ? (total.expense / totalLimit) * 100 : 0;

  return `
  <section class="page-head">
    <div>
      <h1>Anggaran Bulanan</h1>
      <p class="lede">Batas belanja tiap kategori untuk ${monthLabel(month)}. Ubah angkanya kapan saja — bilah kemajuan langsung menyesuaikan dengan pengeluaran nyata.</p>
    </div>
    ${monthNav(month)}
  </section>

  <div class="card total-bar">
    <div><strong>Total pengeluaran ${fmtIDR(total.expense)}</strong><span class="muted"> dari anggaran ${fmtIDR(totalLimit)}</span></div>
    ${progressBar(totalPct, totalPct >= 100 ? 'over' : totalPct >= 85 ? 'warn' : 'good')}
    <div class="muted small">${totalPct.toFixed(0)}% anggaran terpakai &middot; sisa ${fmtIDR(Math.max(totalLimit - total.expense, 0))} &middot; pemasukan ${fmtIDR(total.income)}</div>
  </div>

  <div class="budget-grid">
    ${budgets.map((b) => `
    <div class="card budget-card${b.pct >= 100 ? ' over' : ''}">
      <div class="budget-card-head">
        <span class="dot big" style="background:${b.color}"></span>
        <h2>${b.name}</h2>
        <span class="pct ${b.pct >= 100 ? 'over' : b.pct >= 85 ? 'warn' : ''}">${Math.round(b.pct)}%</span>
      </div>
      ${progressBar(b.pct, b.pct >= 100 ? 'over' : b.pct >= 85 ? 'warn' : '')}
      <p class="budget-nums"><strong>${fmtIDR(b.spent)}</strong> dari ${fmtIDR(b.limit)}</p>
      <p class="muted small">${b.remaining >= 0 ? 'Sisa ' + fmtIDR(b.remaining) + ' untuk bulan ini' : 'Melebihi anggaran ' + fmtIDR(-b.remaining)}</p>
      <form class="budget-edit" data-category="${b.id}">
        <label>Ubah anggaran (Rp)<input type="number" name="limit" value="${b.limit}" min="0" required></label>
        <button class="btn small" type="submit">Simpan</button>
      </form>
    </div>`).join('')}
  </div>

  <div class="card">
    <h2>Tips mengatur anggaran</h2>
    <ul class="tips">
      <li><strong>50/30/20 sebagai patokan:</strong> sekitar 50% pemasukan untuk kebutuhan, 30% untuk keinginan, 20% untuk tabungan. Keluarga ini menabung ${total.income > 0 ? Math.round((total.balance / total.income) * 100) : 0}% dari pemasukan bulan ini.</li>
      <li><strong>Belanja Harian</strong> adalah pos terbesar (${fmtIDR(budgets.find((b) => b.id === 'belanja').spent)} bulan ini). Belanja mingguan sekali jalan biasanya lebih hemat daripada belanja harian sedikit-sedikit.</li>
      <li><strong>Tagihan &amp; Utilitas</strong> hampir tetap tiap bulan — sisihkan di awal bulan supaya tidak terpakai untuk yang lain.</li>
    </ul>
  </div>`;
}

// ---------------------------------------------------------------------------
// Bills
// ---------------------------------------------------------------------------

export function renderBills(state, month) {
  const summary = billsSummary(state);
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);

  return `
  <section class="page-head">
    <div>
      <h1>Tagihan Rutin</h1>
      <p class="lede">Tagihan yang datang tiap bulan — tandai lunas begitu dibayar, supaya tidak ada yang terlewat atau dibayar dua kali.</p>
    </div>
    ${monthNav(month)}
  </section>

  <div class="stats">
    ${statCard('Total tagihan', fmtIDR(summary.total), state.bills.length + ' tagihan rutin')}
    ${statCard('Sudah dibayar', fmtIDR(summary.paidTotal), summary.paidCount + ' dari ' + state.bills.length + ' tagihan', 'good')}
    ${statCard('Belum dibayar', fmtIDR(summary.unpaidTotal), summary.unpaidCount + ' tagihan menanti', summary.unpaidCount ? 'warn' : 'good')}
  </div>

  <div class="card">
    <h2>Daftar tagihan — ${monthLabel(month)}</h2>
    <ul class="bill-rows">
      ${sorted.map((b) => `
      <li class="${b.paid ? 'paid' : 'unpaid'}">
        <label class="bill-check">
          <input type="checkbox" data-action="toggle-bill" data-id="${b.id}"${b.paid ? ' checked' : ''}>
          <span class="bill-name">${escapeHtml(b.name)}</span>
        </label>
        <span class="muted small">${escapeHtml(b.note)}</span>
        <span class="bill-due">Jatuh tempo ${b.dueDay} ${monthShort(month)}</span>
        <strong>${fmtIDR(b.amount)}</strong>
        <span class="bill-state ${b.paid ? 'paid' : 'unpaid'}">${b.paid ? 'Lunas' : 'Belum dibayar'}</span>
        <button class="btn small danger" data-action="delete-bill" data-id="${b.id}">Hapus</button>
      </li>`).join('')}
    </ul>
  </div>

  <div class="card">
    <h2>Tambah Tagihan Baru</h2>
    <form id="add-bill" class="form-grid">
      <label>Nama tagihan<input type="text" name="name" placeholder="Mis. Iuran keamanan" required maxlength="60"></label>
      <label>Jumlah (Rp)<input type="number" name="amount" placeholder="100000" min="1000" required></label>
      <label>Tanggal jatuh tempo<input type="number" name="dueDay" min="1" max="31" value="1" required></label>
      <label>Catatan<input type="text" name="note" placeholder="Mis. Setiap tanggal 1" maxlength="60"></label>
      <button class="btn primary" type="submit">Tambah tagihan</button>
    </form>
  </div>`;
}

// ---------------------------------------------------------------------------
// Goals
// ---------------------------------------------------------------------------

export function renderGoals(state) {
  const summary = goalsSummary(state);
  const monthlySurplus = totalsForMonth(state, CURRENT_MONTH).balance;
  const monthsToFinish = monthlySurplus > 0
    ? Math.max(1, Math.ceil((summary.target - summary.saved) / monthlySurplus))
    : '—';

  return `
  <section class="page-head">
    <div>
      <h1>Tujuan Menabung</h1>
      <p class="lede">Setiap rupiah yang disisihkan punya tujuan. Tambah dana ke tujuan mana pun, atau buat tujuan baru untuk keluarga.</p>
    </div>
  </section>

  <div class="stats">
    ${statCard('Total terkumpul', fmtIDR(summary.saved), Math.round(summary.pct) + '% dari semua target', 'good')}
    ${statCard('Total target', fmtIDR(summary.target), state.goals.length + ' tujuan aktif')}
    ${statCard('Masih dibutuhkan', fmtIDR(summary.target - summary.saved), 'Dengan menabung ' + fmtIDR(monthlySurplus) + ' per bulan, tercapai dalam ' + monthsToFinish + ' bulan')}
  </div>

  <div class="goal-grid">
    ${state.goals.map((g) => {
      const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      return `
    <div class="card goal-card">
      <h2>${escapeHtml(g.name)}</h2>
      <p class="muted">${escapeHtml(g.note)}</p>
      ${progressBar(pct, 'good')}
      <p class="budget-nums"><strong>${fmtIDR(g.saved)}</strong> dari ${fmtIDR(g.target)}</p>
      <p class="muted small">${Math.round(pct)}% tercapai &middot; kurang ${fmtIDR(g.target - g.saved)}</p>
      <form class="goal-add" data-id="${g.id}">
        <label>Tambah dana (Rp)<input type="number" name="amount" placeholder="100000" min="1000" required></label>
        <button class="btn small primary" type="submit">Tambah</button>
      </form>
      <button class="btn small danger" data-action="delete-goal" data-id="${g.id}">Hapus tujuan</button>
    </div>`;
    }).join('')}
  </div>

  <div class="card">
    <h2>Buat Tujuan Baru</h2>
    <form id="add-goal" class="form-grid">
      <label>Nama tujuan<input type="text" name="name" placeholder="Mis. Beli sepeda anak" required maxlength="60"></label>
      <label>Target (Rp)<input type="number" name="target" placeholder="2000000" min="10000" required></label>
      <label>Sudah terkumpul (Rp)<input type="number" name="saved" placeholder="0" min="0" value="0"></label>
      <label>Catatan<input type="text" name="note" placeholder="Mis. Target akhir tahun" maxlength="60"></label>
      <button class="btn primary" type="submit">Buat tujuan</button>
    </form>
  </div>`;
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export function renderReports(state, month) {
  const totals = totalsForMonth(state, month);
  const byCat = spendingByCategory(state, month);
  const daily = dailySpending(state, month);
  // Six-month trend: the seeded history for earlier months, then this month's
  // real totals from the transactions (so edits move the chart too).
  const history = MONTHLY_HISTORY.filter((h) => h.month < month)
    .concat([{ month, income: totals.income, expense: totals.expense }])
    .slice(-6);
  const top = byCat[0];
  // Daily average counts only the days that have passed: the 26th for the
  // current month, the whole month for months already finished.
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const daysCounted = month === CURRENT_MONTH ? 26 : daysInMonth;
  const avgDaily = totals.expense / daysCounted;
  const prevEntry = history.length >= 2 ? history[history.length - 2] : null;
  const trend = prevEntry ? ((totals.expense - prevEntry.expense) / prevEntry.expense) * 100 : 0;

  const insights = [
    `<strong>Kategori terbesar:</strong> ${top ? top.name + ' (' + fmtIDR(top.spent) + ', ' + (totals.expense > 0 ? Math.round((top.spent / totals.expense) * 100) : 0) + '% dari pengeluaran)' : 'belum ada pengeluaran'}.`,
    `<strong>Rata-rata belanja harian:</strong> sekitar ${fmtIDR(avgDaily)} per hari selama ${daysCounted} hari di ${monthLabel(month)}.`,
    `<strong>Dibanding bulan lalu:</strong> pengeluaran ${trend >= 0 ? 'naik' : 'turun'} ${Math.abs(trend).toFixed(1)}% (${fmtIDR(prevEntry.expense)} menjadi ${fmtIDR(totals.expense)}).`,
    `<strong>Tingkat tabungan:</strong> ${totals.income > 0 ? Math.round(((totals.income - totals.expense) / totals.income) * 100) : 0}% dari pemasukan disisihkan bulan ini — di atas patokan 20%.`,
  ];

  return `
  <section class="page-head">
    <div>
      <h1>Laporan</h1>
      <p class="lede">Tren keuangan keluarga dari bulan ke bulan — mana yang naik, mana yang turun, dan apa yang bisa diperbaiki.</p>
    </div>
    ${monthNav(month)}
  </section>

  <div class="stats">
    ${statCard('Pemasukan', fmtIDR(totals.income), monthLabel(month) + ' · gaji + usaha sampingan')}
    ${statCard('Pengeluaran', fmtIDR(totals.expense), monthLabel(month) + ' · dari ' + transactionsInMonth(state, month).filter((t) => t.type === 'expense').length + ' transaksi')}
    ${statCard('Tingkat tabungan', (totals.income > 0 ? Math.round(((totals.income - totals.expense) / totals.income) * 100) : 0) + '%', 'Sisa ' + fmtIDR(totals.balance), 'good')}
  </div>

  <div class="grid-2">
    <div class="card">
      <h2>Pemasukan vs Pengeluaran — 6 Bulan Terakhir</h2>
      <p class="muted">Hijau pemasukan, merah pengeluaran (dalam jutaan rupiah).</p>
      <canvas id="chart-bars" height="240" aria-label="Diagram pemasukan dan pengeluaran enam bulan terakhir"></canvas>
      <p class="legend-inline"><span class="dot" style="background:#2e7d5b"></span> Pemasukan &nbsp; <span class="dot" style="background:#c94f6d"></span> Pengeluaran</p>
    </div>
    <div class="card">
      <h2>Pengeluaran Harian — ${monthLabel(month)}</h2>
      <p class="muted">Total belanja per hari (dalam ribuan rupiah).</p>
      <canvas id="chart-daily" height="240" aria-label="Diagram pengeluaran harian"></canvas>
    </div>
  </div>

  <div class="card">
    <h2>Pengeluaran per Kategori — ${monthLabel(month)}</h2>
    <canvas id="chart-categories" aria-label="Bilah pengeluaran per kategori"></canvas>
    <ul class="legend">
      ${byCat.map((c) => `<li><span class="dot" style="background:${c.color}"></span>${c.name}<strong>${fmtIDR(c.spent)}</strong><span class="muted">${totals.expense > 0 ? Math.round((c.spent / totals.expense) * 100) : 0}%</span></li>`).join('')}
    </ul>
  </div>

  <div class="card">
    <h2>Yang Bisa Dipetik Bulan Ini</h2>
    <ul class="tips">${insights.map((i) => `<li>${i}</li>`).join('')}</ul>
  </div>`;
}

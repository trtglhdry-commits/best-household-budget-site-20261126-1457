// charts.js — hand-drawn canvas charts, no library. Three chart types, each
// one function: a donut for spending by category, grouped bars for monthly
// income vs expense, and a line for daily spending through the month.

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

function niceMax(value) {
  if (value <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(value)));
  const n = value / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
}

// Donut chart: spending share per category. `items` is [{name, color, spent}].
export function drawDonut(canvas, items, opts = {}) {
  const height = opts.height || 220;
  const { ctx, width } = setupCanvas(canvas, height);
  const total = items.reduce((a, b) => a + b.spent, 0);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 14;
  const inner = radius * 0.62;

  if (total <= 0) {
    ctx.fillStyle = '#c8cdd4';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fill();
    drawDonutCenter(ctx, cx, cy, 'Belum ada', 'pengeluaran');
    return;
  }

  let angle = -Math.PI / 2;
  for (const item of items) {
    if (item.spent <= 0) continue;
    const sweep = (item.spent / total) * Math.PI * 2;
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fill();
    angle += sweep;
  }
  // Inner hole, with a thin ring so slices read as one donut.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e4dc';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.stroke();

  drawDonutCenter(ctx, cx, cy, opts.centerTop || 'Total', opts.centerBottom || '');
}

function drawDonutCenter(ctx, cx, cy, top, bottom) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(top, cx, cy - 16);
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(bottom, cx, cy + 6);
}

// Grouped bar chart: income (green) vs expense (red) per month.
// `rows` is [{label, income, expense}].
export function drawMonthBars(canvas, rows, opts = {}) {
  const height = opts.height || 240;
  const { ctx, width } = setupCanvas(canvas, height);
  const padL = 52;
  const padR = 10;
  const padT = 14;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = niceMax(Math.max(...rows.map((r) => Math.max(r.income, r.expense)), 1));

  // Gridlines + y labels (in jutaan rupiah).
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    const y = padT + plotH - (plotH * i) / 4;
    ctx.strokeStyle = i === 0 ? '#d5d0c8' : '#eceae4';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - padR, y);
    ctx.stroke();
    ctx.fillStyle = '#6b7280';
    ctx.fillText((v / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt', padL - 8, y);
  }

  const groupW = plotW / rows.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  rows.forEach((row, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const incomeH = (row.income / max) * plotH;
    const expenseH = (row.expense / max) * plotH;
    ctx.fillStyle = '#2e7d5b';
    ctx.beginPath();
    ctx.roundRect(gx - barW - 2, padT + plotH - incomeH, barW, incomeH, [3, 3, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#c94f6d';
    ctx.beginPath();
    ctx.roundRect(gx + 2, padT + plotH - expenseH, barW, expenseH, [3, 3, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#4b5563';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(row.label, gx, height - 20);
  });
}

// Line chart: daily spending across the month, with a running total line.
// `points` is [{label, amount}] sorted by day.
export function drawDailyLine(canvas, points, opts = {}) {
  const height = opts.height || 200;
  const { ctx, width } = setupCanvas(canvas, height);
  const padL = 52;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  if (points.length === 0) {
    ctx.fillStyle = '#6b7280';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada pengeluaran bulan ini', width / 2, height / 2);
    return;
  }

  const max = niceMax(Math.max(...points.map((p) => p.amount), 1));
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    const y = padT + plotH - (plotH * i) / 4;
    ctx.strokeStyle = i === 0 ? '#d5d0c8' : '#eceae4';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - padR, y);
    ctx.stroke();
    ctx.fillStyle = '#6b7280';
    ctx.fillText(Math.round(v / 1000) + ' rb', padL - 8, y);
  }

  const xAt = (i) => padL + (plotW * i) / Math.max(points.length - 1, 1);
  const yAt = (v) => padT + plotH - (v / max) * plotH;

  // Soft fill under the line.
  ctx.beginPath();
  ctx.moveTo(xAt(0), yAt(points[0].amount));
  points.forEach((p, i) => ctx.lineTo(xAt(i), yAt(p.amount)));
  ctx.lineTo(xAt(points.length - 1), padT + plotH);
  ctx.lineTo(xAt(0), padT + plotH);
  ctx.closePath();
  ctx.fillStyle = 'rgba(46, 125, 91, 0.10)';
  ctx.fill();

  // Line + dots.
  ctx.beginPath();
  points.forEach((p, i) => {
    if (i === 0) ctx.moveTo(xAt(i), yAt(p.amount));
    else ctx.lineTo(xAt(i), yAt(p.amount));
  });
  ctx.strokeStyle = '#2e7d5b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#2e7d5b';
  points.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(xAt(i), yAt(p.amount), 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Day labels: first, middle, last.
  ctx.fillStyle = '#4b5563';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const picks = [0, Math.floor(points.length / 2), points.length - 1];
  for (const i of new Set(picks)) {
    ctx.fillText(points[i].label, xAt(i), height - 20);
  }
}

// Horizontal category bars used on the Reports page (pure canvas, one row
// per category, sorted largest first).
export function drawCategoryBars(canvas, items, opts = {}) {
  const rowH = 34;
  const height = Math.max(60, items.length * rowH + 8);
  const { ctx, width } = setupCanvas(canvas, height);
  const max = Math.max(...items.map((c) => c.spent), 1);
  const labelW = 150;
  const valueW = 92;
  const barX = labelW;
  const barW = width - labelW - valueW - 8;

  ctx.font = '12px system-ui, sans-serif';
  items.forEach((item, i) => {
    const y = 8 + i * rowH;
    ctx.fillStyle = '#1f2937';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.name, 0, y + rowH / 2 - 4, labelW - 8);
    const w = Math.max(2, (item.spent / max) * barW);
    ctx.fillStyle = '#eceae4';
    ctx.beginPath();
    ctx.roundRect(barX, y + 6, barW, 14, 7);
    ctx.fill();
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.roundRect(barX, y + 6, w, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#4b5563';
    ctx.textAlign = 'right';
    ctx.fillText('Rp ' + (item.spent / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt', width, y + rowH / 2 - 4);
  });
}

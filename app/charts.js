// HearthBudget charts — plain canvas, no libraries, no network.
// Each function draws into a <canvas> and returns nothing; the HTML legend
// beside it is rendered by views.js from the same numbers.

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const height = heightCss;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

/** Grouped bars: income (green) vs expenses (red) for each month. */
export function drawCashflow(canvas, months) {
  // months: [{ label, income, expense }] oldest first
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const padL = 52, padR = 8, padT = 14, padB = 28;
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const n = months.length;
  const slot = plotW / n;
  const barW = Math.min(26, (slot - 18) / 2);

  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#6b756e';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    const y = padT + plotH - (plotH * i) / 4;
    ctx.fillText(`$${Math.round(v / 1000)}k`, padL - 8, y);
    ctx.strokeStyle = i === 0 ? '#cfc8b8' : '#efeadd';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - padR, y);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  months.forEach((m, i) => {
    const x0 = padL + slot * i + (slot - barW * 2 - 4) / 2;
    const hIn = (m.income / max) * plotH;
    const hEx = (m.expense / max) * plotH;
    ctx.fillStyle = '#166347';
    ctx.beginPath();
    ctx.roundRect(x0, padT + plotH - hIn, barW, hIn, [3, 3, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#b3372e';
    ctx.beginPath();
    ctx.roundRect(x0 + barW + 4, padT + plotH - hEx, barW, hEx, [3, 3, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#1e2622';
    ctx.fillText(m.label, padL + slot * i + slot / 2, height - 20);
  });
}

/** Donut: share of spending by category. */
export function drawDonut(canvas, slices) {
  // slices: [{ name, value, color }] — values > 0 only
  const { ctx, width, height } = setupCanvas(canvas, 230);
  const cx = width / 2;
  const cy = height / 2;
  const rOuter = Math.min(width, height) / 2 - 12;
  const rInner = rOuter * 0.62;
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) {
    ctx.fillStyle = '#6b756e';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rOuter, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  // Inner hole + centre label.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1e2622';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`$${Math.round(total).toLocaleString('en-US')}`, cx, cy - 9);
  ctx.fillStyle = '#6b756e';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent', cx, cy + 11);
}

/** Simple horizontal bars for the reports page: one row per month. */
export function drawTrend(canvas, months) {
  // months: [{ label, income, expense }] oldest first
  const { ctx, width, height } = setupCanvas(canvas, 46 * months.length + 10);
  const padL = 46, padR = 74, padT = 6;
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const rowH = 46;
  const barH = 13;
  ctx.font = '12px system-ui, sans-serif';
  months.forEach((m, i) => {
    const y = padT + rowH * i;
    ctx.fillStyle = '#1e2622';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.label, padL - 8, y + barH + 4);
    const w = width - padL - padR;
    ctx.fillStyle = '#dceadF';
    ctx.beginPath();
    ctx.roundRect(padL, y, w, barH, 4);
    ctx.fill();
    ctx.fillStyle = '#166347';
    ctx.beginPath();
    ctx.roundRect(padL, y, Math.max(2, (m.income / max) * w), barH, 4);
    ctx.fill();
    ctx.fillStyle = '#f3d9d6';
    ctx.beginPath();
    ctx.roundRect(padL, y + barH + 4, w, barH, 4);
    ctx.fill();
    ctx.fillStyle = '#b3372e';
    ctx.beginPath();
    ctx.roundRect(padL, y + barH + 4, Math.max(2, (m.expense / max) * w), barH, 4);
    ctx.fill();
    ctx.fillStyle = '#6b756e';
    ctx.textAlign = 'left';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`$${Math.round(m.income).toLocaleString('en-US')}`, padL + w + 6, y + barH / 2 + 1);
    ctx.fillText(`$${Math.round(m.expense).toLocaleString('en-US')}`, padL + w + 6, y + barH + 4 + barH / 2 + 1);
    ctx.font = '12px system-ui, sans-serif';
  });
}

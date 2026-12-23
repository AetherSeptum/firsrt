/* ============================================================
 * 云枢智学 · 交互原型 - 轻量 SVG 图表（无第三方依赖）
 * 配色使用经过校验的分类色板前两位：蓝 #257de0 / 橙 #f47230
 * ============================================================ */
(function () {
  const PALETTE = ['#257de0', '#f47230', '#00b894', '#f2a600', '#6a4ce2'];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function niceStep(raw) {
    if (raw <= 0) return 1;
    const exp = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / exp;
    const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    let nf = 10;
    for (const s of steps) { if (s >= f - 1e-9) { nf = s; break; } }
    return nf * exp;
  }

  /**
   * 折线图：带图例、末端直标、悬停十字准星 + 提示框、数据表视图
   * opts: { labels:[], series:[{name,data,color?}], unit, height }
   */
  function line(el, opts) {
    if (!el) return;
    const labels = opts.labels || [];
    const series = (opts.series || []).map((s, i) => Object.assign({ color: PALETTE[i % PALETTE.length] }, s));
    const unit = opts.unit || '';
    const W = 700, H = opts.height || 250;
    const padL = 46, padR = 54, padT = 22, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const rawMax = Math.max(1, ...series.flatMap((s) => s.data));
    const step = niceStep((rawMax * 1.1) / 4);
    const yMax = step * 4;
    const n = labels.length;
    const x = (i) => padL + (n <= 1 ? plotW / 2 : (i * plotW) / (n - 1));
    const y = (v) => padT + plotH * (1 - v / yMax);
    const ticks = 4;

    let grid = '';
    for (let t = 0; t <= ticks; t++) {
      const v = step * t;
      const yy = y(v);
      grid += `<line x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}" class="lc-grid"/>`;
      grid += `<text x="${padL - 10}" y="${yy + 4}" text-anchor="end" class="lc-tick">${Number.isInteger(v) ? v : v.toFixed(1)}</text>`;
    }
    let xl = '';
    labels.forEach((lb, i) => {
      xl += `<text x="${x(i)}" y="${H - 11}" text-anchor="middle" class="lc-tick">${esc(lb)}</text>`;
    });

    // 面积（仅第一条系列）
    const first = series[0];
    const firstPath = first.data.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ');
    const areaPath = firstPath + ` L${x(n - 1)} ${y(0)} L${x(0)} ${y(0)} Z`;

    let lines = `<path d="${areaPath}" fill="${first.color}" opacity="0.07"/>`;
    let dots = '';
    let endLabels = '';
    series.forEach((s, si) => {
      const d = s.data.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ');
      lines += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      s.data.forEach((v, i) => {
        dots += `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${s.color}" stroke="#fff" stroke-width="2"/>`;
      });
      const lastV = s.data[n - 1];
      const ly = y(lastV) + (si === 0 && series.length > 1 && Math.abs(y(series[1].data[n - 1]) - y(lastV)) < 14 ? -10 : 4);
      endLabels += `<circle cx="${x(n - 1) + 12}" cy="${ly - 4}" r="3.5" fill="${s.color}"/>` +
        `<text x="${x(n - 1) + 20}" y="${ly}" class="lc-endlabel">${esc(s.name)} ${lastV}${esc(unit)}</text>`;
    });

    const legend = series.map((s) => `<span class="legend-item"><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('');
    const tableRows = labels.map((lb, i) => `<tr><td>${esc(lb)}</td>${series.map((s) => `<td>${s.data[i]}${esc(unit)}</td>`).join('')}</tr>`).join('');

    el.innerHTML = `
      <div class="chart-legend">${legend}</div>
      <div class="lc-wrap">
        <svg class="line-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="趋势折线图">
          ${grid}${xl}
          <line class="lc-axis" x1="${padL}" y1="${y(0)}" x2="${W - padR}" y2="${y(0)}"/>
          ${lines}${dots}${endLabels}
          <line class="lc-cross" x1="0" y1="${padT}" x2="0" y2="${y(0)}" visibility="hidden"/>
          <g class="lc-hover-dots"></g>
          <rect class="lc-hit" x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="transparent"/>
        </svg>
        <div class="chart-tip" hidden></div>
      </div>
      <details class="chart-table"><summary>查看数据表</summary>
        <table><thead><tr><th>日期</th>${series.map((s) => `<th>${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${tableRows}</tbody></table>
      </details>`;

    const svg = el.querySelector('svg');
    const wrap = el.querySelector('.lc-wrap');
    const tip = el.querySelector('.chart-tip');
    const cross = el.querySelector('.lc-cross');
    const hDots = el.querySelector('.lc-hover-dots');
    const hit = el.querySelector('.lc-hit');

    function show(i) {
      const px = x(i);
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('visibility', 'visible');
      hDots.innerHTML = series.map((s) => `<circle cx="${px}" cy="${y(s.data[i])}" r="5" fill="${s.color}" stroke="#fff" stroke-width="2"/>`).join('');
      tip.hidden = false;
      tip.innerHTML = `<div class="tip-title">${esc(labels[i])}</div>` + series.map((s) =>
        `<div class="tip-row"><i style="background:${s.color}"></i><span>${esc(s.name)}</span><b>${s.data[i]}${esc(unit)}</b></div>`).join('');
      const rect = svg.getBoundingClientRect();
      const wrapRect = wrap.getBoundingClientRect();
      const sx = rect.left - wrapRect.left + (px / W) * rect.width;
      const tw = tip.offsetWidth || 140;
      let left = sx + 14;
      if (left + tw > wrapRect.width - 4) left = sx - tw - 14;
      tip.style.left = Math.max(4, left) + 'px';
      tip.style.top = '8px';
    }
    function hide() {
      cross.setAttribute('visibility', 'hidden');
      hDots.innerHTML = '';
      tip.hidden = true;
    }
    hit.addEventListener('pointermove', (e) => {
      const rect = svg.getBoundingClientRect();
      const vx = ((e.clientX - rect.left) / rect.width) * W;
      let idx = Math.round(((vx - padL) / plotW) * (n - 1));
      idx = Math.max(0, Math.min(n - 1, idx));
      show(idx);
    });
    hit.addEventListener('pointerleave', hide);
  }

  /** 环形得分图：返回 HTML 字符串 */
  function scoreRing(score, opts) {
    opts = opts || {};
    const size = opts.size || 132, stroke = opts.stroke || 11;
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, Number(score) || 0));
    const color = opts.color || '#257de0';
    return `<div class="score-ring" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#e9edf6" stroke-width="${stroke}"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
          stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"
          transform="rotate(-90 ${size / 2} ${size / 2})"/>
      </svg>
      <div class="score-ring-inner">
        <div class="score-ring-num">${esc(opts.main != null ? opts.main : Math.round(score))}${opts.main == null ? '<small>分</small>' : ''}</div>
        ${opts.label ? `<div class="score-ring-label">${esc(opts.label)}</div>` : ''}
      </div>
    </div>`;
  }

  YS.charts = { line, scoreRing, PALETTE };
})();

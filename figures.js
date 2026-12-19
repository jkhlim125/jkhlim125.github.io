// Interactive project figures. Each block runs only when its container is on the page.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const C = {ink: '#0c0d12', muted: '#666666', line: '#dddddd', grid: '#eeeeee', blue: '#2f3037', accent: '#09793d', canvas: '#f3f3f3', faint: '#8c8c8c'};
  if(document.body.classList.contains('systolic-story')) C.blue='#2b2c33';
  if(document.body.classList.contains('pipeline-project')) {C.blue='#2b2c33';C.accent='#0c0d12';}
  if(document.body.classList.contains('ic-project')) {C.blue='#09793d';C.accent='#0c0d12';}

  function el(tag, attrs = {}, parent) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) node.setAttribute(k, v);
    if (parent) parent.append(node);
    return node;
  }
  function text(parent, x, y, str, attrs = {}) {
    const {fill, ...rest} = attrs;
    const t = el('text', {x, y, ...rest}, parent);
    if (fill) t.style.fill = fill;
    t.textContent = str;
    return t;
  }
  function scale(d0, d1, r0, r1) {
    const f = (v) => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
    f.invert = (p) => d0 + (p - r0) / (r1 - r0) * (d1 - d0);
    return f;
  }
  function ticks(lo, hi, step) {
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(6));
    return out;
  }
  function axes(g, x, y, opts) {
    const {xTicks, yTicks, xLabel, yLabel, w, h, m, xFmt = (v) => v, yFmt = (v) => v} = opts;
    yTicks.forEach((v) => {
      el('line', {x1: m.l, x2: w - m.r, y1: y(v), y2: y(v), stroke: C.grid}, g);
      text(g, m.l - 8, y(v) + 4, yFmt(v), {'text-anchor': 'end', class: 'fig-tick'});
    });
    xTicks.forEach((v) => {
      el('line', {x1: x(v), x2: x(v), y1: h - m.b, y2: h - m.b + 5, stroke: C.faint}, g);
      text(g, x(v), h - m.b + 19, xFmt(v), {'text-anchor': 'middle', class: 'fig-tick'});
    });
    el('line', {x1: m.l, x2: w - m.r, y1: h - m.b, y2: h - m.b, stroke: C.faint}, g);
    if (xLabel) text(g, (m.l + w - m.r) / 2, h - 6, xLabel, {'text-anchor': 'middle', class: 'fig-axis'});
    if (yLabel) text(g, 14, m.t - 12, yLabel, {class: 'fig-axis'});
  }
  function makeSvg(host, h) {
    host.querySelector('svg')?.remove();
    const w = Math.max(320, Math.round(host.clientWidth));
    const svg = el('svg', {width: w, height: h, viewBox: `0 0 ${w} ${h}`, class: 'fig-svg'});
    host.append(svg);
    return {svg, w, h};
  }
  function onResize(host, draw) {
    let last = 0;
    new ResizeObserver(() => {
      const w = Math.round(host.clientWidth);
      if (Math.abs(w - last) > 4) { last = w; draw(); }
    }).observe(host);
  }
  function tooltip(host) {
    const tip = document.createElement('div');
    tip.className = 'fig-tip';
    tip.hidden = true;
    host.append(tip);
    return {
      show(html, px, py) {
        tip.innerHTML = html; tip.hidden = false;
        const hw = host.clientWidth, tw = tip.offsetWidth;
        tip.style.left = `${Math.min(Math.max(px - tw / 2, 0), hw - tw)}px`;
        tip.style.top = `${py - tip.offsetHeight - 12}px`;
      },
      hide() { tip.hidden = true; },
    };
  }
  const narrow = (w) => w < 560;
  window.FIG = {el, text, scale, makeSvg, onResize, tooltip, narrow, C};

  // ---------- LUT neural networks: CIFAR-10 sweep ----------
  (() => {
    const root = document.getElementById('cifarFig');
    const rows = window.CIFAR_SWEEP;
    if (!root || !rows) return;
    const plot = root.querySelector('.fig-plot');
    const slider = root.querySelector('#cifarTarget');
    const out = root.querySelector('#cifarTargetOut');
    const readout = root.querySelector('.fig-readout');
    const metricButtons = root.querySelectorAll('[data-metric]');
    const tip = tooltip(plot);
    let metric = 'pin';
    const ratios = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
    const shade = (pr) => ['#6c6d75', '#53545c', '#3c3d44', '#25252c', '#101117', '#0c0d12'][ratios.indexOf(pr)] || C.blue;
    const label = {pin: 'Estimated pin reduction (%)', slice: 'Estimated slice reduction (%)'};

    function bestAtLeast(set, target) {
      return set.filter((r) => r[metric] >= target).sort((a, b) => b.acc - a.acc)[0];
    }
    function frontier(set) {
      const sorted = [...set].sort((a, b) => b[metric] - a[metric]);
      const f = []; let best = -Infinity;
      sorted.forEach((r) => { if (r.acc > best) { f.push(r); best = r.acc; } });
      return f.sort((a, b) => a[metric] - b[metric]);
    }
    function describe(r) {
      const kind = r.base ? 'No packing (PR 0)' : `Pack ratio ${r.pr}`;
      return `<b>${kind}</b>, sparsity ${r.gs}<br>${r.acc.toFixed(2)}% max test accuracy<br>Pin −${r.pin.toFixed(1)}% · slice −${r.slice.toFixed(1)}%`;
    }

    function draw() {
      const H = narrow(plot.clientWidth) ? 330 : 400;
      const {svg, w, h} = makeSvg(plot, H);
      const m = {l: 46, r: 18, t: narrow(w) ? 54 : 30, b: 44};
      const x = scale(0, 100, m.l, w - m.r), y = scale(15, 62, h - m.b, m.t);
      const target = Number(slider.value);
      axes(svg, x, y, {xTicks: ticks(0, 100, 20), yTicks: ticks(20, 60, 10), xLabel: label[metric], yLabel: 'Max test accuracy (%)', w, h, m});
      el('rect', {x: m.l, y: m.t, width: Math.max(0, x(target) - m.l), height: h - m.b - m.t, fill: C.canvas, opacity: 0.75}, svg);
      el('line', {x1: x(target), x2: x(target), y1: m.t, y2: h - m.b, stroke: C.muted, 'stroke-dasharray': '3 4'}, svg);

      const packed = rows.filter((r) => !r.base), base = rows.filter((r) => r.base);
      const line = (set) => set.map((r, i) => `${i ? 'L' : 'M'}${x(r[metric]).toFixed(1)},${y(r.acc).toFixed(1)}`).join('');
      el('path', {d: line([...base].sort((a, b) => a[metric] - b[metric])), fill: 'none', stroke: C.faint, 'stroke-width': 2}, svg);
      el('path', {d: line(frontier(packed)), fill: 'none', stroke: C.blue, 'stroke-width': 2, opacity: 0.55}, svg);

      const bp = bestAtLeast(packed, target), bb = bestAtLeast(base, target);
      const points = [...base, ...packed];
      points.forEach((r) => {
        const cx = x(r[metric]), cy = y(r.acc), dim = r[metric] < target;
        const g = el('g', {class: 'fig-point', tabindex: 0, role: 'img', 'aria-label': describe(r).replace(/<[^>]+>/g, ' ')}, svg);
        if (r.base) {
          el('path', {d: `M${cx - 4},${cy - 4}L${cx + 4},${cy + 4}M${cx - 4},${cy + 4}L${cx + 4},${cy - 4}`, stroke: dim ? C.faint : C.muted, 'stroke-width': 2}, g);
        } else {
          el('circle', {cx, cy, r: 3 + r.gs * 3, fill: shade(r.pr), opacity: dim ? 0.28 : 0.9, stroke: '#ffffff', 'stroke-width': 1}, g);
        }
        if (r === bp || r === bb) el('circle', {cx, cy, r: 11, fill: 'none', stroke: r.base ? C.muted : C.blue, 'stroke-width': 2}, g);
        el('circle', {cx, cy, r: 12, fill: 'transparent'}, g);
        const show = () => tip.show(describe(r), cx, cy);
        g.addEventListener('pointerenter', show); g.addEventListener('focus', show);
        g.addEventListener('pointerleave', tip.hide); g.addEventListener('blur', tip.hide);
      });

      const legendY = narrow(w) ? m.t - 36 : m.t - 14;
      const lx = w - m.r - (narrow(w) ? 210 : 260);
      el('circle', {cx: lx, cy: legendY - 4, r: 4.5, fill: C.blue}, svg);
      text(svg, lx + 9, legendY, 'With packing', {class: 'fig-legend'});
      el('path', {d: `M${lx + 100},${legendY - 8}L${lx + 108},${legendY}M${lx + 100},${legendY}L${lx + 108},${legendY - 8}`, stroke: C.muted, 'stroke-width': 2}, svg);
      text(svg, lx + 114, legendY, 'No packing', {class: 'fig-legend'});

      out.textContent = `${target}%`;
      const fmt = (r) => r ? `<strong>${r.acc.toFixed(1)}%</strong> (${r.base ? 'sparsity' : `PR ${r.pr}, sparsity`} ${r.gs})` : '<strong>none reach it</strong>';
      readout.innerHTML = `At ≥ ${target}% ${metric} reduction, best with packing: ${fmt(bp)}. Without packing: ${fmt(bb)}.`;
    }
    slider.addEventListener('input', draw);
    metricButtons.forEach((b) => b.addEventListener('click', () => {
      metric = b.dataset.metric;
      metricButtons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      draw();
    }));
    onResize(plot, draw);
  })();

  // ---------- LUT neural networks: RadioML training runs ----------
  (() => {
    const root = document.getElementById('radioFig');
    const runs = window.RADIOML_RUNS;
    if (!root || !runs) return;
    const plot = root.querySelector('.fig-plot');
    const readout = root.querySelector('.fig-readout');
    const buttons = root.querySelectorAll('[data-series]');
    let series = 'acc';
    const colors = [C.blue, C.accent];
    const p = runs[0].phases;
    const hc = runs[0].hard, maxHard = Math.max(...hc);
    const hardFrom = hc.findIndex((v) => v > 0) + 1, hardTo = hc.indexOf(maxHard) + 1;
    const marks = [
      {from: p.pruning_epoch_actual, to: p.recovery_end_epoch_actual, label: 'Prune + recover', note: 'pruning-first run only'},
      {from: hardFrom, to: hardTo, label: 'Layers harden', note: `one layer at a time, epochs ${hardFrom}–${hardTo}, both runs`},
      {from: p.activation_hard_start_epoch_actual, to: 200, label: 'Activations harden', note: 'both runs'},
    ];
    let hover = null;

    function draw() {
      const H = narrow(plot.clientWidth) ? 324 : 360;
      const {svg, w, h} = makeSvg(plot, H);
      const m = {l: 46, r: 18, t: narrow(w) ? 70 : 46, b: 44};
      const x = scale(1, 200, m.l, w - m.r);
      const y = series === 'acc' ? scale(20, 65, h - m.b, m.t) : scale(1.0, 2.5, h - m.b, m.t);
      marks.forEach((k, i) => {
        el('rect', {x: x(k.from), y: m.t, width: x(k.to) - x(k.from), height: h - m.b - m.t, fill: C.canvas}, svg);
        if (!narrow(w) || i !== 1) {
          const t = text(svg, x(k.from) + 4, narrow(w) && i === 0 ? m.t - 26 : m.t - 8, k.label, {class: 'fig-legend fig-muted'});
          if (x(k.from) + 4 + t.getComputedTextLength() > w - m.r) { t.setAttribute('x', w - m.r); t.setAttribute('text-anchor', 'end'); }
        }
      });
      axes(svg, x, y, {xTicks: [1, 50, 100, 150, 200], yTicks: series === 'acc' ? ticks(20, 60, 10) : ticks(1, 2.5, 0.5), xLabel: 'Epoch', yLabel: series === 'acc' ? 'Evaluation accuracy (%)' : 'Evaluation loss', w, h, m, yFmt: (v) => series === 'acc' ? v : v.toFixed(1)});
      runs.forEach((r, i) => {
        const vals = r[series];
        const d = vals.map((v, j) => `${j ? 'L' : 'M'}${x(j + 1).toFixed(1)},${y(Math.max(Math.min(v, series === 'acc' ? 65 : 2.5), series === 'acc' ? 20 : 1)).toFixed(1)}`).join('');
        el('path', {d, fill: 'none', stroke: colors[i], 'stroke-width': 2, opacity: 0.9}, svg);
      });
      const lx = w - m.r - 290;
      runs.forEach((r, i) => {
        const ox = lx + i * 140;
        el('line', {x1: ox, x2: ox + 16, y1: 14, y2: 14, stroke: colors[i], 'stroke-width': 2}, svg);
        text(svg, ox + 22, 18, r.label, {class: 'fig-legend'});
      });
      if (hover) {
        el('line', {x1: x(hover), x2: x(hover), y1: m.t, y2: h - m.b, stroke: C.ink, 'stroke-width': 1}, svg);
        runs.forEach((r, i) => el('circle', {cx: x(hover), cy: y(Math.max(Math.min(r[series][hover - 1], series === 'acc' ? 65 : 2.5), series === 'acc' ? 20 : 1)), r: 4, fill: colors[i]}, svg));
      }
      const overlay = el('rect', {x: m.l, y: m.t, width: w - m.l - m.r, height: h - m.t - m.b, fill: 'transparent', class: 'fig-scrub', tabindex: 0, role: 'slider', 'aria-label': 'Epoch', 'aria-valuemin': 1, 'aria-valuemax': 200, 'aria-valuenow': hover || 1}, svg);
      overlay.addEventListener('keydown', (e) => {
        const d = {ArrowRight: 1, ArrowLeft: -1, PageUp: 10, PageDown: -10}[e.key];
        if (!d) return; e.preventDefault();
        hover = Math.min(200, Math.max(1, (hover || 1) + d)); draw(); plot.querySelector('.fig-scrub')?.focus();
      });
      overlay.addEventListener('pointermove', (e) => {
        const rect = svg.getBoundingClientRect();
        hover = Math.round(Math.min(200, Math.max(1, x.invert(e.clientX - rect.left))));
        draw();
      });
      overlay.addEventListener('pointerleave', () => { hover = null; draw(); });
      const e = hover || null;
      if (e) {
        const phase = marks.filter((k) => e >= k.from && e <= k.to).map((k) => `${k.label.toLowerCase()} (${k.note})`).join('; ');
        const unit = series === 'acc' ? '%' : '';
        readout.innerHTML = `Epoch ${e}: ${runs.map((r, i) => `<span style="color:${colors[i]}">${r.label}</span> ${r[series][e - 1]}${unit}`).join(' · ')}${phase ? `. Phase: ${phase}.` : '.'}`;
      } else {
        readout.innerHTML = `Final test accuracy: <span style="color:${colors[0]}">${runs[0].label}</span> <strong>${runs[0].final}%</strong> · <span style="color:${colors[1]}">${runs[1].label}</span> <strong>${runs[1].final}%</strong>. Move across the chart to read each epoch.`;
      }
    }
    buttons.forEach((b) => b.addEventListener('click', () => {
      series = b.dataset.series;
      buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      draw();
    }));
    onResize(plot, draw);
  })();

  // ---------- Systolic array: activity map linked to the cycle slider ----------
  (() => {
    const root = document.getElementById('waveFig');
    const frames = window.RECORDED_TRACE;
    const slider = document.getElementById('traceCycle');
    if (!root || !frames || !slider) return;
    const plot = root.querySelector('.fig-plot');
    const states = ['Idle', 'Load', 'Stream', 'Drain', 'Collect', 'Done'];
    function draw() {
      const n = frames.length, H = 16 * 17 + 70;
      const {svg, w, h} = makeSvg(plot, H);
      const m = {l: 58, r: 10, t: 36, b: 34};
      const cw = (w - m.l - m.r) / n, ch = 17;
      const sel = Number(slider.value);
      let labelEnd = -Infinity;
      for (let pe = 0; pe < 16; pe++) {
        text(svg, m.l - 8, m.t + pe * ch + 12, `PE ${Math.floor(pe / 4)},${pe % 4}`, {'text-anchor': 'end', class: 'fig-tick'});
      }
      frames.forEach((f, i) => {
        const g = el('g', {class: 'fig-col'}, svg);
        for (let pe = 0; pe < 16; pe++) {
          const on = Boolean(f.mask & (1 << pe));
          el('rect', {x: m.l + i * cw + 1, y: m.t + pe * ch + 1, width: cw - 2, height: ch - 2, fill: on ? (i === sel ? '#007439' : '#3f8a5f') : C.canvas}, g);
        }
        text(g, m.l + i * cw + cw / 2, h - m.b + 16, String(f.cycle), {'text-anchor': 'middle', class: 'fig-tick'});
        const lx0 = m.l + i * cw + 2;
        if ((i === 0 || frames[i - 1].state !== f.state) && lx0 > labelEnd) {
          const t = text(g, lx0, m.t - 10, states[f.state], {class: 'fig-legend fig-muted'});
          labelEnd = lx0 + t.getComputedTextLength() + 6;
        }
        const hit = el('rect', {x: m.l + i * cw, y: m.t - 24, width: cw, height: 16 * ch + 48, fill: 'transparent', class: 'fig-scrub'}, g);
        hit.addEventListener('click', () => { slider.value = i; slider.dispatchEvent(new Event('input')); });
      });
      el('rect', {x: m.l + sel * cw, y: m.t - 2, width: cw, height: 16 * ch + 4, fill: 'none', stroke: C.ink, 'stroke-width': 2}, svg);
      text(svg, (m.l + w - m.r) / 2, h - 2, 'Recorded cycle', {'text-anchor': 'middle', class: 'fig-axis'});
    }
    slider.addEventListener('input', draw);
    onResize(plot, draw);
  })();

  // ---------- LUT vs MAC: timing diagram from the re-run testbench ----------
  (() => {
    const root = document.getElementById('lutmacFig');
    const S = window.LUTMAC_CYCLES;
    if (!root || !S) return;
    const plot = root.querySelector('.fig-plot');
    const readout = root.querySelector('.fig-readout');
    const stepOut = root.querySelector('#lutmacStepOut');
    const runOut = root.querySelector('#lutmacRunOut');
    const starts = S.in_valid.map((v, i) => v === 1 ? i : -1).filter((i) => i >= 0);
    let run = 0, step = 4;
    const rowsDef = [
      {key: 'in_valid', name: 'in_valid', group: 'Input'},
      {key: 'stg1_valid_lut', name: 'stg1_valid', group: 'LUT'},
      {key: 'stg2_valid_lut', name: 'stg2_valid', group: 'LUT'},
      {key: 'stg3_valid_lut', name: 'stg3_valid', group: 'LUT'},
      {key: 'out_valid_lut', name: 'out_valid', group: 'LUT'},
      {key: 'stg1_valid_mac', name: 'stg1_valid', group: 'MAC'},
      {key: 'stg2_valid_mac', name: 'stg2_valid', group: 'MAC'},
      {key: 'stg3_valid_mac', name: 'stg3_valid', group: 'MAC'},
      {key: 'out_valid_mac', name: 'out_valid', group: 'MAC'},
    ];
    const SPAN = 8, PRE = 1;
    function latency(key, s0) {
      for (let i = s0 + 1; i < S[key].length; i++) if (S[key][i] === 1) return i - s0;
      return null;
    }
    function draw() {
      const s0 = starts[run];
      const rowH = 30, H = rowsDef.length * rowH + 92;
      const {svg, w, h} = makeSvg(plot, H);
      const m = {l: narrow(plot.clientWidth) ? 92 : 118, r: 14, t: 40, b: 40};
      const cw = (w - m.l - m.r) / (SPAN + PRE + 1);
      const cx = (k) => m.l + (k + PRE) * cw;
      for (let k = -PRE; k <= SPAN; k++) {
        el('line', {x1: cx(k), x2: cx(k), y1: m.t - 6, y2: h - m.b, stroke: C.grid}, svg);
        text(svg, cx(k) + cw / 2, m.t - 14, k === 0 ? '0' : (k > 0 ? `+${k}` : `${k}`), {'text-anchor': 'middle', class: 'fig-tick'});
      }
      el('rect', {x: cx(step), y: m.t - 6, width: cw, height: h - m.b - m.t + 6, fill: C.canvas}, svg);
      const lutL = latency('out_valid_lut', s0), macL = latency('out_valid_mac', s0);
      rowsDef.forEach((r, j) => {
        const y0 = m.t + j * rowH, hi = y0 + 6, lo = y0 + rowH - 8;
        const color = C.muted;
        if (j === 0 || rowsDef[j - 1].group !== r.group) {
          if (j) el('line', {x1: 0, x2: w - m.r, y1: y0 - 2, y2: y0 - 2, stroke: C.line}, svg);
          text(svg, 0, y0 + 16, r.group, {class: 'fig-legend', fill: color, 'font-weight': 600});
        }
        text(svg, m.l - 8, y0 + 16, r.name, {'text-anchor': 'end', class: 'fig-tick'});
        let d = '';
        for (let k = -PRE; k <= SPAN; k++) {
          if (S[r.key][s0 + k] === undefined) break;
          const v = S[r.key][s0 + k] === 1;
          const yy = v ? hi : lo;
          d += `${k === -PRE ? 'M' : 'L'}${cx(k).toFixed(1)},${yy}L${(cx(k) + cw).toFixed(1)},${yy}`;
          if (v) el('rect', {x: cx(k), y: hi, width: cw, height: lo - hi, fill: k === step ? C.blue : C.faint, opacity: k === step ? 0.75 : 0.35}, svg);
        }
        el('path', {d, fill: 'none', stroke: color, 'stroke-width': 2}, svg);
        if (r.key === 'out_valid_lut' || r.key === 'out_valid_mac') {
          const L = r.key === 'out_valid_lut' ? lutL : macL;
          if (L !== null && L <= SPAN) text(svg, cx(L) + cw + 6, y0 + 16, `${L} cycles`, {class: 'fig-legend', fill: color, 'font-weight': 600});
        }
      });
      for (let k = -PRE; k <= SPAN; k++) {
        const hit = el('rect', {x: cx(k), y: m.t - 24, width: cw, height: h - m.t - m.b + 24, fill: 'transparent', class: 'fig-scrub'}, svg);
        hit.addEventListener('click', () => { step = k; draw(); });
      }
      text(svg, (m.l + w - m.r) / 2, h - 10, 'Clock cycles after in_valid (sampled at each rising edge)', {'text-anchor': 'middle', class: 'fig-axis'});

      const bits = S.in_bits[s0];
      runOut.textContent = `Run ${run + 1} of ${starts.length} · input 0x${(bits >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
      stepOut.textContent = step === 0 ? '0' : (step > 0 ? `+${step}` : `${step}`);
      root.querySelector('#lutmacStep').value = step; root.querySelector('#lutmacRunSel').value = run + 1;
      const at = (key) => S[key][s0 + step] === 1;
      const where = (g) => {
        const hits = rowsDef.filter((r) => r.group === g && at(r.key)).map((r) => r.name);
        return hits.length ? hits.join(' and ') : null;
      };
      let lutTxt = where('LUT'), macTxt = where('MAC');
      const none = (L) => L !== null && step > L ? 'output already valid' : 'no stage flag high';
      if (!lutTxt) lutTxt = none(lutL);
      const seen = (key) => { for (let i = s0; i <= s0 + step; i++) if (S[key][i] === 1) return true; return false; };
      const gap = !macTxt && seen('stg2_valid_mac') && !seen('stg3_valid_mac');
      if (!macTxt) macTxt = gap ? 'no stage flag high: this is the extra cycle from the multiply-then-accumulate register in MAC scoring' : none(macL);
      readout.innerHTML = `Cycle ${stepOut.textContent}: <span style="color:${C.blue}">LUT</span> ${lutTxt}; <span style="color:${C.accent}">MAC</span> ${macTxt}.`;
    }
    const stepSl = root.querySelector('#lutmacStep'), runSl = root.querySelector('#lutmacRunSel');
    runSl.max = starts.length;
    stepSl.addEventListener('input', () => { step = Number(stepSl.value); draw(); });
    runSl.addEventListener('input', () => { run = Number(runSl.value) - 1; draw(); });
    root.querySelector('#lutmacPrev').addEventListener('click', () => { step = Math.max(-PRE, step - 1); draw(); });
    root.querySelector('#lutmacNext').addEventListener('click', () => { step = Math.min(SPAN, step + 1); draw(); });
    onResize(plot, draw);
  })();

  // ---------- Design-space tool: constraints and recommendation ----------
  (() => {
    const root = document.getElementById('toolFig');
    const cands = window.TOOL_CANDIDATES;
    if (!root || !cands) return;
    const plot = root.querySelector('.fig-plot');
    const readout = root.querySelector('.fig-readout');
    const minAcc = root.querySelector('#toolMinAcc'), maxLat = root.querySelector('#toolMaxLat');
    const minOut = root.querySelector('#toolMinAccOut'), latOut = root.querySelector('#toolMaxLatOut');
    const modeButtons = root.querySelectorAll('[data-mode]');
    const tip = tooltip(plot);
    let mode = 'accuracy';
    const eff = (c) => c.pin_reduction + c.slice_reduction;
    const rules = {
      accuracy: {pick: (a, b) => b.accuracy - a.accuracy, name: 'highest feasible accuracy'},
      latency: {pick: (a, b) => a.latency_cycles - b.latency_cycles, name: 'lowest feasible latency'},
      efficiency: {pick: (a, b) => eff(b) - eff(a), name: 'largest pin + slice reduction'},
    };
    function draw() {
      const H = narrow(plot.clientWidth) ? 320 : 380;
      const {svg, w, h} = makeSvg(plot, H);
      const m = {l: 48, r: 22, t: 28, b: 44};
      const x = scale(1150, 1650, m.l, w - m.r), y = scale(89, 92.6, h - m.b, m.t);
      const A = Number(minAcc.value), L = Number(maxLat.value);
      minOut.textContent = `${A.toFixed(1)}%`; latOut.textContent = `${L.toLocaleString('en-US')} cycles`;
      axes(svg, x, y, {xTicks: ticks(1200, 1600, 100), yTicks: ticks(89, 92.5, 0.5), xLabel: 'Latency (cycles, lower is better)', yLabel: 'Accuracy (%)', w, h, m, xFmt: (v) => v.toLocaleString('en-US'), yFmt: (v) => v.toFixed(1)});
      const shadeA = Math.min(Math.max(y(A), m.t), h - m.b), shadeL = Math.min(Math.max(x(L), m.l), w - m.r);
      el('rect', {x: m.l, y: shadeA, width: w - m.r - m.l, height: h - m.b - shadeA, fill: C.canvas, opacity: 0.9}, svg);
      el('rect', {x: shadeL, y: m.t, width: w - m.r - shadeL, height: shadeA - m.t, fill: C.canvas, opacity: 0.9}, svg);
      el('line', {x1: m.l, x2: w - m.r, y1: shadeA, y2: shadeA, stroke: C.muted, 'stroke-dasharray': '3 4'}, svg);
      el('line', {x1: shadeL, x2: shadeL, y1: m.t, y2: h - m.b, stroke: C.muted, 'stroke-dasharray': '3 4'}, svg);
      const feasible = cands.filter((c) => c.accuracy >= A && c.latency_cycles <= L);
      const pick = [...feasible].sort(rules[mode].pick)[0];
      cands.forEach((c) => {
        const ok = feasible.includes(c);
        const cx = x(c.latency_cycles), cy = y(c.accuracy);
        const g = el('g', {class: 'fig-point', tabindex: 0, role: 'img', 'aria-label': `${c.config_id}: ${c.accuracy}% accuracy, ${c.latency_cycles} cycles, ${ok ? 'feasible' : 'fails a constraint'}${c === pick ? ', recommended' : ''}`}, svg);
        if (c === pick) el('circle', {cx, cy, r: 12, fill: 'none', stroke: C.blue, 'stroke-width': 2}, g);
        el('circle', {cx, cy, r: 6, fill: ok ? C.blue : '#ffffff', stroke: ok ? C.blue : C.faint, 'stroke-width': 2}, g);
        const right = cx > w - m.r - 90;
        text(g, right ? cx - 10 : cx + 10, cy - 8, c.config_id, {class: 'fig-legend', fill: ok ? C.ink : C.muted, 'text-anchor': right ? 'end' : 'start'});
        el('circle', {cx, cy, r: 14, fill: 'transparent'}, g);
        const html = `<b>${c.config_id}</b> (${c.design_type})<br>${c.accuracy}% · ${c.latency_cycles.toLocaleString('en-US')} cycles<br>Pin −${c.pin_reduction}% · slice −${c.slice_reduction}%<br>${ok ? 'Feasible' : 'Fails a constraint'}`;
        const show = () => tip.show(html, cx, cy);
        g.addEventListener('pointerenter', show); g.addEventListener('focus', show);
        g.addEventListener('pointerleave', tip.hide); g.addEventListener('blur', tip.hide);
      });
      if (!pick) { readout.innerHTML = 'No candidate meets both constraints. Relax one of them.'; return; }
      const others = feasible.filter((c) => c !== pick).sort(rules[mode].pick);
      const lines = [`<strong>${pick.config_id}</strong>: ${rules[mode].name} among ${feasible.length} of ${cands.length} candidates.`];
      if (mode === 'accuracy' && others[0]) lines.push(`Beats ${others[0].config_id} by ${(pick.accuracy - others[0].accuracy).toFixed(2)} points.`);
      if (mode === 'latency' && others[0]) lines.push(`Beats ${others[0].config_id} by ${others[0].latency_cycles - pick.latency_cycles} cycles.`);
      if (mode === 'efficiency' && others[0]) lines.push(`Beats ${others[0].config_id} by ${(eff(pick) - eff(others[0])).toFixed(1)} points of combined reduction.`);
      const fastest = [...feasible].sort(rules.latency.pick)[0], best = [...feasible].sort(rules.accuracy.pick)[0];
      if (mode !== 'latency' && fastest !== pick) lines.push(`Costs ${pick.latency_cycles - fastest.latency_cycles} cycles against ${fastest.config_id}.`);
      if (mode !== 'accuracy' && best !== pick) lines.push(`Gives up ${(best.accuracy - pick.accuracy).toFixed(2)} accuracy points against ${best.config_id}.`);
      readout.innerHTML = lines.join(' ');
    }
    [minAcc, maxLat].forEach((s) => s.addEventListener('input', draw));
    modeButtons.forEach((b) => b.addEventListener('click', () => {
      mode = b.dataset.mode;
      modeButtons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      draw();
    }));
    onResize(plot, draw);
  })();

  // ---------- Digital IC: clocked adder illustration ----------
  (() => {
    const root = document.getElementById('adderFig');
    if (!root) return;
    const a = root.querySelector('#adderA'), b = root.querySelector('#adderB');
    const plot = root.querySelector('.fig-plot');
    const readout = root.querySelector('.fig-readout');
    const hist = [];
    let creg = 0;
    function record(edge) {
      if (edge) creg = Number(a.value) + Number(b.value);
      hist.push({a: Number(a.value), b: Number(b.value), c: creg, edge});
      if (hist.length > 10) hist.shift();
    }
    function draw() {
      const {svg, w, h} = makeSvg(plot, 190);
      const m = {l: 34, r: 10, t: 14};
      const n = 10, cw = (w - m.l - m.r) / n;
      const rows = [['clk'], ['a', 'a'], ['b', 'b'], ['c', 'c']];
      rows.forEach(([name], j) => text(svg, 0, m.t + 18 + j * 42, name, {class: 'fig-tick', 'font-weight': 600}));
      let d = '';
      hist.forEach((s, i) => {
        const x0 = m.l + i * cw;
        const yy = m.t + 4;
        d += s.edge ? `M${x0},${yy + 20}L${x0},${yy}L${x0 + cw / 2},${yy}L${x0 + cw / 2},${yy + 20}L${x0 + cw},${yy + 20}` : `M${x0},${yy + 20}L${x0 + cw},${yy + 20}`;
        if (s.edge) el('path', {d: `M${x0 - 4},${yy + 12}L${x0},${yy + 6}L${x0 + 4},${yy + 12}`, fill: 'none', stroke: C.blue, 'stroke-width': 2}, svg);
        ['a', 'b', 'c'].forEach((k, j) => {
          const y0 = m.t + 42 * (j + 1);
          const changed = i > 0 && hist[i - 1][k] !== s[k];
          el('rect', {x: x0 + 1, y: y0, width: cw - 2, height: 24, fill: k === 'c' ? (changed ? C.blue : '#f0f0f0') : C.canvas, rx: 2}, svg);
          text(svg, x0 + cw / 2, y0 + 16, String(s[k]), {'text-anchor': 'middle', class: 'fig-tick', fill: k === 'c' && changed ? '#ffffff' : C.ink});
        });
      });
      el('path', {d, fill: 'none', stroke: C.ink, 'stroke-width': 2}, svg);
      const last = hist[hist.length - 1];
      readout.innerHTML = last.edge
        ? `Rising edge: c_reg takes a + b = <strong>${last.c}</strong>.`
        : `Inputs changed. c still shows <strong>${last.c}</strong> until the next rising edge.`;
    }
    root.querySelector('#adderEdge').addEventListener('click', () => { record(true); draw(); });
    const outs = [root.querySelector('#adderAOut'), root.querySelector('#adderBOut')];
    [a, b].forEach((inp, i) => {
      inp.addEventListener('input', () => { outs[i].textContent = inp.value; });
      inp.addEventListener('change', () => { outs[i].textContent = inp.value; record(false); draw(); });
    });
    const seed = [[0, 0, true], [3, 5, false], [3, 5, true], [3, 5, true]];
    const [a0, b0] = [a.value, b.value];
    seed.forEach(([x, y, e]) => { a.value = x; b.value = y; record(e); });
    a.value = a0; b.value = b0;
    onResize(plot, draw);
  })();

  // ---------- Digital IC: lock state diagram ----------
  (() => {
    const root = document.getElementById('lockFig');
    if (!root) return;
    const plot = root.querySelector('.fig-plot');
    const readout = root.querySelector('.fig-readout');
    const states = {
      LOCKED: {x: 0, y: 0.18, note: 'Waits for a non-zero keypad value.'},
      CHECK_PASSCODE: {x: 1, y: 0.18, note: 'Compares the keypad value with the stored passcode.'},
      RELEASED: {x: 1, y: 0.78, note: 'release_lock is high; a timer counts to 5.'},
      SET_PASSCODE: {x: 0, y: 0.78, note: 'Latches the keypad value as new_passcode while it is non-zero. The stored passcode changes later, from RELEASED when set_passcode is high.'},
    };
    const edges = [
      ['LOCKED', 'CHECK_PASSCODE', 'keypad ≠ 0'],
      ['CHECK_PASSCODE', 'RELEASED', 'keypad = passcode'],
      ['CHECK_PASSCODE', 'LOCKED', 'mismatch'],
      ['RELEASED', 'LOCKED', 'timer = 5'],
      ['RELEASED', 'SET_PASSCODE', 'set_passcode'],
      ['SET_PASSCODE', 'LOCKED', 'keypad = 0'],
      ['SET_PASSCODE', 'SET_PASSCODE', 'keypad ≠ 0'],
    ];
    let active = 'LOCKED';
    function draw() {
      const H = narrow(plot.clientWidth) ? 300 : 320;
      const {svg, w, h} = makeSvg(plot, H);
      const defs = el('defs', {}, svg);
      ['n', 'a'].forEach((k) => {
        const mk = el('marker', {id: `arrow-${k}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse'}, defs);
        el('path', {d: 'M0,0L10,5L0,10z', fill: k === 'a' ? C.blue : C.faint}, mk);
      });
      const rx = narrow(w) ? 46 : 78, ry = 24;
      const P = (s) => ({x: rx + 24 + states[s].x * (w - 2 * rx - 48), y: 30 + states[s].y * (h - 60)});
      edges.forEach(([f, t, cond]) => {
        const a = P(f), b = P(t), on = f === active;
        if (f === t) {
          const lx = a.x + rx * 0.5, ly = a.y + ry * 0.8;
          el('path', {d: `M${lx - 14},${ly}C${lx - 22},${ly + 34} ${lx + 34},${ly + 34} ${lx + 18},${ly - 4}`, fill: 'none', stroke: on ? C.blue : C.faint, 'stroke-width': 2, 'marker-end': `url(#arrow-${on ? 'a' : 'n'})`}, svg);
          const t2 = text(svg, lx + 34, ly + 26, cond, {class: 'fig-legend', fill: on ? C.blue : C.muted});
          t2.setAttribute('paint-order', 'stroke'); t2.style.stroke = '#ffffff'; t2.style.strokeWidth = '4px';
          return;
        }
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
        const bend = {CHECK_PASSCODE_LOCKED: 44}[`${f}_${t}`] || 0;
        const ux = dx / len, uy = dy / len;
        let sx = a.x + ux * rx * 0.95, sy = a.y + uy * ry * 1.3, ex = b.x - ux * rx * 0.95, ey = b.y - uy * ry * 1.3;
        if (bend) { sx = a.x + ux * rx * 0.4; sy = a.y - ry; ex = b.x - ux * rx * 0.4; ey = b.y - ry - 2; }
        const mx = (sx + ex) / 2 - uy * bend, my = (sy + ey) / 2 + ux * bend;
        el('path', {d: `M${sx},${sy}Q${mx},${my} ${ex},${ey}`, fill: 'none', stroke: on ? C.blue : C.faint, 'stroke-width': 2, 'marker-end': `url(#arrow-${on ? 'a' : 'n'})`}, svg);
        const vertical = Math.abs(dx) < 1, horizontal = Math.abs(dy) < 1;
        let lx = mx, ly = my + (bend ? 12 : -8), anchor = 'middle';
        if (vertical) { const leftOf = states[f].x === 1 && !narrow(w); lx = mx + (leftOf ? -8 : 8); ly = my + 4; anchor = leftOf ? 'end' : 'start'; }
        else if (!horizontal && !bend) { lx = sx + (ex - sx) * 0.3 - 10; ly = sy + (ey - sy) * 0.3 + 14; anchor = 'end'; }
        const lines = vertical && narrow(w) && cond.includes(' = ') && states[f].x === 1 ? [cond.split(' = ')[0] + ' =', cond.split(' = ')[1]] : [cond];
        const lbl = text(svg, lx, ly - (lines.length - 1) * 7, lines[0], {'text-anchor': anchor, class: 'fig-legend', fill: on ? C.blue : C.muted});
        if (lines.length > 1) { lbl.textContent = ''; lines.forEach((t, i) => { const ts = el('tspan', {x: lx, dy: i ? 14 : 0}, lbl); ts.textContent = t; }); }
        lbl.setAttribute('paint-order', 'stroke'); lbl.style.stroke = '#ffffff'; lbl.style.strokeWidth = '4px';
      });
      Object.keys(states).forEach((s) => {
        const p = P(s), on = s === active;
        const g = el('g', {class: 'fig-point', tabindex: 0, role: 'button', 'aria-pressed': String(on), 'aria-label': `${s}: ${states[s].note}`}, svg);
        el('ellipse', {cx: p.x, cy: p.y, rx, ry, fill: on ? C.blue : '#ffffff', stroke: on ? C.blue : C.faint, 'stroke-width': 2}, g);
        text(g, p.x, p.y + 5, narrow(w) ? s.replace('_PASSCODE', '') : s, {'text-anchor': 'middle', class: 'fig-tick', fill: on ? '#ffffff' : C.ink, 'font-weight': 600});
        const pick = () => { active = s; draw(); plot.querySelector('[aria-pressed="true"]')?.focus(); };
        g.addEventListener('click', pick);
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      });
      readout.innerHTML = `<strong>${active}</strong>. ${states[active].note} Outgoing transitions are highlighted.`;
    }
    onResize(plot, draw);
  })();
})();

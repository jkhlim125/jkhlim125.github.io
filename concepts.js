// Concept diagrams for the "at a glance" block on each project page.
(() => {
  const F = window.FIG;
  if (!F) return;
  const {el, text, C} = F;

  function setup(id, W, H) {
    const root = document.getElementById(id);
    if (!root) return null;
    const host = root.querySelector('.fig-plot');
    const note = root.querySelector('.concept-note');
    const svg = el('svg', {viewBox: `0 0 ${W} ${H}`, class: 'fig-svg concept-svg', role: 'group'});
    host.append(svg);
    const base = note.textContent;
    let pinned = null;
    // Each part: hover or focus shows its note; leaving restores the default.
    function part(g, msg) {
      g.setAttribute('tabindex', '0');
      g.classList.add('concept-part');
      g.setAttribute('aria-label', msg);
      const on = () => { svg.querySelectorAll('.concept-part').forEach((p) => p.classList.toggle('is-dim', p !== g)); note.textContent = msg; };
      const off = () => { svg.querySelectorAll('.concept-part').forEach((p) => p.classList.remove('is-dim')); note.textContent = base; };
      g.addEventListener('pointerenter', on); g.addEventListener('focus', on);
      g.addEventListener('pointerleave', off); g.addEventListener('blur', off);
      return g;
    }
    return {svg, part};
  }
  const box = (g, x, y, w, h, attrs = {}) => el('rect', {x, y, width: w, height: h, rx: 3, fill: '#fff', stroke: C.ink, 'stroke-width': 1.2, ...attrs}, g);
  const line = (g, x1, y1, x2, y2, attrs = {}) => el('line', {x1, y1, x2, y2, stroke: C.ink, 'stroke-width': 1.2, ...attrs}, g);
  const arrowDefs = (svg) => {
    const defs = el('defs', {}, svg);
    const mk = el('marker', {id: `ah-${svg.closest('[id]').id}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto'}, defs);
    el('path', {d: 'M0,0L10,5L0,10z', fill: C.muted}, mk);
    return `url(#ah-${svg.closest('[id]').id})`;
  };

  // ---------- LUT neural networks ----------
  (() => {
    const d = setup('conceptLut', 600, 250);
    if (!d) return;
    const {svg, part} = d;
    const table = (g, x, y, size, dimCols = 0) => {
      box(g, x, y, size, size, {fill: '#fff'});
      const n = 8, c = size / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const on = ((i * 7 + j * 3) % 5) < 2;
        el('rect', {x: x + j * c + 1, y: y + i * c + 1, width: c - 2, height: c - 2, fill: on ? C.blue : C.canvas, opacity: i < n - dimCols * 2 ? 1 : 0.25}, g);
      }
    };
    const inputs = (g, x, y, h, n, dead = []) => {
      for (let i = 0; i < n; i++) {
        const yy = y + (i + 0.5) * h / n, isDead = dead.includes(i);
        line(g, x - 34, yy, x, yy, {stroke: isDead ? C.faint : C.ink, 'stroke-dasharray': isDead ? '3 3' : null});
        if (isDead) text(g, x - 22, yy + 4, '×', {'text-anchor': 'middle', class: 'fig-legend', fill: C.accent});
      }
    };
    // Panel 1
    let g = part(el('g', {}, svg), 'A k-input lookup table stores 2^k entries and can compute any Boolean function of its inputs. The framework trains each table as one neuron: six input bits in, one bit out, no multipliers.');
    text(g, 10, 22, '1  A LUT is a neuron', {class: 'fig-legend', 'font-weight': 600});
    inputs(g, 60, 60, 120, 6);
    table(g, 60, 60, 120);
    line(g, 180, 120, 205, 120); el('circle', {cx: 208, cy: 120, r: 3, fill: C.ink}, g);
    text(g, 120, 205, '6 inputs → 64 entries', {'text-anchor': 'middle', class: 'fig-tick'});
    // Panel 2
    g = part(el('g', {}, svg), 'Sensitivity pruning removes the least important inputs. Each pruned input is one fewer pin wired into the table: this is the pin reduction on the chart below.');
    text(g, 232, 22, '2  Pruning removes inputs', {class: 'fig-legend', 'font-weight': 600});
    inputs(g, 290, 60, 120, 6, [1, 4]);
    table(g, 290, 60, 120);
    text(g, 350, 205, '6 → 4 pins', {'text-anchor': 'middle', class: 'fig-tick'});
    // Panel 3
    g = part(el('g', {}, svg), 'Paired tables whose remaining inputs number five or fewer in union are counted as sharing one slice; otherwise they take two. This analytical count gives the slice reduction. It is not an FPGA synthesis result.');
    text(g, 452, 22, '3  Packing shares a slice', {class: 'fig-legend', 'font-weight': 600});
    el('rect', {x: 470, y: 50, width: 120, height: 150, rx: 8, fill: 'none', stroke: C.blue, 'stroke-dasharray': '5 4', 'stroke-width': 1.4}, g);
    table(g, 520, 62, 56); table(g, 520, 132, 56);
    for (let i = 0; i < 5; i++) line(g, 446, 84 + i * 22, 492, 84 + i * 22);
    el('rect', {x: 492, y: 72, width: 6, height: 112, fill: C.muted, rx: 2}, g);
    [0, 1, 2].forEach((k) => { line(g, 498, 70 + k * 18, 520, 70 + k * 18, {stroke: C.muted}); line(g, 498, 140 + k * 18, 520, 140 + k * 18, {stroke: C.muted}); });
    text(g, 526, 220, 'union ≤ 5 inputs', {'text-anchor': 'middle', class: 'fig-tick'});
    text(g, 526, 236, '→ 1 slice, else 2', {'text-anchor': 'middle', class: 'fig-tick'});
  })();

  // ---------- Systolic array ----------
  (() => {
    const d = setup('conceptSystolic', 560, 380);
    if (!d) return;
    const {svg, part} = d;
    const ah = arrowDefs(svg);
    const x0 = 250, y0 = 150, s = 44, gap = 8;
    // A streams (left), skewed by one slot per row
    const ga = part(el('g', {}, svg), 'Rows of A enter from the left, each row one cycle behind the row above. The loader adds this skew so matching operands meet in the right cell.');
    text(ga, 0, y0 + 4 * (s + gap) + 2, 'A enters from the left', {class: 'fig-legend', 'font-weight': 600});
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 2; k++) {
        const x = x0 - 50 - (k + i) * 30, y = y0 + i * (s + gap) + s / 2;
        el('rect', {x, y: y - 11, width: 24, height: 22, rx: 3, fill: '#e3e9f7', stroke: C.blue}, ga);
        text(ga, x + 12, y + 4, `a${i}${k}`, {'text-anchor': 'middle', class: 'fig-tick', fill: C.ink});
      }
      line(ga, x0 - 18, y0 + i * (s + gap) + s / 2, x0 - 4, y0 + i * (s + gap) + s / 2, {stroke: C.muted, 'marker-end': ah});
    }
    // B streams (top)
    const gb = part(el('g', {}, svg), 'Columns of B enter from the top with the same one-cycle skew per column.');
    text(gb, x0 - 14, 24, 'B enters from the top', {'text-anchor': 'end', class: 'fig-legend', 'font-weight': 600});
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 2; k++) {
        const x = x0 + j * (s + gap) + s / 2, y = y0 - 38 - (k + j) * 24;
        el('rect', {x: x - 13, y, width: 26, height: 20, rx: 3, fill: '#f6eadf', stroke: C.accent}, gb);
        text(gb, x, y + 14, `b${k}${j}`, {'text-anchor': 'middle', class: 'fig-tick', fill: C.ink});
      }
      line(gb, x0 + j * (s + gap) + s / 2, y0 - 12, x0 + j * (s + gap) + s / 2, y0 - 2, {stroke: C.muted, 'marker-end': ah});
    }
    // PE grid
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = x0 + j * (s + gap), y = y0 + i * (s + gap);
      const g = part(el('g', {}, svg), `PE (${i},${j}) multiplies the A value from its left by the B value from above, adds the product to its partial sum c${i}${j}, then passes A right and B down. After the drain, it holds one entry of the product matrix.`);
      box(g, x, y, s, s, {fill: C.canvas, stroke: C.faint});
      text(g, x + s / 2, y + 19, '×+', {'text-anchor': 'middle', class: 'fig-legend', 'font-weight': 600});
      text(g, x + s / 2, y + 35, `c${i}${j}`, {'text-anchor': 'middle', class: 'fig-tick'});
    }
    text(svg, x0 + 2 * (s + gap) - gap / 2, y0 + 4 * (s + gap) + 14, '4 × 4 processing elements', {'text-anchor': 'middle', class: 'fig-tick'});
  })();

  // ---------- LUT vs MAC ----------
  (() => {
    const d = setup('conceptLutmac', 620, 210);
    if (!d) return;
    const {svg, part} = d;
    const reg = (g, x, y, label, accent) => {
      el('rect', {x, y, width: 12, height: 44, fill: accent ? C.accent : C.ink, rx: 1}, g);
      if (label) text(g, x + 6, y + 60, label, {'text-anchor': 'middle', class: 'fig-tick'});
    };
    const comb = (g, x, y, w, label, color) => {
      el('rect', {x, y, width: w, height: 44, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.4}, g);
      text(g, x + w / 2, y + 27, label, {'text-anchor': 'middle', class: 'fig-legend'});
    };
    const rows = [{name: 'LUT', y: 34, color: C.blue}, {name: 'MAC', y: 130, color: C.accent}];
    rows.forEach((r) => {
      text(svg, 0, r.y + 27, r.name, {class: 'fig-legend', 'font-weight': 600, fill: r.color});
      line(svg, 44, r.y + 22, 600, r.y + 22, {stroke: C.line});
      let g = part(el('g', {}, svg), 'Shared: the input register and the LUT feature layer are identical in both designs and receive the same input under the same control.');
      reg(g, 50, r.y); comb(g, 70, r.y, 92, 'features', C.ink); reg(g, 170, r.y);
      if (r.name === 'LUT') {
        g = part(el('g', {}, svg), 'LUT scoring: class scores come from table lookups, combinationally, between the feature register and the score register.');
        comb(g, 190, r.y, 150, 'LUT scoring', r.color);
      } else {
        g = part(el('g', {}, svg), 'MAC scoring: the neuron registers its products first, then accumulates them. That product register is the one extra pipeline stage; the valid flag is delayed to match.');
        comb(g, 190, r.y, 64, 'multiply', r.color); reg(g, 259, r.y, '', true); comb(g, 276, r.y, 64, 'add', r.color);
        text(g, 265, r.y - 8, 'extra register', {'text-anchor': 'middle', class: 'fig-legend', fill: C.accent, 'font-weight': 600});
      }
      g = part(el('g', {}, svg), 'Shared: the score register, aggregation with argmax, and the output register are identical in both designs.');
      reg(g, 348, r.y); comb(g, 368, r.y, 120, 'aggregate · argmax', C.ink); reg(g, 496, r.y);
      text(svg, 520, r.y + 27, r.name === 'LUT' ? '4 cycles' : '5 cycles', {class: 'fig-legend', 'font-weight': 600, fill: r.color});
    });
    text(svg, 50, 202, 'Dark bars are registers. Latency is measured from in_valid to out_valid.', {class: 'fig-tick'});
  })();

  // ---------- Design-space tool ----------
  (() => {
    const d = setup('conceptTool', 600, 220);
    const data = window.HWNAS_CIFAR10;
    const core = window.DASH_CORE;
    if (!d || !data || !core) return;
    const {svg, part} = d;
    const ah = arrowDefs(svg);
    const c = data.cols;
    const L = 3, A = 90;
    const cells = [];
    for (let i = 0; i < data.arch.length; i++) if (data.connected[i]) cells.push(i);
    const ok = cells.filter((i) => c.fpga_latency[i] <= L && c.acc[i] >= A);
    const front = Array.from(core.pareto(ok, c, 'fpga_latency', 'min', 'acc', 'max')).map(Number);
    const fmt = (n) => n.toLocaleString('en-US');
    const col = (x, title, msg, body) => {
      const g = part(el('g', {}, svg), msg);
      text(g, x + 70, 20, title, {'text-anchor': 'middle', class: 'fig-legend', 'font-weight': 600});
      el('rect', {x, y: 32, width: 140, height: 170, rx: 6, fill: C.canvas}, g);
      body(g, x);
    };
    const dots = (g, x, n, filled) => {
      for (let k = 0; k < n; k++) {
        const cx = x + 16 + (k % 9) * 13.5, cy = 50 + Math.floor(k / 9) * 13.5;
        el('circle', {cx, cy, r: 4, fill: filled(k) ? C.blue : '#fff', stroke: C.blue, 'stroke-width': 1.1}, g);
      }
    };
    col(10, `${fmt(cells.length)} cells`, `NAS-Bench-201 cells with a working output, each with CIFAR-10 accuracy and latency or energy on six devices (HW-NAS-Bench).`, (g, x) => dots(g, x, 99, () => true));
    line(svg, 158, 117, 222, 117, {stroke: C.muted, 'marker-end': ah});
    text(svg, 190, 104, 'budget', {'text-anchor': 'middle', class: 'fig-tick'});
    const share = Math.round(99 * ok.length / cells.length);
    col(230, `${fmt(ok.length)} meet it`, `Hard constraints exclude cells: FPGA latency at most ${L} ms (an estimate) and accuracy at least ${A}% leave ${fmt(ok.length)} cells, about ${Math.round(100 * ok.length / cells.length)}%.`, (g, x) => dots(g, x, 99, (k) => k < share));
    line(svg, 378, 117, 442, 117, {stroke: C.muted, 'marker-end': ah});
    text(svg, 410, 104, 'Pareto', {'text-anchor': 'middle', class: 'fig-tick'});
    col(450, `${front.length} on the front`, `Among those, ${front.length} cells are not beaten on both latency and accuracy by any other. The dashboard below lets you change every budget and device.`, (g, x) => {
      front.forEach((i, k) => {
        const y = 56 + k * 25;
        el('circle', {cx: x + 18, cy: y, r: 6, fill: C.blue}, g);
        text(g, x + 32, y + 4, `#${i}  ${c.fpga_latency[i].toFixed(2)} ms · ${c.acc[i].toFixed(1)}%`, {class: 'fig-tick', fill: C.ink});
      });
    });
  })();

  // ---------- Digital IC flow ----------
  (() => {
    const d = setup('conceptIc', 620, 190);
    if (!d) return;
    const {svg, part} = d;
    const ah = arrowDefs(svg);
    const stages = [
      {name: 'RTL', done: true, msg: 'RTL: registers and logic are described in Verilog and checked with a testbench and waveforms. This stage was carried out in UROP1000.'},
      {name: 'Synthesis', msg: 'Synthesis maps the RTL to standard-cell gates. Studied through the Tiny Tapeout flow; not carried out in this project.'},
      {name: 'Place and route', msg: 'Place and route positions the gates and routes the wires between them. Studied; not carried out.'},
      {name: 'GDS', msg: 'GDS is the final layout file sent for fabrication. Studied; not carried out, and no chip was fabricated.'},
    ];
    const w = 120, gap = 46;
    stages.forEach((st, i) => {
      const x = 8 + i * (w + gap), y = 20;
      const g = part(el('g', {}, svg), st.msg);
      el('rect', {x, y, width: w, height: 104, rx: 6, fill: st.done ? '#fff' : C.canvas, stroke: st.done ? C.blue : C.line, 'stroke-width': 1.4}, g);
      const cx = x + w / 2, cy = y + 50;
      if (i === 0) {
        [0, 1, 2, 3, 4].forEach((k) => line(g, x + 18 + (k % 2) * 10, y + 22 + k * 13, x + 18 + (k % 2) * 10 + [70, 50, 64, 40, 58][k], y + 22 + k * 13, {stroke: k % 2 ? C.blue : C.ink, 'stroke-width': 3, 'stroke-linecap': 'round'}));
      } else if (i === 1) {
        const gate = (gx, gy) => el('path', {d: `M${gx},${gy - 10}h10a10,10 0 0 1 0,20h-10z`, fill: '#fff', stroke: C.ink, 'stroke-width': 1.3}, g);
        const ax = cx - 34, bx = cx + 6;
        gate(ax, cy - 18); gate(ax, cy + 18); gate(bx, cy);
        el('path', {d: `M${ax + 20},${cy - 18}h6v12h${bx - ax - 26}M${ax + 20},${cy + 18}h6v-12h${bx - ax - 26}`, fill: 'none', stroke: C.blue, 'stroke-width': 1.3}, g);
        [cy - 23, cy - 13, cy + 13, cy + 23].forEach((yy) => line(g, ax - 10, yy, ax, yy));
        line(g, bx + 20, cy, bx + 30, cy);
      } else if (i === 2) {
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) el('rect', {x: x + 18 + c * 22, y: y + 22 + r * 22, width: 16, height: 14, fill: '#fff', stroke: C.faint}, g);
        el('path', {d: `M${x + 26},${y + 36}v8h44v22h22`, fill: 'none', stroke: C.blue, 'stroke-width': 2}, g);
        el('path', {d: `M${x + 48},${y + 58}v-14h22`, fill: 'none', stroke: C.accent, 'stroke-width': 2}, g);
      } else {
        [[0, '#c9d6f2'], [8, '#e9d3bf'], [16, '#d5dae1']].forEach(([o, f]) => el('rect', {x: x + 24 + o, y: y + 24 + o, width: 56, height: 44, fill: f, stroke: C.muted, opacity: 0.9}, g));
      }
      el('circle', {cx: x + 16, cy: y + 124 + 22, r: 6, fill: st.done ? C.blue : '#fff', stroke: C.blue, 'stroke-width': 2}, g);
      text(g, x + 28, y + 124 + 26, st.name, {class: 'fig-legend', 'font-weight': st.done ? 600 : 400});
      if (i < stages.length - 1) line(svg, x + w + 6, y + 52, x + w + gap - 6, y + 52, {stroke: C.muted, 'marker-end': ah});
    });
  })();
})();

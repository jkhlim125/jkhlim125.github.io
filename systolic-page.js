/* Systolic array to MNIST SoC: three figures and a drawing demo.
   Numbers come from data/systolic-data.js, exported from the project repository
   (scripts/export_site_data.py). The demo runs the same integer model as the SoC
   firmware, in JavaScript; it does not simulate the SoC. */
(function () {
  const D = window.SYSTOLIC_DATA;

  /* ---------- Integer model (bit-exact with ref/mlp.py int_forward) ---------- */
  function decode(b64) {
    const s = atob(b64), a = new Int8Array(s.length);
    for (let i = 0; i < s.length; i++) a[i] = (s.charCodeAt(i) << 24) >> 24;
    return a;
  }
  let M = null;
  function model() {
    if (M) return M;
    const m = D.model;
    M = { w1: decode(m.w1), w2: decode(m.w2), b1: m.b1, b2: m.b2, mult: m.mult, half: 2 ** (m.shift - 1),
      div: 2 ** m.shift, inShift: m.inShift, actMax: m.actMax };
    return M;
  }
  // px: 784 values 0..255. Returns logits (10), hidden (64) and the class.
  function forward(px) {
    const q = model(), H = 64, C = 10, h = new Array(H), logits = new Array(C);
    const x = new Int32Array(784);
    for (let i = 0; i < 784; i++) x[i] = px[i] >> q.inShift;
    for (let j = 0; j < H; j++) {
      let z = q.b1[j];
      for (let i = 0; i < 784; i++) if (x[i]) z += x[i] * q.w1[i * H + j];
      z = Math.max(z, 0);
      // values stay below 2^53, so this division is exact integer arithmetic
      h[j] = Math.min(Math.floor((z * q.mult + q.half) / q.div), q.actMax);
    }
    for (let c = 0; c < C; c++) {
      let z = q.b2[c];
      for (let j = 0; j < H; j++) z += h[j] * q.w2[j * C + c];
      logits[c] = z;
    }
    let best = 0;
    for (let c = 1; c < C; c++) if (logits[c] > logits[best]) best = c;   // ties go to the lowest index
    return { logits, hidden: h, cls: best };
  }
  if (typeof window !== "undefined") window.SystolicModel = { forward, decode };
  if (typeof document === "undefined" || !D) return;

  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const txt = (parent, x, y, s, cls, anchor) => {
    const t = el("text", { x, y, class: cls || "", "text-anchor": anchor || "start" }, parent);
    t.textContent = s;
    return t;
  };
  const fmt = v => v.toLocaleString("en-US");
  function toggle(root, items, onPick) {
    items.forEach((it, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = it.label; b.setAttribute("aria-pressed", i === 0);
      b.addEventListener("click", () => {
        root.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
        onPick(it);
      });
      root.appendChild(b);
    });
  }

  /* ---------- 1. Cost of the array on three FPGAs ---------- */
  const DEVICES = [
    { id: "ecp5-85f", label: "ECP5-85F", cells: 83640, dsps: 156 },
    { id: "ecp5-25f", label: "ECP5-25F", cells: 24288, dsps: 28 },
    { id: "up5k", label: "iCE40 UP5K", cells: 5280, dsps: 8 }
  ];
  const BITS = { 8: { color: "#2b519c", name: "8-bit" }, 4: { color: "#a83825", name: "4-bit" } };
  function costFigure() {
    const root = document.getElementById("costFig");
    if (!root) return;
    const plot = root.querySelector(".fig-plot"), readout = root.querySelector(".fig-readout");
    const state = { dev: DEVICES[0], dsp: 0 };
    function draw() {
      plot.innerHTML = "";
      const W = Math.max(300, Math.min(900, plot.clientWidth || 860)), narrow = W < 560;
      const H = narrow ? 300 : 340, L = 62, R = narrow ? 16 : 120, T = 36, B = 42;
      const Ns = [2, 4, 8, 16];
      const X = n => L + (W - L - R) * Ns.indexOf(n) / 3;
      const lo = 2, hi = 5.2;                                          // 100 .. 160k cells, log scale
      const Y = v => T + (H - T - B) * (hi - Math.log10(v)) / (hi - lo);
      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fig-svg", role: "img",
        "aria-label": `Placed logic cells against array size on ${state.dev.label}, DSP ${state.dsp ? "on" : "off"}` }, plot);
      [100, 1000, 10000, 100000].forEach(v => {
        el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: "#eeeeee" }, svg);
        txt(svg, L - 8, Y(v) + 4, v >= 1000 ? (v / 1000) + "k" : String(v), "fig-tick", "end");
      });
      Ns.forEach(n => txt(svg, X(n), H - B + 20, `N=${n}`, "fig-tick", "middle"));
      txt(svg, X(16) - 0, H - 6, "array size (N × N PEs)", "fig-tick", "end");
      txt(svg, L, 14, "placed logic cells (log)", "fig-tick");
      txt(svg, W - R, T - 8, "does not fit", "fig-tick", "end");
      el("line", { x1: L, x2: W - R, y1: T - 4, y2: T - 4, stroke: "#dddddd", "stroke-dasharray": "3 3" }, svg);
      const cap = state.dev.cells;
      el("line", { x1: L, x2: W - R, y1: Y(cap), y2: Y(cap), stroke: "#0c0d12", "stroke-width": 1.2, "stroke-dasharray": "6 4" }, svg);
      txt(svg, narrow ? W - R : W - R + 6, Y(cap) + (narrow ? -6 : 4), `${state.dev.label}: ${fmt(cap)}`, "fig-tick", narrow ? "end" : "start");
      const notes = [];
      [8, 4].forEach((dw, k) => {
        const rows = Ns.map(n => D.s1.find(r => r.dev === state.dev.id && r.n === n && r.dw === dw && r.dsp === state.dsp));
        const pts = rows.filter(r => r && r.fits).map(r => [X(r.n), Y(r.cells)]);
        if (pts.length > 1) el("polyline", { points: pts.map(p => p.join(",")).join(" "), fill: "none", stroke: BITS[dw].color, "stroke-width": 2 }, svg);
        rows.forEach(r => {
          if (!r) return;
          if (r.fits) {
            const c = el("circle", { cx: X(r.n), cy: Y(r.cells), r: 5, fill: BITS[dw].color, tabindex: 0 }, svg);
            const say = () => { readout.textContent = `N=${r.n}, ${BITS[dw].name}, DSP ${state.dsp ? "on" : "off"} on ${state.dev.label}: ${fmt(r.cells)} placed logic cells, ${r.dspUsed} DSP, Fmax ${r.fmax} MHz` + (r.seedsDone < r.seeds ? ` (only ${r.seedsDone} of ${r.seeds} placement seeds finished within 60 minutes).` : ` (median of ${r.seedsDone} placement seeds).`); };
            c.addEventListener("mouseenter", say); c.addEventListener("focus", say); c.addEventListener("click", say);
            if (!narrow) txt(svg, X(r.n) + 8, Y(r.cells) + (dw === 8 ? -8 : 16), fmt(r.cells), "fig-tick");
            else if (r.n === 16) txt(svg, X(r.n) - 8, Y(r.cells) - 10, fmt(r.cells), "fig-tick", "end");
          } else {
            el("path", { d: `M${X(r.n) - 5 + k * 12} ${T - 9}l8 8m0 -8l-8 8`, stroke: BITS[dw].color, "stroke-width": 2 }, svg);
            notes.push(`${BITS[dw].name} N=${r.n}`);
          }
        });
      });
      const legend = narrow ? H - B - 14 : T + 10, lx0 = narrow ? L + 12 : W - R - 150;
      [8, 4].forEach((dw, k) => {
        el("line", { x1: lx0 + k * 78, x2: lx0 + 22 + k * 78, y1: legend, y2: legend, stroke: BITS[dw].color, "stroke-width": 3 }, svg);
        txt(svg, lx0 + 26 + k * 78, legend + 4, BITS[dw].name, "fig-tick");
      });
      readout.textContent = `${state.dev.label}, DSP ${state.dsp ? "on" : "off"}. ` +
        (notes.length ? `Does not fit: ${notes.join(", ")}. ` : "Every size fits. ") + "Point at a dot for its numbers.";
    }
    toggle(root.querySelector(".cost-dev"), DEVICES, d => { state.dev = d; draw(); });
    toggle(root.querySelector(".cost-dsp"), [{ label: "DSP off", v: 0 }, { label: "DSP on", v: 1 }], d => { state.dsp = d.v; draw(); });
    draw();
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
  }

  /* ---------- 2. Where the cycles go ---------- */
  const MODES = [{ m: 0, name: "CPU only" }, { m: 1, name: "CPU feeds the array" }, { m: 2, name: "DMA feeds the array" }];
  const PHASES = [["input", "input shift", "#8c8c8c"], ["layer1", "layer 1", "#2b519c"], ["requant", "bias, ReLU, requantize", "#b07d1a"], ["layer2", "layer 2", "#a83825"]];
  function cyclesFigure() {
    const root = document.getElementById("cycFig");
    if (!root) return;
    const plot = root.querySelector(".fig-plot"), readout = root.querySelector(".fig-readout");
    let batch = 4;
    function draw() {
      plot.innerHTML = "";
      const W = Math.max(300, Math.min(900, plot.clientWidth || 860)), narrow = W < 560;
      const L = narrow ? 0 : 170, R = narrow ? 8 : 150, ROW = narrow ? 64 : 48, H = 40 + MODES.length * ROW;
      const rows = MODES.map(md => D.s3.find(r => r.mode === md.m && r.batch === batch));
      const max = Math.max(...D.s3.map(r => r.cpi));
      const BW = W - L - R, S = v => BW * v / max;
      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fig-svg dt-svg", role: "img",
        "aria-label": `Cycles per image by mode at batch ${batch}, split by phase` }, plot);
      [0, 500000, 1000000, 1500000].filter(v => v <= max).forEach(v => {
        el("line", { x1: L + S(v), x2: L + S(v), y1: 18, y2: H - 4, stroke: "#eeeeee" }, svg);
        txt(svg, L + S(v), 12, v ? (v / 1e6) + "M" : "0", "fig-tick", v ? "middle" : "start");
      });
      if (!narrow) txt(svg, W, 12, "cycles per image", "fig-tick", "end");
      const base = rows[0].cpi;
      rows.forEach((r, i) => {
        const y = 26 + i * ROW, by = narrow ? y + 22 : y + 4;
        txt(svg, 0, y + 17, MODES[i].name, "lab");
        let x = L;
        PHASES.forEach(([k, , col]) => {
          const w = S(r.phase[k]);
          el("rect", { x, y: by, width: Math.max(w, 0.5), height: 20, fill: col }, svg);
          x += w;
        });
        const sp = base / r.cpi;
        txt(svg, Math.min(x + 6, W - 4), by + 15, `${fmt(Math.round(r.cpi / 1000))}k` + (i ? `  ${sp.toFixed(sp < 10 ? 2 : 1)}×` : ""), "val",
          x + 6 > W - 90 ? "end" : "start");
      });
      const d = rows[2], tot = d.phase.input + d.phase.layer1 + d.phase.requant + d.phase.layer2;
      const pct = k => Math.round(100 * d.phase[k] / tot);
      readout.textContent = `Batch ${batch}: ${batch === 1 ? "only one of the four array rows is used, so " : ""}DMA is ${(base / d.cpi).toFixed(1)}× and CPU-fed ${(base / rows[1].cpi).toFixed(2)}× the CPU-only C. ` +
        `With DMA, layer 1 takes ${pct("layer1")}% of the time; input shifting (${pct("input")}%) and requantization (${pct("requant")}%) on the CPU take most of the rest.`;
    }
    toggle(root.querySelector(".cyc-batch"), [{ label: "Batch 4", b: 4 }, { label: "Batch 1", b: 1 }, { label: "Batch 16", b: 16 }], it => { batch = it.b; draw(); });
    draw();
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
  }

  /* ---------- 3. Drawing demo ---------- */
  function demo() {
    const root = document.getElementById("demoFig");
    if (!root) return;
    const pad = root.querySelector("canvas.demo-pad"), view = root.querySelector("canvas.demo-view");
    const plot = root.querySelector(".fig-plot"), readout = root.querySelector(".fig-readout");
    const ctx = pad.getContext("2d"), vctx = view.getContext("2d");
    const SIZE = pad.width;
    let drawing = false, last = null, inked = false;
    function clear() {
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, SIZE, SIZE);
      vctx.fillStyle = "#000"; vctx.fillRect(0, 0, view.width, view.height);
      inked = false; bars(null); readout.textContent = "Draw a digit in the black square.";
    }
    function pos(e) {
      const r = pad.getBoundingClientRect();
      return [(e.clientX - r.left) * SIZE / r.width, (e.clientY - r.top) * SIZE / r.height];
    }
    pad.addEventListener("pointerdown", e => { drawing = true; last = pos(e); pad.setPointerCapture(e.pointerId); stroke(last); });
    pad.addEventListener("pointermove", e => { if (drawing) stroke(pos(e)); });
    const stop = () => { if (drawing) { drawing = false; run(); } };
    pad.addEventListener("pointerup", stop); pad.addEventListener("pointercancel", stop);
    function stroke(p) {
      ctx.strokeStyle = "#fff"; ctx.lineWidth = SIZE / 13; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0] + 0.01, p[1]); ctx.stroke();
      last = p; inked = true;
    }
    // MNIST-style preprocessing: fit the ink box into 20 × 20, then centre the mass in 28 × 28.
    function to28() {
      const img = ctx.getImageData(0, 0, SIZE, SIZE).data;
      let x0 = SIZE, y0 = SIZE, x1 = -1, y1 = -1;
      for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (img[(y * SIZE + x) * 4] > 20) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      if (x1 < 0) return null;
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, s = 20 / Math.max(bw, bh);
      const tmp = document.createElement("canvas"); tmp.width = tmp.height = 28;
      const t = tmp.getContext("2d");
      t.fillStyle = "#000"; t.fillRect(0, 0, 28, 28);
      t.imageSmoothingEnabled = true; t.imageSmoothingQuality = "high";
      const w = bw * s, h = bh * s;
      t.drawImage(pad, x0, y0, bw, bh, (28 - w) / 2, (28 - h) / 2, w, h);
      let d = t.getImageData(0, 0, 28, 28).data, px = new Array(784), sx = 0, sy = 0, sm = 0;
      for (let i = 0; i < 784; i++) { px[i] = d[i * 4]; sx += (i % 28) * px[i]; sy += Math.floor(i / 28) * px[i]; sm += px[i]; }
      const dx = Math.round(14 - sx / sm - 0.5), dy = Math.round(14 - sy / sm - 0.5), out = new Array(784).fill(0);
      for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) {
        const X = x - dx, Y = y - dy;
        if (X >= 0 && X < 28 && Y >= 0 && Y < 28) out[y * 28 + x] = px[Y * 28 + X];
      }
      return out;
    }
    function show28(px) {
      const im = vctx.createImageData(28, 28);
      for (let i = 0; i < 784; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = px[i]; im.data[i * 4 + 3] = 255; }
      const t = document.createElement("canvas"); t.width = t.height = 28; t.getContext("2d").putImageData(im, 0, 0);
      vctx.imageSmoothingEnabled = false; vctx.drawImage(t, 0, 0, view.width, view.height);
    }
    function bars(res) {
      plot.innerHTML = "";
      const W = 360, ROW = 24, H = res ? 10 * ROW + 26 : 20;
      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fig-svg dt-svg", role: "img", "aria-label": "Integer score for each digit" }, plot);
      txt(svg, 0, 12, "integer score (layer 2 output)", "fig-tick");
      if (!res) return;
      const mx = Math.max(...res.logits.map(Math.abs), 1);
      res.logits.forEach((v, c) => {
        const y = 22 + c * ROW, w = 260 * Math.max(v, 0) / mx;
        txt(svg, 0, y + 15, String(c), "lab");
        el("rect", { x: 22, y: y + 3, width: Math.max(w, 1), height: 16, fill: c === res.cls ? "#0c0d12" : "#cfcfcf" }, svg);
        txt(svg, 22 + w + 6, y + 15, fmt(v), "val");
      });
    }
    function run(px, label) {
      if (!px) { if (!inked) return; px = to28(); if (!px) return; }
      show28(px);
      const res = forward(px);
      bars(res);
      const active = res.hidden.filter(v => v > 0).length;
      readout.textContent = `Class ${res.cls}` + (label !== undefined ? ` (MNIST test label ${label})` : "") +
        `. ${active} of 64 hidden values are non-zero after ReLU and requantization.`;
    }
    root.querySelector(".demo-clear").addEventListener("click", clear);
    const sampleRow = root.querySelector(".demo-samples");
    D.samples.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "fig-btn"; b.textContent = String(s.label);
      b.setAttribute("aria-label", `Load MNIST test image ${s.index}, label ${s.label}`);
      b.addEventListener("click", () => {
        const raw = atob(s.px), px = Array.from(raw, ch => ch.charCodeAt(0));
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, SIZE, SIZE); inked = false;
        run(px, s.label);
      });
      sampleRow.appendChild(b);
    });
    clear();
  }

  costFigure();
  cyclesFigure();
  demo();
})();

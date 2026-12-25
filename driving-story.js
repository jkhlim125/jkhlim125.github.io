/* Recovery data for camera-only driving: three figures drawn from the evaluation records.
   Rates and intervals are copied from the repository's judgement files (results/blocks/*judgement*.json). */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const SHADE = { normal: "#8c8c8c", recovery: "#2b519c", dagger: "#007439", dart: "#a83825", base: "#cfcfcf" };   // same colours as the videos and repository figures
  const NAME = { normal: "+10k normal", recovery: "+10k recovery starts", dagger: "+10k DAgger", dart: "+10k DART", pd: "PD expert" };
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

  /* ---------- 1. Four tests ---------- */
  const TESTS = [
    { id: "inside", label: "Inside the range", metric: "recovered",
      desc: "Starts up to 2 from the centre and 15° off, the range the recovery-start data covered. 12 blocks, 9,984 episodes.",
      rows: [["normal", 59.6, "control"], ["recovery", 91.3, "correct", "+31.8 [22.7, 40.7]"], ["dagger", 95.3, "correct", "+35.8 [27.0, 43.9]"], ["dart", 99.9, "correct", "+40.4 [34.0, 47.1]"], ["pd", 100]],
      clip: "same-start", cap: "Same start, 2 right of centre and turned 15° toward it. In evaluation at this start: +10k normal 0/20, the other three 20/20 each." },
    { id: "outside", label: "Outside the range", metric: "recovered",
      desc: "Starts 2.5–3.5 from the centre and up to 30° off, beyond almost every recovery-start frame. Counts the 646 starts the expert itself recovered from.",
      rows: [["normal", 18.1, "control"], ["recovery", 48.1, "correct", "+30.0 [19.8, 40.9]"], ["dagger", 76.3, "correct", "+58.2 [37.8, 75.7]"], ["dart", 98.7, "correct", "+80.5 [75.7, 85.6]"]],
      clip: "out-of-range", cap: "3 right of centre, heading 20° further right. In evaluation at this start: normal 0/20, recovery starts 9/20, DAgger 17/20, DART 20/20, expert 4/4." },
    { id: "pulse", label: "Steering pulse", metric: "back in the lane",
      desc: "Steering forced to full lock for 0.2–0.4 s, three times per lap. Counts the 64 pulses the expert got back from.",
      rows: [["normal", 32.8, "control"], ["recovery", 60.9, "correct", "+28.1 [10.2, 50.6]"], ["dagger", 70.9, "correct", "+38.1 [12.1, 69.8]"], ["dart", 97.0, "correct", "+64.2 [34.6, 91.1]"]],
      clip: "pulse", cap: "0.4 s at full lock (ochre banner). In evaluation for this pulse: normal 1/20, DART 20/20, expert 4/4." },
    { id: "bias", label: "Steering bias", metric: "lap completed",
      desc: "0.2–0.5 added to every steering command for a whole lap. Counts the 26 laps the expert completed.",
      rows: [["normal", 10.8, "control"], ["recovery", 65.0, "correct", "+54.2 [10.8, 85.7]"], ["dagger", 42.8, "no verdict", "+31.9 [−11.4, 75.0]"], ["dart", 90.8, "correct", "+80.0 [41.1, 100]"]],
      clip: "bias", cap: "+0.35 on every steering command. In evaluation at this start and level, both directions: normal 0/20, DART 14/20, expert 4/4." },
    { id: "unseen", label: "Unseen tracks", metric: "recovered",
      desc: "Two tracks the models never saw, with the starts of the first test. 4 blocks per track. The expert recovered from every start.",
      rows: [["normal", 32.6, "control"], ["recovery", 32.8, "wrong", "+0.3 [−11.0, 11.1]"], ["dagger", 21.9, "no verdict", "−10.7 [−28.9, 2.6]"], ["dart", 25.2, "no verdict", "−7.4 [−23.8, 5.5]"], ["pd", 100]],
      clip: "warren", cap: "Unseen track warren. In evaluation: +10k normal completed 27 of 40 drives, DART 0 of 40." }
  ];

  function testsFigure() {
    const root = document.getElementById("dtFig");
    if (!root) return;
    const toggle = root.querySelector(".dt-toggle");
    const plot = root.querySelector(".fig-plot");
    const readout = root.querySelector(".fig-readout");
    const video = root.querySelector("video");
    const cap = root.querySelector(".dt-cap");
    let current = TESTS[0];
    function bars(t) {
      plot.innerHTML = "";
      const W = Math.max(300, Math.min(920, plot.clientWidth || 920)), narrow = W < 560;
      const L = narrow ? 0 : 190, BW = narrow ? W - 64 : Math.min(400, W - 520), ROW = narrow ? 56 : 40;
      const H = 34 + t.rows.length * ROW;
      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fig-svg dt-svg", role: "img",
        "aria-label": `${t.label}: share ${t.metric} by method` }, plot);
      [0, 50, 100].forEach(v => {
        const x = L + BW * v / 100;
        el("line", { x1: x, x2: x, y1: 18, y2: H - 4, stroke: "#eeeeee" }, svg);
        txt(svg, x, 12, v + "%", "fig-tick", v === 0 ? "start" : "middle");
      });
      if (!narrow) txt(svg, W, 12, "vs +10k normal, %p [interval]", "fig-tick", "end");
      t.rows.forEach((r, i) => {
        const [k, v, verdict, diff] = r, y = 26 + i * ROW, by = narrow ? y + 22 : y + 4;
        txt(svg, 0, y + 17, NAME[k], "lab");
        if (k === "pd") el("rect", { x: L, y: by, width: BW * v / 100, height: 18, fill: "#fff", stroke: "#0c0d12", "stroke-width": 1.5 }, svg);
        else el("rect", { x: L, y: by, width: Math.max(1, BW * v / 100), height: 18, fill: SHADE[k] }, svg);
        txt(svg, L + BW * v / 100 + 6, by + 13, v.toFixed(1) + "%", "val");
        if (verdict) {
          const label = verdict === "control" ? "control" : narrow ? verdict : `${diff}  ${verdict}`;
          txt(svg, W, y + 17, label, "verd" + (verdict === "correct" ? " ok" : verdict === "wrong" ? " bad" : ""), "end");
        }
      });
    }
    function draw(t) {
      current = t;
      bars(t);
      readout.textContent = `${t.label}, share ${t.metric}. ${t.desc}`;
      video.poster = `assets/driving/${t.clip}-poster.jpg?v=2`;
      video.src = `assets/driving/${t.clip}.mp4?v=2`;
      video.play().catch(() => {});
      cap.textContent = "Single demonstration run, not evaluation. " + t.cap;
    }
    TESTS.forEach((t, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = t.label; b.setAttribute("aria-pressed", i === 0);
      b.addEventListener("click", () => {
        toggle.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
        draw(t);
      });
      toggle.appendChild(b);
    });
    draw(TESTS[0]);
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => bars(current), 150); });
  }

  /* ---------- 2. How far each dataset went ---------- */
  function visitedFigure() {
    const root = document.getElementById("dvFig"), D = window.DRIVING_DATA;
    if (!root || !D) return;
    const plot = root.querySelector(".fig-plot"), slider = root.querySelector("input"), out = root.querySelector("output"), readout = root.querySelector(".fig-readout");
    const xs = D.visited.x, sets = D.visited.sets, keys = ["base", "normal", "recovery", "dagger", "dart"];
    const W = Math.max(300, Math.min(900, plot.clientWidth || 760)), H = W < 560 ? 240 : 300, L = 52, R = 16, T = 14, B = 40;
    const X = x => L + (W - L - R) * x / 4;
    const Y = s => T + (H - T - B) * (2 - Math.log10(Math.max(s, 0.01))) / 4;   // 100% .. 0.01%
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fig-svg", role: "img",
      "aria-label": "Share of training frames farther than a distance from the centre line, per dataset, log scale" }, plot);
    el("rect", { x: X(0), y: T, width: X(2) - X(0), height: H - T - B, fill: "#f3f3f3" }, svg);
    el("rect", { x: X(2.5), y: T, width: X(3.5) - X(2.5), height: H - T - B, fill: "#f3f3f3" }, svg);
    txt(svg, X(1), H - B - 8, "test 1 starts", "fig-tick", "middle");
    txt(svg, X(3), H - B - 8, "test 2 starts", "fig-tick", "middle");
    [100, 10, 1, 0.1, 0.01].forEach(s => { el("line", { x1: L, x2: W - R, y1: Y(s), y2: Y(s), stroke: "#eeeeee" }, svg); txt(svg, L - 8, Y(s) + 4, s + "%", "fig-tick", "end"); });
    [0, 1, 2, 3, 4].forEach(x => txt(svg, X(x), H - B + 18, x, "fig-tick", "middle"));
    txt(svg, (L + W) / 2, H - 4, W < 560 ? "distance from the centre line" : "distance from the centre line (lane edge ≈ 2, off track > 4)", "fig-axis", "middle");
    keys.forEach(k => {
      let d = "";
      sets[k].share.forEach((s, i) => { if (s > 0) d += (d ? "L" : "M") + X(xs[i]).toFixed(1) + " " + Y(s).toFixed(1); });
      el("path", { d, fill: "none", stroke: SHADE[k], "stroke-width": k === "base" ? 2 : 2.5, "stroke-dasharray": k === "base" ? "6 6" : "" }, svg);
    });
    const marker = el("line", { y1: T, y2: H - B, stroke: "#0c0d12", "stroke-width": 1.5 }, svg);
    function update() {
      const x = +slider.value, i = Math.round(x / 0.05);
      marker.setAttribute("x1", X(x)); marker.setAttribute("x2", X(x));
      out.textContent = x.toFixed(2);
      const fmt = s => s >= 1 ? s.toFixed(1) + "%" : s > 0 ? s.toFixed(2) + "%" : "0%";
      readout.textContent = `Frames farther than ${x.toFixed(2)} from the centre: ` +
        keys.map(k => `${k === "base" ? "base data" : NAME[k]} ${fmt(sets[k].share[i])}`.replace(/ /g, "\u00a0")).join("\u00a0· ");
    }
    slider.addEventListener("input", update);
    update();
  }

  /* ---------- 3. Open-loop error vs recovery ---------- */
  function errorFigure() {
    const root = document.getElementById("deFig"), D = window.DRIVING_DATA;
    if (!root || !D) return;
    const plot = root.querySelector(".fig-plot"), readout = root.querySelector(".fig-readout");
    const W = Math.max(300, Math.min(900, plot.clientWidth || 760)), H = W < 560 ? 300 : 340, L = 52, R = W < 560 ? 96 : 150, T = 14, B = 44;
    const X = m => L + (W - L - R) * (m - 0.02) / 0.025, Y = r => T + (H - T - B) * (100 - r) / 50;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fig-svg", role: "img",
      "aria-label": "Steering error on held-out frames against recovery rate, one point per trained model" }, plot);
    [50, 60, 70, 80, 90, 100].forEach(r => { el("line", { x1: L, x2: W - R, y1: Y(r), y2: Y(r), stroke: "#eeeeee" }, svg); txt(svg, L - 8, Y(r) + 4, r + "%", "fig-tick", "end"); });
    (W < 560 ? [0.02, 0.03, 0.04] : [0.02, 0.025, 0.03, 0.035, 0.04, 0.045]).forEach(m => txt(svg, X(m), H - B + 18, m.toFixed(3), "fig-tick", "middle"));
    txt(svg, (L + W - R) / 2, H - 4, W < 560 ? "steering error (MAE, lower = better)" : "steering error on held-out normal-driving frames (MAE, lower = better)", "fig-axis", "middle");
    const groups = { v02normal: "normal", v02recovery: "recovery", v02dagger: "dagger", v02dart: "dart" };
    Object.entries(D.openclosed).forEach(([g, pts]) => {
      const k = groups[g];
      pts.forEach(([m, r], s) => {
        const p = el("g", { class: "fig-point", tabindex: 0, role: "img", "aria-label": `${NAME[k]}, seed ${s}: error ${m}, recovery ${r}%` }, svg);
        el("circle", { cx: X(m), cy: Y(r), r: 7, fill: SHADE[k], stroke: "#fff", "stroke-width": 1.5 }, p);
        const show = () => { readout.textContent = `${NAME[k]}, seed ${s}: steering error ${m.toFixed(4)}, recovery ${r.toFixed(1)}% (test 1).`; };
        p.addEventListener("mouseenter", show); p.addEventListener("focus", show);
      });
      const mx = Math.max(...pts.map(p => p[0])), my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      const lx = k === "dagger" ? X(Math.min(...pts.map(p => p[0]))) - 12 : X(mx) + 12;
      txt(svg, lx, Y(my) + 4 + (k === "recovery" ? 14 : 0), W < 560 ? NAME[k].replace("+10k ", "").replace("recovery starts", "recovery") : NAME[k], "fig-legend", k === "dagger" ? "end" : "start");
    });
    readout.textContent = "Point at a model for its values. Always predicting zero gives an error of 0.30.";
  }

  document.addEventListener("DOMContentLoaded", () => { testsFigure(); visitedFigure(); errorFigure(); });
})();

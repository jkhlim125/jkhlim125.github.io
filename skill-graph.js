// Skill graph shared by Home and Explore.
// Skills hang off their topics and link to the projects, courses and other experience they came from.
// Areas are not drawn; they only pull their topics together and give the colour.
window.SkillGraph = function (svg, opts = {}) {
  const { projects, branches, sources = {} } = window.PORTFOLIO_TOPICS;
  const INK = '#252a30', GREY = '#6b7580';
  const PROJECT_LABEL = { urop: 'UROP: LUT neural networks', foundation: 'UROP: Digital IC flow' };

  // ---------- data ----------
  const nodes = [], links = [], byId = new Map();
  const add = n => { nodes.push(n); byId.set(n.id, n); return n; };
  Object.entries(projects).forEach(([key, p]) => add({ ...p, id: 'p:' + key, key, kind: 'project', label: PROJECT_LABEL[key] || p.title, color: INK }));
  // Courses, the internship and the job simulation: hubs like projects, but without a page.
  Object.entries(sources).forEach(([key, src]) => add({ ...src, id: 's:' + key, key, kind: src.kind === 'course' ? 'course' : 'project', sourceKind: src.kind, label: src.title, color: src.kind === 'course' ? GREY : INK }));
  branches.forEach(b => {
    const area = add({ id: b.id, title: b.title, description: b.description, kind: 'area', color: b.color });
    b.items.forEach(item => {
      if (item.children) {
        const topic = add({ ...item, kind: 'topic', area: b.id, color: b.color, children: undefined });
        links.push({ s: topic, t: area, kind: 'area', len: 140, k: 0 });
        item.children.forEach(c => { const n = add({ ...c, kind: 'skill', area: b.id, parent: item.id, color: b.color }); links.push({ s: n, t: topic, kind: 'tree', len: 70, k: .1 }); });
      } else {
        const n = add({ ...item, kind: 'skill', area: b.id, parent: b.id, color: b.color });
        links.push({ s: n, t: area, kind: 'area', len: 110, k: 0 });
      }
    });
  });
  const skills = nodes.filter(n => n.kind === 'skill');
  skills.forEach(n => {
    // A studied skill can still belong to a project (read for it, not used in it): drawn dashed.
    (n.projects || []).forEach(key => { const p = byId.get('p:' + key); if (p) links.push({ s: n, t: p, kind: n.evidence === 'studied' ? 'studied' : 'used', len: 150, k: .025 }); });
    (n.sources || []).forEach(key => { const h = byId.get('s:' + key); if (h) links.push({ s: n, t: h, kind: h.kind === 'course' ? 'course' : 'used', len: 150, k: .025 }); });
  });
  const neighbours = new Map(nodes.map(n => [n.id, new Set()]));
  links.filter(l => l.kind !== 'area').forEach(l => { neighbours.get(l.s.id).add(l.t.id); neighbours.get(l.t.id).add(l.s.id); });
  const projectNodes = nodes.filter(n => n.kind === 'project');
  const skillsOf = (id, kinds = ['used', 'studied', 'course']) => links.filter(l => l.t.id === id && kinds.includes(l.kind)).map(l => l.s);

  // ---------- layout: each area starts in its own direction, then a force simulation ----------
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  nodes.forEach(n => { n.x = (rand() - .5) * 700; n.y = (rand() - .5) * 500; });
  nodes.filter(n => n.kind === 'project' || n.kind === 'course').forEach(p => {
    const used = skillsOf(p.id); if (!used.length) { p.x = 0; p.y = 0; return; } p.x = used.reduce((t, s) => t + s.x, 0) / used.length * .6; p.y = used.reduce((t, s) => t + s.y, 0) / used.length * .6;
  });
  nodes.forEach(n => { n.vx = 0; n.vy = 0; });
  const charge = n => n.kind === 'project' ? -2200 : n.kind === 'course' ? -1500 : n.kind === 'area' ? 0 : n.kind === 'topic' ? -1100 : -650;
  let alpha = 1, dragging = null;
  function tick() {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j]; let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 < 1) { dx = rand() - .5; dy = rand() - .5; d2 = 1; }
        if (d2 > 640000) continue;
        const f = alpha / d2, fa = charge(b) * f, fb = charge(a) * f;
        a.vx += dx * fa * .5; a.vy += dy * fa * .5; b.vx -= dx * fb * .5; b.vy -= dy * fb * .5;
        const big = k => k === 'project' || k === 'course', min = big(a.kind) && big(b.kind) ? 160 : big(a.kind) || big(b.kind) ? 60 : 42;
        if (a.kind !== 'area' && b.kind !== 'area' && d2 < min * min) { const d = Math.sqrt(d2), push = (min - d) / d * .25; a.vx -= dx * push; a.vy -= dy * push; b.vx += dx * push; b.vy += dy * push; }
      }
    }
    links.forEach(l => {
      const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y, d = Math.hypot(dx, dy) || 1, f = (d - l.len) / d * l.k * alpha;
      l.s.vx += dx * f; l.s.vy += dy * f; l.t.vx -= dx * f; l.t.vy -= dy * f;
    });
    nodes.forEach(n => {
      n.vx -= n.x * .006 * alpha; n.vy -= n.y * .007 * alpha;
      if (n === dragging) { n.vx = n.vy = 0; return; }
      n.vx *= .6; n.vy *= .6; n.x += n.vx; n.y += n.vy;
    });
    alpha = Math.max(alpha * .985, dragging ? .3 : 0);
  }
  for (let i = 0; i < 900; i++) tick();

  // ---------- drawing ----------
  const ns = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  svg.classList.add('skill-graph');
  const zoomLayer = svgEl('g'), edgeLayer = svgEl('g'), nodeLayer = svgEl('g'), labelLayer = svgEl('g', { class: 'g-labels' });
  zoomLayer.append(edgeLayer, nodeLayer, labelLayer); svg.replaceChildren(zoomLayer);
  links.forEach(l => {
    if (l.kind === 'area') return;
    l.el = svgEl('line', { class: `g-edge g-${l.kind}` });
    if (l.kind === 'used' || l.kind === 'studied') l.el.style.setProperty('--c', l.s.color);
    edgeLayer.append(l.el);
  });
  const hub = n => n.kind === 'project' || n.kind === 'course';
  nodes.forEach(n => {
    if (n.kind === 'area') return;
    const g = svgEl('g', { class: `g-node g-${n.kind}${n.evidence ? ' ev-' + n.evidence : ''}` });
    g.style.setProperty('--c', n.color);
    // Radii in screen pixels; they stay this size at any zoom.
    n.r = n.kind === 'project' ? 11 : n.kind === 'course' ? 8 : n.kind === 'topic' ? 7.5 : 5.5;
    n.shape = n.kind === 'course' ? svgEl('rect') : svgEl('circle'); g.append(n.shape);
    n.text = svgEl('text', { dy: '.35em' }); n.text.textContent = n.label || n.title;
    n.tag = svgEl('g', { class: g.getAttribute('class') }); n.tag.style.setProperty('--c', n.color); n.tag.append(n.text); labelLayer.append(n.tag);
    if (hub(n)) n.text.setAttribute('text-anchor', 'middle');
    g.dataset.node = n.id; n.el = g; nodeLayer.append(g);
    g.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch' && !dragging) { opts.onHover?.(n.id); showTip(n); } });
    g.addEventListener('pointerleave', () => { if (!dragging) { opts.onHover?.(null); showTip(null); } });
    g.addEventListener('pointerdown', e => startDrag(e, n));
  });
  // Hover card: name, what it is, and where it was used.
  const tip = document.createElement('div'); tip.className = 'graph-tip'; tip.hidden = true;
  (opts.tipHost || svg.parentElement).append(tip);
  const hubTitle = h => h.label || h.title;
  function showTip(n) {
    if (!n) { tip.hidden = true; return; }
    const area = n.area ? byId.get(n.area).title : '';
    const kind = n.kind === 'project' ? ({ work: 'Internship', exercise: 'Job simulation' }[n.sourceKind] || 'Project') : n.kind === 'course' ? 'Coursework' : n.kind === 'topic' ? `Topic · ${area}` : area;
    const linked = n.kind === 'skill' ? [...neighbours.get(n.id)].map(id => byId.get(id)).filter(h => hub(h)).map(hubTitle)
      : hub(n) ? [] : skills.filter(s => s.parent === n.id).map(s => s.title);
    const line = n.kind === 'skill' ? (linked.length ? (n.evidence === 'studied' ? 'Studied in ' : 'Used in ') + linked.join(', ') : 'Studied') : n.kind === 'topic' ? linked.join(', ') : (n.name && n.name !== n.title ? n.name : '');
    tip.replaceChildren();
    const t = document.createElement('strong'); t.textContent = n.label || n.title;
    const k = document.createElement('span'); k.className = 'tip-kind'; k.textContent = kind; k.style.setProperty('--c', n.color);
    tip.append(t, k);
    if (line) { const l = document.createElement('span'); l.className = 'tip-line'; l.textContent = line; tip.append(l); }
    const host = tip.parentElement.getBoundingClientRect(), b = n.shape.getBoundingClientRect();
    tip.hidden = false;
    let x = b.right - host.left + 12, y = b.top - host.top - 8;
    if (x + tip.offsetWidth > host.width - 8) x = b.left - host.left - tip.offsetWidth - 12;
    tip.style.left = `${Math.max(8, x)}px`; tip.style.top = `${Math.max(8, Math.min(y, host.height - tip.offsetHeight - 8))}px`;
  }
  function draw() {
    links.forEach(l => { if (l.el) { l.el.setAttribute('x1', l.s.x); l.el.setAttribute('y1', l.s.y); l.el.setAttribute('x2', l.t.x); l.el.setAttribute('y2', l.t.y); } });
    nodes.forEach(n => { if (n.el) { n.el.setAttribute('transform', `translate(${n.x} ${n.y})`); n.tag.setAttribute('transform', `translate(${n.x} ${n.y})`); } });
  }

  // ---------- view: pan, zoom, drag; text and dots keep their size on screen ----------
  let view = { x: 0, y: 0, k: 1 }, touched = false;
  const sized = () => nodes.forEach(n => {
    if (!n.el) return;
    const r = n.r / view.k;
    if (n.kind === 'course') { n.shape.setAttribute('x', -r); n.shape.setAttribute('y', -r); n.shape.setAttribute('width', 2 * r); n.shape.setAttribute('height', 2 * r); n.shape.setAttribute('rx', r * .25); }
    else n.shape.setAttribute('r', r);
    if (hub(n)) { n.text.setAttribute('x', 0); n.text.setAttribute('y', r + 15 / view.k); n.text.removeAttribute('dy'); }
    else n.text.setAttribute('x', r + 5 / view.k);
  });
  const apply = () => { sized(); requestAnimationFrame(declutter); zoomLayer.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.k})`); svg.style.setProperty('--k', view.k); svg.classList.toggle('is-close', view.k >= 1.1); opts.onZoom?.(view.k); };
  const toGraph = (cx, cy) => { const r = svg.getBoundingClientRect(); return { x: (cx - r.left - view.x) / view.k, y: (cy - r.top - view.y) / view.k }; };
  function zoomAt(k, cx, cy) {
    const r = svg.getBoundingClientRect(); cx ??= r.left + r.width / 2; cy ??= r.top + r.height / 2;
    const p = toGraph(cx, cy); view.k = Math.max(.4, Math.min(3, k)); view.x = cx - r.left - p.x * view.k; view.y = cy - r.top - p.y * view.k; touched = true; apply();
  }
  function fit() {
    const r = svg.getBoundingClientRect(); if (!r.width) return;
    const pad = opts.pad ?? 70, drawn = nodes.filter(n => n.el), xs = drawn.map(n => n.x), ys = drawn.map(n => n.y);
    const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad * 3.2, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
    view.k = Math.min(opts.maxFit ?? 1.4, r.width / (x1 - x0), r.height / (y1 - y0));
    view.x = r.width / 2 - (x0 + x1) / 2 * view.k; view.y = r.height / 2 - (y0 + y1) / 2 * view.k; apply();
  }
  function centerOn(id) {
    const n = byId.get(id); if (!n || !n.el) return;
    const r = svg.getBoundingClientRect(), k = Math.max(view.k, 1.2), from = { ...view }, to = { k, x: r.width / 2 - n.x * k, y: r.height / 2 - n.y * k }, t0 = performance.now();
    touched = true;
    const step = now => { const t = Math.min(1, (now - t0) / 450), e = 1 - Math.pow(1 - t, 3); view = { k: from.k + (to.k - from.k) * e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }; apply(); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  // Labels that would sit on top of a more important label are hidden until that point is active.
  const rank = n => n.kind === 'project' ? 3 : n.kind === 'course' ? 2 : n.kind === 'topic' ? 1 : 0;
  function declutter() {
    const shown = [];
    nodes.filter(n => n.el).sort((a, b) => rank(b) - rank(a)).forEach(n => {
      n.tag.classList.remove('is-crowded');
      const pad = 3, k = view.k, r = n.r / k;
      const clash = b => shown.some(o => b.left < o.right + pad && b.right > o.left - pad && b.top < o.bottom + pad && b.bottom > o.top - pad);
      // Hub names try below, above, right, then left of their point before giving up.
      const spots = hub(n) ? [['middle', 0, r + 15 / k], ['middle', 0, -r - 7 / k], ['start', r + 6 / k, 4 / k], ['end', -r - 6 / k, 4 / k]] : [null];
      let b, hit = true;
      for (const spot of spots) {
        if (spot) { n.text.setAttribute('text-anchor', spot[0]); n.text.setAttribute('x', spot[1]); n.text.setAttribute('y', spot[2]); }
        b = n.text.getBoundingClientRect(); hit = clash(b); if (!hit) break;
      }
      if (hit && hub(n)) { n.text.setAttribute('text-anchor', 'middle'); n.text.setAttribute('x', 0); n.text.setAttribute('y', r + 15 / k); b = n.text.getBoundingClientRect(); }
      if (hit && n.kind !== 'project') n.tag.classList.add('is-crowded'); else shown.push(b);
    });
  }
  let running = false;
  function loop() { tick(); draw(); if (alpha > .004 || dragging) requestAnimationFrame(loop); else { running = false; if (!touched) fit(); declutter(); } }
  function reheat(a = .3) { alpha = Math.max(alpha, a); if (!running) { running = true; requestAnimationFrame(loop); } }

  let pan = null, moved = false;
  function startDrag(e, n) { if (!opts.interactive) return; e.stopPropagation(); dragging = n; moved = false; svg.setPointerCapture(e.pointerId); reheat(); }
  if (opts.interactive) {
    svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(view.k * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
    svg.addEventListener('pointerdown', e => { if (!dragging) { pan = { x: e.clientX - view.x, y: e.clientY - view.y }; moved = false; svg.setPointerCapture(e.pointerId); svg.classList.add('is-panning'); } });
    svg.addEventListener('pointermove', e => {
      if (dragging) { const p = toGraph(e.clientX, e.clientY); if (Math.hypot(p.x - dragging.x, p.y - dragging.y) > 2) moved = true; dragging.x = p.x; dragging.y = p.y; reheat(); }
      else if (pan) { view.x = e.clientX - pan.x; view.y = e.clientY - pan.y; moved = true; touched = true; apply(); }
    });
    svg.addEventListener('pointerup', () => {
      if (dragging) { const n = dragging; dragging = null; if (!moved) opts.onClick?.(n.id); }
      else if (pan) { pan = null; svg.classList.remove('is-panning'); if (!moved) opts.onClick?.(null); }
    });
  }

  // ---------- highlight ----------
  function activeSet(id) {
    const s = new Set(); if (!id) return s;
    const n = byId.get(id); s.add(id);
    if (n.kind === 'area') { nodes.filter(m => m.area === id).forEach(m => { s.add(m.id); neighbours.get(m.id).forEach(x => { if (hub(byId.get(x))) s.add(x); }); }); return s; }
    neighbours.get(id).forEach(m => s.add(m));
    if (n.kind === 'topic') skills.filter(m => m.parent === id).forEach(m => neighbours.get(m.id).forEach(x => s.add(x)));
    return s;
  }
  function highlight(id, pinned) {
    const active = activeSet(id), n = byId.get(id);
    svg.classList.toggle('is-tracing', Boolean(id));
    nodes.forEach(m => { if (!m.el) return; [m.el, m.tag].forEach(e => { e.classList.toggle('is-active', active.has(m.id)); e.classList.toggle('is-focus', m.id === id); e.classList.toggle('is-pinned', m.id === pinned); }); });
    links.forEach(l => { if (!l.el) return; l.el.classList.toggle('is-active', Boolean(id) && active.has(l.s.id) && active.has(l.t.id) && (l.s.id === id || l.t.id === id || n.kind === 'area' || (n.kind === 'topic' && l.s.parent === id))); });
    return active;
  }
  function mark(ids) { svg.classList.toggle('is-searching', Boolean(ids)); nodes.forEach(n => { if (n.el) [n.el, n.tag].forEach(e => e.classList.toggle('is-match', Boolean(ids) && ids.has(n.id))); }); }

  draw(); requestAnimationFrame(() => { fit(); reheat(.08); });
  window.addEventListener('resize', () => { if (!touched) fit(); });
  return { nodes, links, byId, skills, projectNodes, hub, skillsOf, showTip, highlight, mark, fit: () => { touched = false; fit(); }, zoomAt, centerOn, activeSet };
};

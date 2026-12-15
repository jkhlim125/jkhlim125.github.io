// Skill tree shared by Home and Explore: area > topic > skill, drawn as a radial tree.
// Projects, courses and other experience are not drawn as points. They light up the skills
// they used when selected, and each skill lists them in its hover card and panel.
window.SkillTree = function (svg, opts = {}) {
  const { projects, branches, sources = {} } = window.PORTFOLIO_TOPICS;
  const PROJECT_LABEL = { urop: 'UROP: LUT neural networks', foundation: 'UROP: Digital IC flow' };
  // Explore draws topic names along their spokes, so its rings sit wider apart to keep those names clear of the skill ring.
  const R = opts.topicsOutside ? { area: 56, topic: 175, inner: 260, leaf: 385 } : { area: 56, topic: 250, inner: 335, leaf: 485 };
  const GAP = 1.6; // empty leaf slots between areas

  // ---------- data ----------
  const nodes = [], byId = new Map();
  const add = n => { nodes.push(n); byId.set(n.id, n); return n; };
  const root = add({ id: 'root', title: 'Skills', kind: 'root', color: '#0c0d12', depth: 0 });
  Object.entries(projects).forEach(([key, p]) => add({ ...p, id: 'p:' + key, key, kind: 'project', label: PROJECT_LABEL[key] || p.title, color: '#0c0d12' }));
  Object.entries(sources).forEach(([key, src]) => add({ ...src, id: 's:' + key, key, kind: src.kind === 'course' ? 'course' : 'project', sourceKind: src.kind, label: src.title, color: src.kind === 'course' ? '#6b7580' : '#0c0d12' }));
  const leaves = [];
  branches.forEach(b => {
    add({ id: b.id, title: b.title, description: b.description, kind: 'area', color: b.color, parent: 'root', depth: 1 });
    b.items.forEach(item => {
      if (item.children) {
        add({ ...item, kind: 'topic', area: b.id, parent: b.id, color: b.color, depth: 2, children: undefined });
        item.children.forEach(c => leaves.push(add({ ...c, kind: 'skill', area: b.id, parent: item.id, color: b.color, depth: 3 })));
      } else leaves.push(add({ ...item, kind: 'skill', area: b.id, parent: b.id, color: b.color, depth: 2 }));
    });
  });
  const skills = leaves;
  const hub = n => n.kind === 'project' || n.kind === 'course';
  const projectNodes = nodes.filter(n => n.kind === 'project');
  const hubsOf = s => [...(s.projects || []).map(k => 'p:' + k), ...(s.sources || []).map(k => 's:' + k)].map(id => byId.get(id)).filter(Boolean);
  const skillsOf = (id, kinds = ['used', 'studied', 'course']) => {
    const h = byId.get(id); if (!h) return [];
    return skills.filter(s => hubsOf(s).includes(h)).filter(s => h.kind === 'course' ? kinds.includes('course') : kinds.includes(s.evidence === 'studied' ? 'studied' : 'used'));
  };
  const childrenOf = id => nodes.filter(n => n.parent === id);

  // ---------- layout: one angular slot per skill, areas separated by a gap ----------
  // Inside each area, skills that hang straight off the area (the inner ring) come first.
  const ordered = [];
  branches.forEach(b => {
    const inner = leaves.filter(l => l.parent === b.id), outer = leaves.filter(l => l.area === b.id && l.parent !== b.id);
    ordered.push(...inner, ...outer);
  });
  const step = 360 / (ordered.length + GAP * branches.length);
  let cursor = -90 + GAP * step / 2, last = null;
  ordered.forEach(l => { if (last && l.area !== last) cursor += GAP * step; last = l.area; l.angle = cursor + step / 2; cursor += step; });
  const leafAngles = n => n.kind === 'skill' ? [n.angle] : childrenOf(n.id).flatMap(leafAngles);
  const rad = a => a * Math.PI / 180;
  nodes.forEach(n => {
    if (n.kind === 'root') { n.x = 0; n.y = 0; return; }
    if (hub(n)) return;
    if (n.angle === undefined) { const a = leafAngles(n); n.angle = (Math.min(...a) + Math.max(...a)) / 2; }
    n.radius = n.kind === 'area' ? R.area : n.kind === 'topic' ? R.topic : n.depth === 2 ? R.inner : R.leaf;
    n.x = Math.cos(rad(n.angle)) * n.radius; n.y = Math.sin(rad(n.angle)) * n.radius;
  });
  const drawn = nodes.filter(n => !hub(n));

  // ---------- drawing ----------
  const ns = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  svg.classList.add('skill-graph', 'skill-tree');
  const zoomLayer = svgEl('g'), edgeLayer = svgEl('g'), nodeLayer = svgEl('g'), labelLayer = svgEl('g', { class: 'g-labels' });
  zoomLayer.append(edgeLayer, nodeLayer, labelLayer); svg.replaceChildren(zoomLayer);
  drawn.forEach(n => {
    if (!n.parent) return;
    const p = byId.get(n.parent);
    n.edge = svgEl('line', { class: `g-edge g-tree to-${n.kind}`, x1: p.x, y1: p.y, x2: n.x, y2: n.y });
    n.edge.style.setProperty('--c', n.color); edgeLayer.append(n.edge);
  });
  drawn.forEach(n => {
    const cls = `g-node g-${n.kind}${n.evidence ? ' ev-' + n.evidence : ''}`;
    const g = svgEl('g', { class: cls, transform: `translate(${n.x} ${n.y})` });
    g.style.setProperty('--c', n.color);
    n.r = n.kind === 'root' ? 6 : n.kind === 'area' ? 9 : n.kind === 'topic' ? 7 : 5;
    n.shape = svgEl('circle'); g.append(n.shape);
    n.text = svgEl('text', { dy: '.35em' });
    // Long area names break onto two lines so they stay clear of the topic names.
    const words = n.title.split(' ');
    if (n.kind === 'area' && words.length > 1) words.forEach((w, i) => { const t = svgEl('tspan', { dy: i ? '1.1em' : '-.2em' }); t.textContent = w; n.text.append(t); });
    // On Explore, long topic names wrap onto two lines so they end before the ring of skills.
    else if (n.kind === 'topic' && !opts.topicsOutside && n.title.length > 12 && words.length > 1) {
      const cut = words.reduce((b, _, i) => Math.abs(words.slice(0, i).join(' ').length - n.title.length / 2) < Math.abs(words.slice(0, b).join(' ').length - n.title.length / 2) ? i : b, 1);
      [words.slice(0, cut).join(' '), words.slice(cut).join(' ')].forEach((w, i) => { const t = svgEl('tspan', { dy: i ? '1.1em' : '-.55em' }); t.textContent = w; n.text.append(t); });
    }
    else n.text.textContent = n.title;
    n.tag = svgEl('g', { class: cls, transform: `translate(${n.x} ${n.y})` }); n.tag.style.setProperty('--c', n.color); n.tag.append(n.text);
    if (n.kind !== 'root' && !(n.kind === 'skill' && opts.skillLabels === false)) labelLayer.append(n.tag);
    g.dataset.node = n.id; n.el = g; nodeLayer.append(g);
    // On Explore the name is a target too, not only the small dot.
    const targets = [g];
    if (opts.interactive && n.kind !== 'root') { n.text.style.pointerEvents = 'visiblePainted'; n.tag.style.cursor = 'pointer'; targets.push(n.tag); }
    targets.forEach(el => {
      el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { opts.onHover?.(n.id); showTip(n); } });
      el.addEventListener('pointerleave', () => { opts.onHover?.(null); showTip(null); });
      el.addEventListener('click', e => { e.stopPropagation(); if (!moved) opts.onClick?.(n.id); });
    });
  });

  // Hover card: name, where it sits, and where it was used.
  const tip = document.createElement('div'); tip.className = 'graph-tip'; tip.hidden = true;
  (opts.tipHost || svg.parentElement).append(tip);
  function showTip(n) {
    if (!n || n.kind === 'root') { tip.hidden = true; return; }
    const area = n.area ? byId.get(n.area).title : '';
    const kind = n.kind === 'area' ? 'Area' : n.kind === 'topic' ? `Topic · ${area}` : area;
    let line = '';
    if (n.kind === 'skill') { const h = hubsOf(n).map(x => x.label || x.title); line = h.length ? (n.evidence === 'studied' ? 'Studied in ' : 'Used in ') + h.join(', ') : 'Studied'; }
    else line = childrenOf(n.id).map(c => c.title).join(', ');
    tip.replaceChildren();
    const t = document.createElement('strong'); t.textContent = n.title;
    const k = document.createElement('span'); k.className = 'tip-kind'; k.textContent = kind; k.style.setProperty('--c', n.color);
    tip.append(t, k);
    if (line) { const l = document.createElement('span'); l.className = 'tip-line'; l.textContent = line; tip.append(l); }
    const host = tip.parentElement.getBoundingClientRect(), b = n.shape.getBoundingClientRect();
    tip.hidden = false;
    let x = b.right - host.left + 12, y = b.top - host.top - 8;
    if (x + tip.offsetWidth > host.width - 8) x = b.left - host.left - tip.offsetWidth - 12;
    tip.style.left = `${Math.max(8, x)}px`; tip.style.top = `${Math.max(8, Math.min(y, host.height - tip.offsetHeight - 8))}px`;
  }

  // ---------- view: pan and zoom; text and dots keep their size on screen ----------
  let view = { x: 0, y: 0, k: 1 }, touched = false;
  function sized() {
    const k = view.k, placed = [];
    drawn.forEach(n => {
      const r = n.r / k; n.shape.setAttribute('r', r);
      if (n.kind === 'root') return;
      if (n.kind === 'area') {
        // Area names sit beside their point, on the side facing away from the centre.
        const c = Math.cos(rad(n.angle)), s = Math.sin(rad(n.angle));
        const side = Math.abs(c) > .4 ? (c > 0 ? 'start' : 'end') : 'middle';
        n.text.setAttribute('text-anchor', side);
        const x = side === 'start' ? r + 7 / k : side === 'end' ? -r - 7 / k : 0;
        n.text.setAttribute('x', x); n.text.querySelectorAll('tspan').forEach(t => t.setAttribute('x', x));
        n.text.setAttribute('y', side === 'middle' ? (s > 0 ? r + 14 / k : -r - 10 / k) : 0);
        return;
      }
      // Small view (Home): topic names sit level, just outside the ring of skills, like labels around a dial.
      if (n.kind === 'topic' && opts.topicsOutside) {
        const c = Math.cos(rad(n.angle)), sn = Math.sin(rad(n.angle));
        const anchor = Math.abs(c) < .3 ? 'middle' : c > 0 ? 'start' : 'end', dy = Math.abs(c) < .3 ? (sn > 0 ? 8 / k : -4 / k) : 0;
        // A name that would overlap one already placed moves one line further out (estimated text box).
        const w = n.title.length * 7 / k, h = 15 / k;
        let out = R.leaf + 16 / k, box;
        for (let i = 0; i < 6; i++) {
          const x = c * out, y = sn * out + dy, x1 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
          box = { x1, x2: x1 + w, y1: y - h, y2: y + 3 / k };
          if (!placed.some(p => p.x1 < box.x2 && box.x1 < p.x2 && p.y1 < box.y2 && box.y1 < p.y2)) break;
          out += h;
        }
        placed.push(box);
        n.tag.setAttribute('transform', `translate(${c * out} ${sn * out})`);
        n.text.setAttribute('text-anchor', anchor);
        n.text.setAttribute('x', 0); n.text.setAttribute('y', dy);
        return;
      }
      // Topic and skill names run along their spoke, flipped on the left so they read left to right.
      const left = Math.cos(rad(n.angle)) < 0;
      n.tag.setAttribute('transform', `translate(${n.x} ${n.y}) rotate(${left ? n.angle + 180 : n.angle})`);
      n.text.setAttribute('text-anchor', left ? 'end' : 'start');
      const tx = (left ? -1 : 1) * (r + 5 / k); n.text.setAttribute('x', tx); n.text.querySelectorAll('tspan').forEach(t => t.setAttribute('x', tx));
    });
  }
  const apply = () => {
    sized(); zoomLayer.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.k})`);
    svg.style.setProperty('--k', view.k); svg.classList.toggle('is-far', view.k < (opts.farBelow ?? .5)); opts.onZoom?.(view.k);
  };
  const toGraph = (cx, cy) => { const r = svg.getBoundingClientRect(); return { x: (cx - r.left - view.x) / view.k, y: (cy - r.top - view.y) / view.k }; };
  function zoomAt(k, cx, cy) {
    const r = svg.getBoundingClientRect(); cx ??= r.left + r.width / 2; cy ??= r.top + r.height / 2;
    const p = toGraph(cx, cy); view.k = Math.max(.3, Math.min(3, k)); view.x = cx - r.left - p.x * view.k; view.y = cy - r.top - p.y * view.k; touched = true; apply();
  }
  // Fit the whole tree, labels included: try a scale, measure the drawing, and correct once or twice.
  function fit() {
    const r = svg.getBoundingClientRect(); if (!r.width) return;
    const pad = opts.pad ?? 16;
    view = { x: r.width / 2, y: r.height / 2, k: Math.min(r.width, r.height) / (2 * R.leaf + 300) };
    for (let i = 0; i < 3; i++) {
      apply();
      const b = zoomLayer.getBBox(), w = b.width * view.k, h = b.height * view.k;
      const k = view.k * Math.min((r.width - 2 * pad) / w, (r.height - 2 * pad) / h);
      view.k = Math.min(opts.maxFit ?? 1.2, k);
      apply();
      const b2 = zoomLayer.getBBox();
      view.x = r.width / 2 - (b2.x + b2.width / 2) * view.k; view.y = r.height / 2 - (b2.y + b2.height / 2) * view.k;
    }
    apply();
  }
  function centerOn(id) {
    const n = byId.get(id); if (!n || !n.el) return;
    const r = svg.getBoundingClientRect(), k = Math.max(view.k, 1), from = { ...view }, to = { k, x: r.width / 2 - n.x * k, y: r.height / 2 - n.y * k }, t0 = performance.now();
    touched = true;
    const go = now => { const t = Math.min(1, (now - t0) / 450), e = 1 - Math.pow(1 - t, 3); view = { k: from.k + (to.k - from.k) * e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }; apply(); if (t < 1) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  }

  let pan = null, moved = false;
  if (opts.interactive) {
    svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(view.k * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
    svg.addEventListener('pointerdown', e => { pan = { x: e.clientX - view.x, y: e.clientY - view.y, sx: e.clientX, sy: e.clientY }; moved = false; });
    svg.addEventListener('pointermove', e => {
      if (!pan) return;
      if (!moved && Math.hypot(e.clientX - pan.sx, e.clientY - pan.sy) < 4) return;
      if (!moved) { moved = true; svg.setPointerCapture(e.pointerId); svg.classList.add('is-panning'); }
      view.x = e.clientX - pan.x; view.y = e.clientY - pan.y; touched = true; apply();
    });
    svg.addEventListener('pointerup', () => { const wasPan = moved; pan = null; svg.classList.remove('is-panning'); setTimeout(() => { moved = false; }, 0); if (wasPan) moved = true; });
    svg.addEventListener('click', () => { if (!moved) opts.onClick?.(null); });
  }

  // ---------- highlight ----------
  // A point lights up with its path to the centre and everything under it.
  // A project, course or other experience lights up every skill it used.
  function activeSet(id) {
    const s = new Set(); if (!id) return s;
    const n = byId.get(id); if (!n) return s;
    const up = m => { while (m) { s.add(m.id); m = byId.get(m.parent); } };
    if (hub(n)) { s.add(id); skillsOf(id).forEach(up); return s; }
    up(n);
    const down = m => childrenOf(m.id).forEach(c => { if (!hub(c)) { s.add(c.id); down(c); } });
    if (n.kind !== 'root') down(n);
    if (n.kind === 'skill') hubsOf(n).forEach(h => s.add(h.id));
    return s;
  }
  function highlight(id, pinned) {
    const active = activeSet(id);
    svg.classList.toggle('is-tracing', Boolean(id));
    drawn.forEach(m => {
      [m.el, m.tag].forEach(e => { e.classList.toggle('is-active', active.has(m.id)); e.classList.toggle('is-focus', m.id === id); e.classList.toggle('is-pinned', m.id === pinned); });
      if (m.edge) m.edge.classList.toggle('is-active', active.has(m.id) && active.has(m.parent));
    });
    return active;
  }
  function mark(ids) { svg.classList.toggle('is-searching', Boolean(ids)); drawn.forEach(n => [n.el, n.tag].forEach(e => e.classList.toggle('is-match', Boolean(ids) && ids.has(n.id)))); }

  // First view: a step closer than the whole tree, centred, so names read at a comfortable size.
  // Fit shows the whole tree again.
  function start() { fit(); if (opts.startZoom || opts.startScale) { const k = opts.startScale || view.k * opts.startZoom, r = svg.getBoundingClientRect(); view.x = r.width / 2 - (r.width / 2 - view.x) * k / view.k; view.y = r.height / 2 - (r.height / 2 - view.y) * k / view.k; view.k = k; apply(); } }
  requestAnimationFrame(start);
  window.addEventListener('resize', () => { if (!touched) start(); });
  return { nodes, byId, skills, projectNodes, hub, hubsOf, skillsOf, showTip, highlight, mark, fit: () => { touched = false; fit(); }, reset: () => { touched = false; start(); }, zoomAt, centerOn, activeSet };
};

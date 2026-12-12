// Explore as a graph: skills hang off their topics, and link to every project that used them.
// Areas are not drawn as spokes; they pull their topics together and show as faint region names.
(() => {
  const { projects, branches } = window.PORTFOLIO_TOPICS;
  const EVIDENCE = { project: 'Used in a project', lab: 'Course lab', studied: 'Studied' };
  const INK = '#252a30';

  // ---------- graph data ----------
  const nodes = [], links = [];
  const byId = new Map();
  const add = n => { nodes.push(n); byId.set(n.id, n); return n; };
  Object.entries(projects).forEach(([key, p]) => add({ ...p, id: 'p:' + key, key, kind: 'project', color: INK }));
  branches.forEach(b => {
    const area = add({ id: b.id, title: b.title, description: b.description, kind: 'area', color: b.color });
    b.items.forEach(item => {
      if (item.children) {
        const topic = add({ ...item, kind: 'topic', area: b.id, color: b.color, children: undefined });
        links.push({ s: topic, t: area, kind: 'area', len: 90, k: .04 });
        item.children.forEach(c => { const n = add({ ...c, kind: 'skill', area: b.id, parent: item.id, color: b.color }); links.push({ s: n, t: topic, kind: 'tree', len: 32, k: .3 }); });
      } else {
        const n = add({ ...item, kind: 'skill', area: b.id, parent: b.id, color: b.color });
        links.push({ s: n, t: area, kind: 'area', len: 70, k: .08 });
      }
    });
  });
  const skills = nodes.filter(n => n.kind === 'skill');
  skills.forEach(n => (n.projects || []).forEach(key => { const p = byId.get('p:' + key); if (p) links.push({ s: n, t: p, kind: 'used', len: 75, k: .06 }); }));
  const neighbours = new Map(nodes.map(n => [n.id, new Set()]));
  links.filter(l => l.kind !== 'area').forEach(l => { neighbours.get(l.s.id).add(l.t.id); neighbours.get(l.t.id).add(l.s.id); });
  const areaIds = branches.map(b => b.id);

  // ---------- initial placement: each area starts in its own direction, projects near their skills ----------
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  areaIds.forEach((id, i) => { const a = byId.get(id), ang = i / areaIds.length * 2 * Math.PI - Math.PI / 4; a.x = Math.cos(ang) * 260; a.y = Math.sin(ang) * 200; });
  nodes.forEach(n => {
    if (n.kind === 'area') return;
    if (n.kind === 'project') return;
    const a = byId.get(n.area); n.x = a.x + (rand() - .5) * 160; n.y = a.y + (rand() - .5) * 160;
  });
  nodes.filter(n => n.kind === 'project').forEach(p => {
    const used = skills.filter(s => (s.projects || []).includes(p.key));
    p.x = used.reduce((t, s) => t + s.x, 0) / used.length * .6; p.y = used.reduce((t, s) => t + s.y, 0) / used.length * .6;
  });
  nodes.forEach(n => { n.vx = 0; n.vy = 0; });

  // ---------- force simulation ----------
  const charge = n => n.kind === 'project' ? -1100 : n.kind === 'area' ? 0 : n.kind === 'topic' ? -420 : -150;
  let alpha = 1, dragging = null;
  function tick() {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j]; let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 < 1) { dx = rand() - .5; dy = rand() - .5; d2 = 1; }
        if (d2 > 160000) continue;
        const f = alpha / d2, fa = charge(b) * f, fb = charge(a) * f;
        a.vx += dx * fa * .5; a.vy += dy * fa * .5; b.vx -= dx * fb * .5; b.vy -= dy * fb * .5;
        // keep points from sitting on top of each other
        const min = (a.kind === 'project' || b.kind === 'project') ? 34 : 14;
        if (a.kind !== 'area' && b.kind !== 'area' && d2 < min * min) { const d = Math.sqrt(d2), push = (min - d) / d * .25; a.vx -= dx * push; a.vy -= dy * push; b.vx += dx * push; b.vy += dy * push; }
      }
    }
    links.forEach(l => {
      const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y, d = Math.hypot(dx, dy) || 1, f = (d - l.len) / d * l.k * alpha;
      l.s.vx += dx * f; l.s.vy += dy * f; l.t.vx -= dx * f; l.t.vy -= dy * f;
    });
    nodes.forEach(n => {
      n.vx -= n.x * .012 * alpha; n.vy -= n.y * .016 * alpha; // gentle pull to the middle, a little stronger vertically
      if (n === dragging) { n.vx = n.vy = 0; return; }
      n.vx *= .6; n.vy *= .6; n.x += n.vx; n.y += n.vy;
    });
    alpha = Math.max(alpha * .985, dragging ? .3 : 0);
  }
  for (let i = 0; i < 600; i++) tick(); // settle most of the way before the first frame

  // ---------- drawing ----------
  const ns = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const svg = document.querySelector('#graph'), zoomLayer = document.querySelector('#graphZoom');
  const areaLayer = document.querySelector('#gAreas'), edgeLayer = document.querySelector('#gEdges'), nodeLayer = document.querySelector('#gNodes');
  const viewport = document.querySelector('#graphViewport'), detail = document.querySelector('#atlasDetail'), status = document.querySelector('#selectionStatus');

  links.forEach(l => {
    if (l.kind === 'area') return;
    l.el = svgEl('line', { class: `g-edge g-${l.kind}` });
    if (l.kind === 'used') l.el.style.setProperty('--c', l.s.color);
    edgeLayer.append(l.el);
  });
  nodes.forEach(n => {
    if (n.kind === 'area') {
      n.el = svgEl('text', { class: 'g-area', 'text-anchor': 'middle' }); n.el.textContent = n.title; n.el.style.setProperty('--c', n.color);
      areaLayer.append(n.el); return;
    }
    const g = svgEl('g', { class: `g-node g-${n.kind}${n.evidence ? ' ev-' + n.evidence : ''}` });
    g.style.setProperty('--c', n.color);
    const r = n.kind === 'project' ? 13 : n.kind === 'topic' ? 7 : 4.6;
    g.append(svgEl('circle', { r }));
    const t = svgEl('text', { dy: '.35em' }); t.textContent = n.title; g.append(t); n.r = r; n.label = t;
    g.dataset.node = n.id; n.el = g; nodeLayer.append(g);
    g.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch' && !dragging) { preview = n.id; render(); } });
    g.addEventListener('pointerleave', () => { if (!dragging) { preview = null; render(); } });
    g.addEventListener('pointerdown', e => startDrag(e, n));
  });

  function draw() {
    links.forEach(l => { if (l.el) { l.el.setAttribute('x1', l.s.x); l.el.setAttribute('y1', l.s.y); l.el.setAttribute('x2', l.t.x); l.el.setAttribute('y2', l.t.y); } });
    nodes.forEach(n => {
      if (n.kind === 'area') {
        // Area names sit at the middle of their skills, behind everything.
        const own = nodes.filter(m => m.area === n.id);
        n.el.setAttribute('x', own.reduce((t, m) => t + m.x, 0) / own.length);
        n.el.setAttribute('y', own.reduce((t, m) => t + m.y, 0) / own.length);
      } else n.el.setAttribute('transform', `translate(${n.x} ${n.y})`);
    });
  }
  let running = false;
  let touched = false; // refit once the layout settles, unless the reader already moved the view
  function loop() { tick(); draw(); if (alpha > .004 || dragging) requestAnimationFrame(loop); else { running = false; if (!touched) fit(); } }
  function reheat(a = .35) { alpha = Math.max(alpha, a); if (!running) { running = true; requestAnimationFrame(loop); } }

  // ---------- pan, zoom, drag ----------
  let view = { x: 0, y: 0, k: 1 };
  const placeLabels = () => nodes.forEach(n => { if (!n.label) return; if (n.kind === 'project') { n.label.setAttribute('x', 0); n.label.setAttribute('y', n.r / Math.pow(view.k, .6) + 15 / view.k); n.label.setAttribute('text-anchor', 'middle'); } else n.label.setAttribute('x', n.r / Math.pow(view.k, .6) + 5 / view.k); n.el.firstChild.setAttribute('r', n.r / Math.pow(view.k, .6)); });
  const applyView = () => { placeLabels(); zoomLayer.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.k})`); svg.style.setProperty('--k', view.k); document.querySelector('#zoomLabel').textContent = `${Math.round(view.k * 100)}%`; svg.classList.toggle('is-close', view.k >= 1.5); };
  const toGraph = (cx, cy) => { const r = svg.getBoundingClientRect(); return { x: (cx - r.left - view.x) / view.k, y: (cy - r.top - view.y) / view.k }; };
  function zoomAt(k, cx, cy) {
    const r = svg.getBoundingClientRect(); cx ??= r.left + r.width / 2; cy ??= r.top + r.height / 2;
    const p = toGraph(cx, cy); view.k = Math.max(.4, Math.min(3, k));
    view.x = cx - r.left - p.x * view.k; view.y = cy - r.top - p.y * view.k; applyView();
  }
  function fit() {
    const r = svg.getBoundingClientRect(), pad = 70;
    const xs = nodes.filter(n => n.kind !== 'area').map(n => n.x), ys = nodes.filter(n => n.kind !== 'area').map(n => n.y);
    const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad * 3.2, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
    view.k = Math.min(1.4, r.width / (x1 - x0), r.height / (y1 - y0));
    view.x = r.width / 2 - (x0 + x1) / 2 * view.k; view.y = r.height / 2 - (y0 + y1) / 2 * view.k; applyView();
  }
  function centerOn(n) {
    const r = svg.getBoundingClientRect(), k = Math.max(view.k, 1.2), from = { ...view }, to = { k, x: r.width / 2 - n.x * k, y: r.height / 2 - n.y * k };
    const t0 = performance.now();
    const step = now => { const t = Math.min(1, (now - t0) / 450), e = 1 - Math.pow(1 - t, 3); view = { k: from.k + (to.k - from.k) * e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }; applyView(); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  svg.addEventListener('wheel', e => { e.preventDefault(); touched = true; zoomAt(view.k * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
  let pan = null, moved = false;
  function startDrag(e, n) { e.stopPropagation(); dragging = n; moved = false; svg.setPointerCapture(e.pointerId); reheat(.3); }
  svg.addEventListener('pointerdown', e => { if (!dragging) { pan = { x: e.clientX - view.x, y: e.clientY - view.y }; moved = false; svg.setPointerCapture(e.pointerId); svg.classList.add('is-panning'); } });
  svg.addEventListener('pointermove', e => {
    if (dragging) { const p = toGraph(e.clientX, e.clientY); if (Math.hypot(p.x - dragging.x, p.y - dragging.y) > 2) moved = true; dragging.x = p.x; dragging.y = p.y; reheat(.3); }
    else if (pan) { view.x = e.clientX - pan.x; view.y = e.clientY - pan.y; moved = true; touched = true; applyView(); }
  });
  svg.addEventListener('pointerup', () => {
    if (dragging) { const n = dragging; dragging = null; if (!moved) toggle(n.id); }
    else if (pan) { pan = null; svg.classList.remove('is-panning'); if (!moved) clear(); }
  });
  document.querySelector('#zoomIn').addEventListener('click', () => zoomAt(view.k * 1.25));
  document.querySelector('#zoomOut').addEventListener('click', () => zoomAt(view.k / 1.25));
  document.querySelector('#fitMap').addEventListener('click', fit);

  // ---------- selection ----------
  let pinned = null, preview = null, areaFilter = null;
  function activeSet(id) {
    const s = new Set(); if (!id) return s;
    const n = byId.get(id); s.add(id);
    if (n.kind === 'area') { nodes.filter(m => m.area === id).forEach(m => { s.add(m.id); (m.projects || []).forEach(k => s.add('p:' + k)); }); return s; }
    neighbours.get(id).forEach(m => s.add(m));
    if (n.kind === 'topic') nodes.filter(m => m.parent === id).forEach(m => (m.projects || []).forEach(k => s.add('p:' + k)));
    return s;
  }
  function render() {
    const id = preview || pinned, active = activeSet(id);
    svg.classList.toggle('is-tracing', Boolean(id));
    nodes.forEach(n => {
      if (!n.el) return;
      n.el.classList.toggle('is-active', active.has(n.id));
      n.el.classList.toggle('is-focus', n.id === id);
      n.el.classList.toggle('is-pinned', n.id === pinned);
    });
    links.forEach(l => { if (l.el) l.el.classList.toggle('is-active', active.has(l.s.id) && active.has(l.t.id) && (l.s.id === id || l.t.id === id || byId.get(id)?.kind === 'area' || (byId.get(id)?.kind === 'topic' && l.s.parent === id))); });
    status.textContent = id ? `${id === pinned && !preview ? 'Selected' : 'Tracing'}: ${byId.get(id).title}` : 'All skills and projects';
    renderDetail(pinned); syncIndex(id, active);
  }
  function toggle(id) { pinned = pinned === id ? null : id; preview = null; render(); }
  function select(id, center = true) { pinned = id; preview = null; render(); const n = byId.get(id); if (center && n.kind !== 'area') centerOn(n); }
  function clear() { pinned = null; preview = null; render(); }
  document.querySelector('#clearMap').addEventListener('click', clear);
  document.querySelector('#closeDetail').addEventListener('click', clear);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });

  // ---------- detail panel ----------
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const jump = (n, label) => { const b = el('button', 'detail-jump'); b.type = 'button'; b.style.setProperty('--c', n.color); b.append(el('span', 'jump-dot' + (n.evidence === 'studied' ? ' is-open' : '')), el('span', null, label || n.title)); b.addEventListener('click', () => select(n.id)); return b; };
  let lastDetail;
  function renderDetail(id) {
    document.querySelector('#closeDetail').hidden = !id;
    document.querySelector('#detailPanel').hidden = false;
    if (lastDetail === id) return; lastDetail = id; detail.replaceChildren();
    if (!id) { detail.append(el('p', 'overview-hint', 'Select a point to see where it was used.')); return; }
    const n = byId.get(id);
    detail.append(el('p', 'detail-kind', n.kind === 'project' ? 'Project' : n.kind === 'skill' ? byId.get(n.area).title : n.kind === 'topic' ? `Topic · ${byId.get(n.area).title}` : 'Area'));
    detail.append(el('h2', null, n.title));
    if (n.kind === 'skill') {
      detail.append(el('p', `evidence-tag evidence-${n.evidence}`, EVIDENCE[n.evidence]));
      detail.append(el('p', 'detail-copy', n.source));
      if (n.scope) detail.append(el('p', 'scope-note', 'Scope: ' + n.scope));
      const used = (n.projects || []).map(k => byId.get('p:' + k)).filter(Boolean);
      if (used.length) { detail.append(el('h3', null, 'Used in')); const list = el('div', 'jump-list'); used.forEach(p => list.append(jump(p))); detail.append(list); }
      const topic = byId.get(n.parent);
      if (topic.kind === 'topic') { detail.append(el('h3', null, 'Topic')); const list = el('div', 'jump-list'); list.append(jump(topic)); detail.append(list); }
    } else if (n.kind === 'project') {
      detail.append(el('p', 'detail-copy', n.description));
      const a = el('a', 'detail-link', 'View project'); a.href = n.href; detail.append(a);
      const used = skills.filter(s => (s.projects || []).includes(n.key));
      detail.append(el('h3', null, 'Skills used'));
      const list = el('div', 'jump-list'); used.forEach(s => list.append(jump(s))); detail.append(list);
      if (n.image) { const img = document.createElement('img'); img.src = n.image; img.alt = n.alt; detail.append(img); }
    } else {
      detail.append(el('p', 'detail-copy', n.description));
      const under = nodes.filter(m => m.kind === 'skill' && (m.parent === id || (n.kind === 'area' && m.area === id)));
      const keys = [...new Set(under.flatMap(s => s.projects || []))];
      if (keys.length) { detail.append(el('h3', null, 'Projects')); const list = el('div', 'jump-list'); keys.forEach(k => list.append(jump(byId.get('p:' + k)))); detail.append(list); }
      detail.append(el('h3', null, 'Skills'));
      const list = el('div', 'jump-list'); under.forEach(s => list.append(jump(s))); detail.append(list);
    }
  }

  // ---------- index, search, area chips ----------
  const tree = document.querySelector('#indexTree'), search = document.querySelector('#skillSearch'), filters = document.querySelector('#areaFilters');
  const indexItems = new Map();
  function indexButton(n, count) {
    const b = el('button', `index-item index-${n.kind === 'project' ? 'topic' : n.kind}${n.evidence ? ' evidence-' + n.evidence : ''}`);
    b.type = 'button'; b.style.setProperty('--branch', n.color); b.dataset.node = n.id;
    if (n.kind === 'skill') b.append(el('span', 'node-dot'));
    b.append(el('span', 'index-label', n.title));
    if (count !== undefined) b.append(el('span', 'index-count', String(count)));
    b.addEventListener('click', () => (pinned === n.id ? clear() : select(n.id)));
    b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { preview = n.id; render(); } });
    b.addEventListener('pointerleave', () => { preview = null; render(); });
    indexItems.set(n.id, b); return b;
  }
  const projectGroup = el('div', 'index-group'); projectGroup.append(el('p', 'index-heading', 'Projects'));
  const plist = el('ul'); nodes.filter(n => n.kind === 'project').forEach(p => { const li = el('li'); li.append(indexButton(p, skills.filter(s => (s.projects || []).includes(p.key)).length)); plist.append(li); });
  projectGroup.append(plist); tree.append(projectGroup);
  areaIds.forEach(aid => {
    const area = byId.get(aid), group = el('div', 'index-group');
    group.append(indexButton(area, skills.filter(s => s.area === aid).length));
    const list = el('ul');
    nodes.filter(n => (n.kind === 'topic' && n.area === aid) || (n.kind === 'skill' && n.parent === aid)).forEach(child => {
      const li = el('li');
      if (child.kind === 'topic') {
        const kids = skills.filter(s => s.parent === child.id);
        li.append(indexButton(child, kids.length));
        const sub = el('ul'); kids.forEach(s => { const sl = el('li'); sl.append(indexButton(s)); sub.append(sl); }); li.append(sub);
      } else li.append(indexButton(child));
      list.append(li);
    });
    group.append(list); tree.append(group);
    const chip = el('button', 'area-chip', area.title); chip.type = 'button'; chip.dataset.node = aid; chip.style.setProperty('--branch', area.color);
    chip.addEventListener('click', () => (pinned === aid ? clear() : select(aid, false))); filters.append(chip);
  });
  const allChip = el('button', 'area-chip', 'All'); allChip.type = 'button'; allChip.dataset.node = ''; allChip.addEventListener('click', clear); filters.prepend(allChip);
  function syncIndex(id, active) {
    indexItems.forEach((b, key) => { b.classList.toggle('is-active', Boolean(id) && active.has(key)); b.setAttribute('aria-pressed', String(pinned === key)); });
    filters.querySelectorAll('.area-chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.node ? pinned === c.dataset.node : !pinned)));
  }
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase(), hit = new Set();
    if (q) nodes.forEach(n => { if (n.kind !== 'area' && [n.title, n.source || '', n.description || ''].join(' ').toLowerCase().includes(q)) hit.add(n.id); });
    svg.classList.toggle('is-searching', Boolean(q));
    nodes.forEach(n => n.el?.classList.toggle('is-match', hit.has(n.id)));
    indexItems.forEach((b, key) => { const li = b.closest('li'); if (li) li.hidden = Boolean(q) && !hit.has(key) && !li.querySelector('ul button') ; });
    if (q) indexItems.forEach((b, key) => { const li = b.closest('li'); if (li && li.querySelector('ul')) li.hidden = ![key, ...[...li.querySelectorAll('ul button')].map(x => x.dataset.node)].some(k => hit.has(k)); });
    const matched = [...hit].length;
    status.textContent = q ? `${matched} match${matched === 1 ? '' : 'es'} for “${search.value.trim()}”` : 'All skills and projects';
  });
  search.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const first = nodes.find(n => n.el?.classList.contains('is-match')); if (first) select(first.id); });

  const used = skills.filter(s => s.evidence !== 'studied').length;
  document.querySelector('#mapCount').textContent = `${skills.length} skills · ${Object.keys(projects).length} projects · ${skills.length - used} studied only`;
  draw(); fit(); render(); reheat(.08);
  window.addEventListener('resize', fit);
})();

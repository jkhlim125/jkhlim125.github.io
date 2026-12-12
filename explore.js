(() => {
  const { projects, branches } = window.PORTFOLIO_TOPICS;
  const MAP_SIZE = 1400, C = MAP_SIZE / 2;
  const R = { area: 120, topic: 245, skill2: 255, skill3: 450 };
  const GAP = 2.2; // empty leaf slots between areas
  const point = (angle, radius) => ({ x: C + Math.cos(angle * Math.PI / 180) * radius, y: C + Math.sin(angle * Math.PI / 180) * radius });
  const EVIDENCE = { project: 'Used in a project', lab: 'Course lab', studied: 'Studied' };

  // Build the tree, then give every leaf one equal angular slot (radial tree layout).
  const nodes = [{ id: 'root', title: 'Kiheon Lim', kind: 'root', depth: 0, x: C, y: C, color: '#252A30' }];
  const leaves = [];
  branches.forEach(branch => {
    nodes.push({ ...branch, kind: 'area', depth: 1, parent: 'root' });
    branch.items.forEach(item => {
      if (item.children) {
        nodes.push({ ...item, kind: 'topic', depth: 2, parent: branch.id, color: branch.color });
        item.children.forEach(child => { const n = { ...child, kind: 'skill', depth: 3, parent: item.id, color: branch.color }; nodes.push(n); leaves.push(n); });
      } else {
        const n = { ...item, kind: 'skill', depth: 2, parent: branch.id, color: branch.color }; nodes.push(n); leaves.push(n);
      }
    });
  });
  const byId = new Map(nodes.map(n => [n.id, n]));
  nodes.forEach(n => { n.color = n.color || byId.get(n.parent)?.color; });
  const step = 360 / (leaves.length + GAP * branches.length);
  let cursor = -90 + GAP * step / 2, lastArea = null;
  leaves.forEach(leaf => {
    let area = leaf; while (area.kind !== 'area') area = byId.get(area.parent);
    if (lastArea && area !== lastArea) cursor += GAP * step;
    lastArea = area; leaf.angle = cursor + step / 2; cursor += step;
  });
  const childrenOf = id => nodes.filter(n => n.parent === id);
  const leafAngles = n => n.kind === 'skill' ? [n.angle] : childrenOf(n.id).flatMap(leafAngles);
  nodes.forEach(n => {
    if (n.kind === 'root') return;
    if (n.angle === undefined) { const a = leafAngles(n); n.angle = (Math.min(...a) + Math.max(...a)) / 2; }
    const radius = n.kind === 'area' ? R.area : n.kind === 'topic' ? R.topic : n.depth === 2 ? R.skill2 : R.skill3;
    n.radius = radius; Object.assign(n, point(n.angle, radius));
  });

  const stage = document.querySelector('#atlasStage'), nodeLayer = document.querySelector('#atlasNodes');
  const edges = document.querySelector('#atlasEdges'), detail = document.querySelector('#atlasDetail');
  const status = document.querySelector('#selectionStatus'), viewport = document.querySelector('#atlasViewport'), space = document.querySelector('#atlasSpace');
  edges.setAttribute('viewBox', `0 0 ${MAP_SIZE} ${MAP_SIZE}`);
  const ns = 'http://www.w3.org/2000/svg';
  const svgElement = (name, attrs) => { const el = document.createElementNS(ns, name); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); return el; };
  let pinned = null, preview = null, focused = null, lastDetail = null;

  const descendants = id => nodes.filter(n => { let c = n; while (c) { if (c.id === id) return true; c = byId.get(c.parent); } return false; });
  const skillsUnder = id => descendants(id).filter(n => n.kind === 'skill');
  function activeNodes(id) {
    const active = new Set(); if (!id) return active;
    descendants(id).forEach(target => { let n = target; while (n) { active.add(n.id); n = byId.get(n.parent); } });
    return active;
  }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function renderDetail(id) {
    const panel = document.querySelector('#detailPanel'), wide = window.matchMedia('(min-width: 1100px)').matches;
    const none = !id || id === 'root';
    panel.hidden = none && !wide;
    document.querySelector('#closeDetail').hidden = none;
    const key = none ? (wide ? 'overview' : null) : id;
    if (lastDetail === key) return; lastDetail = key; detail.replaceChildren();
    if (none) { if (wide) renderOverview(); return; }
    const s = byId.get(id);
    detail.append(el('h2', null, s.title));
    let keys;
    if (s.kind === 'skill') {
      detail.append(el('p', `evidence-tag evidence-${s.evidence}`, EVIDENCE[s.evidence]));
      detail.append(el('p', 'detail-copy', s.source));
      if (s.scope) detail.append(el('p', 'scope-note', 'Scope: ' + s.scope));
      keys = s.projects || [];
    } else {
      detail.append(el('p', 'detail-copy', s.description));
      const under = skillsUnder(id), count = k => under.filter(n => n.evidence === k).length;
      const parts = [['project', 'used in projects'], ['lab', 'from a course lab'], ['studied', 'studied']].filter(([k]) => count(k)).map(([k, label]) => `${count(k)} ${label}`);
      detail.append(el('p', 'work-modes', parts.join(' · ')));
      keys = [...new Set(under.flatMap(n => n.projects || []))];
    }
    if (keys.length) {
      detail.append(el('h3', null, 'Project evidence'));
      const list = el('ul');
      keys.forEach(key => {
        const project = projects[key]; if (!project) return;
        const li = el('li'), a = el('a', null, project.title + ' · view project'); a.href = project.href;
        li.append(a, el('p', null, project.description)); list.append(li);
      });
      detail.append(list);
      const illustrated = keys.map(k => projects[k]).find(p => p?.image);
      if (illustrated) { const img = document.createElement('img'); img.src = illustrated.image; img.alt = illustrated.alt; detail.append(img); }
    }
  }

  function renderOverview() {
    detail.append(el('h2', null, 'Four areas'));
    const list = el('ul', 'overview-list');
    nodes.filter(n => n.kind === 'area').forEach(a => {
      const under = skillsUnder(a.id), used = under.filter(n => n.evidence !== 'studied').length;
      const li = el('li'), b = el('button', null, a.title); b.type = 'button';
      b.addEventListener('click', () => { toggle(a.id); a.element.focus(); });
      li.append(b, el('p', null, `${under.length} skills, ${used} used in projects or labs`));
      list.append(li);
    });
    detail.append(list, el('p', 'overview-hint', 'Select an area or a point on the map to see the supporting projects.'));
  }
  window.matchMedia('(min-width: 1100px)').addEventListener('change', () => { lastDetail = undefined; renderDetail(pinned); });

  function render() {
    const id = preview || focused || pinned, active = activeNodes(id);
    stage.classList.toggle('is-tracing', Boolean(id));
    nodes.forEach(n => {
      n.element.classList.toggle('is-active', active.has(n.id));
      n.element.classList.toggle('is-preview-label', n.id === id && n.kind !== 'root');
      n.element.setAttribute('aria-pressed', String(pinned === n.id));
      if (n.edge) n.edge.classList.toggle('is-active', active.has(n.id) && active.has(n.parent));
    });
    status.textContent = id ? `${id === pinned && !preview && !focused ? 'Selected' : 'Tracing'}: ${byId.get(id).title}` : 'All skills';
    renderDetail(pinned);
    syncIndex(id, active);
  }
  function toggle(id) {
    pinned = pinned === id ? null : id; preview = null; focused = null; render();
    if (pinned && pinned !== 'root' && window.innerWidth <= 620) document.querySelector('#detailPanel').scrollIntoView({ block: 'nearest' });
  }

  function addNode(n) {
    const button = el('button', `atlas-node node-${n.kind}${n.evidence ? ' evidence-' + n.evidence : ''}${n.kind === 'skill' ? ' depth-' + n.depth : ''}`);
    button.type = 'button';
    button.style.left = `${n.x}px`; button.style.top = `${n.y}px`; button.style.setProperty('--branch', n.color);
    button.append(el('span', 'node-dot'), el('span', 'node-label', n.title));
    if (['topic', 'skill'].includes(n.kind)) {
      const left = Math.cos(n.angle * Math.PI / 180) < 0;
      button.classList.toggle('label-left', left);
      const rotation = left ? n.angle + 180 : n.angle;
      button.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
      button.style.setProperty('--label-counter-rotation', `${-rotation}deg`);
    }
    if (n.kind === 'area') {
      // Place the area name beside its dot, on the side facing away from the centre.
      const cos = Math.cos(n.angle * Math.PI / 180), sin = Math.sin(n.angle * Math.PI / 180);
      button.classList.add(Math.abs(cos) > .35 ? (cos > 0 ? 'area-right' : 'area-left') : (sin > 0 ? 'area-below' : 'area-above'));
    }
    button.dataset.node = n.id; button.setAttribute('aria-pressed', 'false');
    const route = []; let a = byId.get(n.parent);
    while (a && a.kind !== 'root') { route.unshift(a.title); a = byId.get(a.parent); }
    const kind = n.kind === 'root' ? 'all skills' : n.kind === 'skill' ? EVIDENCE[n.evidence].toLowerCase() : n.kind === 'area' ? 'area' : 'topic';
    button.setAttribute('aria-label', `${n.title}, ${kind}${route.length ? ', in ' + route.join(', ') : ''}. Select to see evidence.`);
    button.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { preview = n.id; render(); } });
    button.addEventListener('pointerleave', () => { preview = null; render(); });
    button.addEventListener('focus', () => { focused = n.id; render(); });
    button.addEventListener('blur', () => { focused = null; render(); });
    button.addEventListener('click', () => toggle(n.id)); nodeLayer.append(button); n.element = button;
  }

  // Straight spokes from parent to child, as in a radial tree.
  const treeEdges = [];
  nodes.forEach(n => {
    if (!n.parent) return;
    const p = byId.get(n.parent);
    const d = `M ${p.x} ${p.y} L ${n.x} ${n.y}`;
    const edge = svgElement('path', { d, class: 'atlas-edge', 'data-to': n.id }); edge.style.setProperty('--branch', n.color);
    edges.append(edge); n.edge = edge; treeEdges.push(edge);
  });
  treeEdges.forEach(edge => {
    const hit = svgElement('path', { d: edge.getAttribute('d'), class: 'edge-hit' });
    hit.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { preview = edge.getAttribute('data-to'); render(); } });
    hit.addEventListener('pointerleave', () => { preview = null; render(); });
    hit.addEventListener('click', () => toggle(edge.getAttribute('data-to'))); edges.append(hit);
  });
  nodes.forEach(addNode);

  const total = leaves.length, used = leaves.filter(n => n.evidence !== 'studied').length;
  document.querySelector('#mapCount').textContent = `${total} skills · ${used} used in projects or labs · ${total - used} studied`;

  function clear() { pinned = null; preview = null; focused = null; render(); }
  document.querySelector('#clearMap').addEventListener('click', clear);
  document.querySelector('#closeDetail').addEventListener('click', () => { const previous = pinned; clear(); byId.get(previous)?.element.focus(); focused = null; render(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });

  let scale = 1, fitted = true;
  function setScale(next, center = false) {
    const old = scale; scale = Math.max(.22, Math.min(1.6, next));
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) / old, y = (viewport.scrollTop + viewport.clientHeight / 2) / old;
    stage.style.transform = `scale(${scale})`; stage.style.setProperty('--label-focus-scale', String(Math.min(3.2, Math.max(1.3, 1.15 / scale))));
    space.style.width = `${MAP_SIZE * scale}px`; space.style.height = `${MAP_SIZE * scale}px`;
    document.querySelector('#zoomLabel').textContent = `${Math.round(scale * 100)}%`;
    document.querySelector('#zoomOut').disabled = scale <= .22; document.querySelector('#zoomIn').disabled = scale >= 1.6;
    viewport.scrollLeft = (center ? C : x) * scale - viewport.clientWidth / 2;
    viewport.scrollTop = (center ? C : y) * scale - viewport.clientHeight / 2;
  }
  // Fit to the drawn extent (outer labels end well inside the square canvas corners).
  const EXTENT = 2 * (R.skill3 + 215);
  function fit() { fitted = true; setScale(Math.min(1, viewport.clientWidth / EXTENT, viewport.clientHeight / EXTENT), true); }
  document.querySelector('#zoomIn').addEventListener('click', () => { fitted = false; setScale(scale + .15); });
  document.querySelector('#zoomOut').addEventListener('click', () => { fitted = false; setScale(scale - .15); });
  document.querySelector('#fitMap').addEventListener('click', fit);
  window.addEventListener('resize', () => { if (fitted) fit(); });
  nodeLayer.addEventListener('focusin', e => { if (e.target.matches('.atlas-node')) e.target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' }); });

  // Older deep links (?topic=...) from project pages and earlier map versions.
  const legacy = { compression: 'lut-nn', signals: 'rf', radioml: 'rf', cifar: 'lut-nn', models: 'ml', digital: 'hardware', evidence: 'diagnosis', 'model-diagnosis': 'diagnosis', 'rtl-checks': 'verification', 'cycle-trace': 'trace-export', 'systolic-dataflow': 'systolic-array', 'ic-workflow': 'ic-circuits', 'design-decisions': 'design-space', 'weight-sensitivity': 'weight-sweep', classification: 'training' };
  const query = new URLSearchParams(location.search).get('topic'), requested = legacy[query] || query;
  if (byId.has(requested)) pinned = requested;

  // ---------- index, search and area filters ----------
  const tree = document.querySelector('#indexTree'), search = document.querySelector('#skillSearch'), filters = document.querySelector('#areaFilters');
  const indexItems = new Map();
  function indexButton(n, count) {
    const b = el('button', `index-item index-${n.kind}${n.evidence ? ' evidence-' + n.evidence : ''}`);
    b.type = 'button'; b.style.setProperty('--branch', n.color); b.dataset.node = n.id;
    if (n.kind === 'skill') b.append(el('span', 'node-dot'));
    b.append(el('span', 'index-label', n.title));
    if (count !== undefined) b.append(el('span', 'index-count', String(count)));
    b.addEventListener('click', () => { toggle(n.id); if (pinned) centerOn(n); });
    b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { preview = n.id; render(); } });
    b.addEventListener('pointerleave', () => { preview = null; render(); });
    indexItems.set(n.id, b);
    return b;
  }
  nodes.filter(n => n.kind === 'area').forEach(area => {
    const group = el('div', 'index-group');
    group.append(indexButton(area, skillsUnder(area.id).length));
    const list = el('ul');
    childrenOf(area.id).forEach(child => {
      const li = el('li');
      if (child.kind === 'topic') {
        li.append(indexButton(child, skillsUnder(child.id).length));
        const sub = el('ul');
        childrenOf(child.id).forEach(s => { const sl = el('li'); sl.append(indexButton(s)); sub.append(sl); });
        li.append(sub);
      } else li.append(indexButton(child));
      list.append(li);
    });
    group.append(list); tree.append(group);
    const chip = el('button', 'area-chip', area.title); chip.type = 'button'; chip.dataset.node = area.id; chip.style.setProperty('--branch', area.color);
    chip.addEventListener('click', () => toggle(area.id));
    filters.append(chip);
  });
  const allChip = el('button', 'area-chip', 'All'); allChip.type = 'button'; allChip.dataset.node = '';
  allChip.addEventListener('click', clear); filters.prepend(allChip);

  function centerOn(n) { viewport.scrollTo({ left: n.x * scale - viewport.clientWidth / 2, top: n.y * scale - viewport.clientHeight / 2, behavior: 'smooth' }); }
  function syncIndex(id, active) {
    indexItems.forEach((b, key) => {
      b.classList.toggle('is-active', Boolean(id) && active.has(key));
      b.setAttribute('aria-pressed', String(pinned === key));
    });
    filters.querySelectorAll('.area-chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.node ? pinned === c.dataset.node : !pinned)));
  }

  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    const hit = new Set();
    if (q) nodes.forEach(n => { if (n.kind !== 'root' && [n.title, n.source || '', n.description || ''].join(' ').toLowerCase().includes(q)) { let c = n; while (c) { hit.add(c.id); c = byId.get(c.parent); } } });
    stage.classList.toggle('is-searching', Boolean(q));
    nodes.forEach(n => n.element.classList.toggle('is-match', hit.has(n.id)));
    indexItems.forEach((b, key) => { b.closest('li, .index-group').hidden = Boolean(q) && !hit.has(key); });
    const matched = nodes.filter(n => n.kind === 'skill' && hit.has(n.id)).length;
    status.textContent = q ? `${matched} skill${matched === 1 ? '' : 's'} match “${search.value.trim()}”` : 'All skills';
  });
  search.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const first = nodes.find(n => n.kind === 'skill' && n.element.classList.contains('is-match'));
    if (first) { pinned = null; toggle(first.id); centerOn(first); }
  });
  if (window.matchMedia('(max-width: 1099px)').matches) document.querySelector('#indexDetails').open = false;

  render(); fit();
})();

// Explore page: the skill graph with an index, search, area chips and a detail panel.
(() => {
  const EVIDENCE = { project: 'Used in a project', lab: 'Course lab', work: 'Internship', exercise: 'Job simulation', studied: 'Studied' };
  const HUB_KIND = { course: 'Course', work: 'Internship', exercise: 'Job simulation' };
  const detail = document.querySelector('#atlasDetail'), status = document.querySelector('#selectionStatus');
  let pinned = null, preview = null, zoom = 1;
  const G = window.SkillGraph(document.querySelector('#graph'), {
    interactive: true,
    onHover: id => { preview = id; render(); },
    onClick: id => (id ? toggle(id) : clear()),
    onZoom: k => { zoom = k; document.querySelector('#zoomLabel').textContent = `${Math.round(k * 100)}%`; }
  });
  const { byId, skills, projectNodes, hub, skillsOf } = G;
  const courses = G.nodes.filter(n => n.kind === 'course');
  const hubsOf = s => [...(s.projects || []).map(k => 'p:' + k), ...(s.sources || []).map(k => 's:' + k)].map(id => byId.get(id)).filter(Boolean);
  const title = n => n.label || n.title;

  function render() {
    const id = preview || pinned, active = G.highlight(id, pinned);
    status.textContent = id ? `${id === pinned && !preview ? 'Selected' : 'Tracing'}: ${title(byId.get(id))}` : 'All skills and projects';
    renderDetail(pinned); syncIndex(id, active);
  }
  function toggle(id) { pinned = pinned === id ? null : id; preview = null; render(); }
  function select(id, center = true) { pinned = id; preview = null; render(); if (center && byId.get(id).kind !== 'area') G.centerOn(id); }
  function clear() { pinned = null; preview = null; render(); }
  document.querySelector('#clearMap').addEventListener('click', clear);
  document.querySelector('#closeDetail').addEventListener('click', clear);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });
  document.querySelector('#zoomIn').addEventListener('click', () => G.zoomAt(zoom * 1.25));
  document.querySelector('#zoomOut').addEventListener('click', () => G.zoomAt(zoom / 1.25));
  document.querySelector('#fitMap').addEventListener('click', () => G.fit());

  // ---------- detail panel ----------
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const jump = n => {
    const b = el('button', 'detail-jump'); b.type = 'button'; b.style.setProperty('--c', n.color);
    b.append(el('span', `jump-dot${n.evidence === 'studied' ? ' is-open' : ''}${n.kind === 'course' ? ' is-lab' : ''}`), el('span', null, title(n)));
    b.addEventListener('click', () => select(n.id)); return b;
  };
  const group = (heading, list) => { if (!list.length) return; detail.append(el('h3', null, heading)); const box = el('div', 'jump-list'); list.forEach(n => box.append(jump(n))); detail.append(box); };
  let lastDetail;
  function renderDetail(id) {
    document.querySelector('#closeDetail').hidden = !id;
    document.querySelector('#detailPanel').hidden = false;
    if (lastDetail === id) return; lastDetail = id; detail.replaceChildren();
    if (!id) { detail.append(el('p', 'overview-hint', 'Select a point to see where it was used.')); return; }
    const n = byId.get(id);
    const kind = n.sourceKind ? HUB_KIND[n.sourceKind] : { project: 'Project', area: 'Area' }[n.kind] || (n.kind === 'topic' ? `Topic · ${byId.get(n.area).title}` : byId.get(n.area).title);
    detail.append(el('p', 'detail-kind', kind), el('h2', null, title(n)));
    if (n.kind === 'skill') {
      detail.append(el('p', `evidence-tag evidence-${n.evidence}`, EVIDENCE[n.evidence]), el('p', 'detail-copy', n.source));
      if (n.scope) detail.append(el('p', 'scope-note', 'Scope: ' + n.scope));
      group(n.evidence === 'studied' ? 'Studied in' : 'Used in', hubsOf(n));
      const topic = byId.get(n.parent); if (topic.kind === 'topic') group('Topic', [topic]);
    } else if (hub(n)) {
      if (n.name && n.name !== n.title) detail.append(el('p', 'detail-name', n.name));
      if (n.description) detail.append(el('p', 'detail-copy', n.description));
      if (n.href) { const a = el('a', 'detail-link', 'View project'); a.href = n.href; detail.append(a); }
      if (n.kind === 'course') group('Skills', skillsOf(id, ['course']));
      else { group('Used', skillsOf(id, ['used'])); group('Studied for this project', skillsOf(id, ['studied'])); }
      if (n.image) { const img = document.createElement('img'); img.src = n.image; img.alt = n.alt; detail.append(img); }
    } else {
      detail.append(el('p', 'detail-copy', n.description));
      const under = skills.filter(s => s.parent === id || (n.kind === 'area' && s.area === id));
      group('Experience', [...new Set(under.flatMap(hubsOf))]);
      group('Skills', under);
    }
  }

  // ---------- index (collapsible), search, area chips ----------
  const tree = document.querySelector('#indexTree'), search = document.querySelector('#skillSearch'), filters = document.querySelector('#areaFilters');
  const indexItems = new Map();
  function indexButton(n) {
    const b = el('button', `index-item index-${hub(n) ? 'topic' : n.kind}${n.evidence ? ' evidence-' + n.evidence : ''}`);
    b.type = 'button'; b.style.setProperty('--branch', n.color); b.dataset.node = n.id;
    if (n.kind === 'skill') b.append(el('span', 'node-dot'));
    b.append(el('span', 'index-label', title(n)));
    b.addEventListener('click', () => (pinned === n.id ? clear() : select(n.id)));
    b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { preview = n.id; render(); } });
    b.addEventListener('pointerleave', () => { preview = null; render(); });
    indexItems.set(n.id, b); return b;
  }
  [['Experience', projectNodes], ['Courses', courses]].forEach(([heading, list]) => {
    if (!list.length) return;
    const box = el('div', 'index-group'); box.append(el('p', 'index-heading', heading));
    const ul = el('ul'); list.forEach(p => { const li = el('li'); li.append(indexButton(p)); ul.append(li); });
    box.append(ul); tree.append(box);
  });
  window.PORTFOLIO_TOPICS.branches.forEach(b => {
    const area = byId.get(b.id), box = el('div', 'index-group'); box.append(indexButton(area));
    const list = el('ul');
    G.nodes.filter(n => (n.kind === 'topic' && n.area === b.id) || (n.kind === 'skill' && n.parent === b.id)).forEach(child => {
      const li = el('li'); li.append(indexButton(child));
      if (child.kind === 'topic') { const sub = el('ul'); skills.filter(s => s.parent === child.id).forEach(s => { const sl = el('li'); sl.append(indexButton(s)); sub.append(sl); }); li.append(sub); }
      list.append(li);
    });
    box.append(list); tree.append(box);
    const chip = el('button', 'area-chip', b.title); chip.type = 'button'; chip.dataset.node = b.id; chip.style.setProperty('--branch', b.color);
    chip.addEventListener('click', () => (pinned === b.id ? clear() : select(b.id, false))); filters.append(chip);
  });
  const allChip = el('button', 'area-chip', 'All'); allChip.type = 'button'; allChip.dataset.node = ''; allChip.addEventListener('click', clear); filters.prepend(allChip);
  function syncIndex(id, active) {
    indexItems.forEach((b, key) => { b.classList.toggle('is-active', Boolean(id) && active.has(key)); b.setAttribute('aria-pressed', String(pinned === key)); });
    filters.querySelectorAll('.area-chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.node ? pinned === c.dataset.node : !pinned)));
  }
  // Index toggle: hides the column and gives the graph the room.
  const layout = document.querySelector('.explore-layout'), indexToggle = document.querySelector('#indexToggle');
  const setIndex = open => { layout.classList.toggle('index-closed', !open); indexToggle.setAttribute('aria-expanded', String(open)); indexToggle.textContent = open ? 'Hide index' : 'Show index'; requestAnimationFrame(() => G.fit()); };
  indexToggle.addEventListener('click', () => setIndex(layout.classList.contains('index-closed')));
  setIndex(true);

  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase(), hit = new Set();
    if (q) G.nodes.forEach(n => { if (n.kind !== 'area' && [title(n), n.source || '', n.description || ''].join(' ').toLowerCase().includes(q)) hit.add(n.id); });
    G.mark(q ? hit : null);
    tree.querySelectorAll('li').forEach(li => { li.hidden = Boolean(q) && ![...li.querySelectorAll('button')].some(b => hit.has(b.dataset.node)); });
    status.textContent = q ? `${hit.size} match${hit.size === 1 ? '' : 'es'} for “${search.value.trim()}”` : 'All skills and projects';
  });
  search.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const first = G.nodes.find(n => n.el?.classList.contains('is-match')); if (first) select(first.id); });

  render();
})();

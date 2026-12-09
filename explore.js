(() => {
  const { projects, branches, tools } = window.PORTFOLIO_TOPICS;
  const MAP_WIDTH = 1500, MAP_HEIGHT = 1400, MAP_CENTER_X = 750, MAP_CENTER_Y = 700;
  const point = (angle, radius) => ({ x: MAP_CENTER_X + Math.cos(angle * Math.PI / 180) * radius, y: MAP_CENTER_Y + Math.sin(angle * Math.PI / 180) * radius });
  const nodes = [{ id: 'root', title: 'Kiheon Lim', kind: 'root', x: MAP_CENTER_X, y: MAP_CENTER_Y, color: '#252A30' }];
  const branchCenters = [-90, 30, 150];
  branches.forEach((branch, index) => {
    const center = branchCenters[index], sectorStart = center - 50;
    const leaves = branch.topics.reduce((sum, topic) => sum + Math.max(1, (topic.children || []).length), 0);
    const step = 100 / leaves;
    nodes.push({ ...branch, angle: center, kind: 'area', parent: 'root', color: branch.color, ...point(center, 135) });
    let cursor = sectorStart;
    branch.topics.forEach(topic => {
      const count = Math.max(1, (topic.children || []).length), angle = cursor + step * count / 2;
      nodes.push({ ...topic, angle, kind: 'topic', parent: branch.id, color: branch.color, ...point(angle, 275) });
      (topic.children || []).forEach((child, i) => {
        const childAngle = cursor + step * (i + .5);
        nodes.push({ ...child, angle: childAngle, kind: 'detail', parent: topic.id, color: branch.color, ...point(childAngle, 425) });
      });
      cursor += step * count;
    });
  });
  // Tool satellites occupy their own outer ring and keep their identity separate from fields.
  tools.forEach((tool, i) => {
    const angle = -165 + i * 60;
    nodes.push({ ...tool, angle, kind: 'tool', color: '#A65B37', ...point(angle, 565) });
  });
  const byId = new Map(nodes.map(n => [n.id, n]));
  const stage = document.querySelector('#atlasStage'), nodeLayer = document.querySelector('#atlasNodes');
  const edges = document.querySelector('#atlasEdges'), detail = document.querySelector('#atlasDetail');
  const status = document.querySelector('#selectionStatus'), viewport = document.querySelector('#atlasViewport'), space = document.querySelector('#atlasSpace');
  const ns = 'http://www.w3.org/2000/svg';
  const svgElement = (name, attrs) => { const el = document.createElementNS(ns, name); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); return el; };
  let pinned = null, preview = null, focused = null, lastDetail = null;
  const descendants = id => nodes.filter(n => {
    let current = n;
    while (current) { if (current.id === id) return true; current = byId.get(current.parent); }
    return false;
  });
  function activeNodes(id) {
    const active = new Set(); if (!id) return active;
    const selected = byId.get(id);
    if (selected.kind === 'tool') {
      selected.links.forEach(link => { let n = byId.get(link); while (n) { active.add(n.id); n = byId.get(n.parent); } });
      active.add(selected.id); return active;
    }
    descendants(id).forEach(target => { let n = target; while (n) { active.add(n.id); n = byId.get(n.parent); } });
    tools.forEach(tool => {
      if (tool.links.some(link => active.has(link))) {
        active.add(tool.id);
        tool.links.filter(link => active.has(link)).forEach(link => { let n = byId.get(link); while (n) { active.add(n.id); n = byId.get(n.parent); } });
      }
    });
    return active;
  }
  function addLink(container, project) {
    const a = document.createElement('a'); a.href = project.href;
    a.textContent = project.title + (project.href.startsWith('https:') ? ' · existing page' : ' · view project');
    if (project.href.startsWith('https:')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    container.append(a);
  }
  function renderDetail(id) {
    const panel = document.querySelector('#detailPanel'); panel.hidden = !id || id === 'root';
    if (lastDetail === id) return; lastDetail = id; detail.replaceChildren();
    if (!id || id === 'root') return;
    const selected = byId.get(id), h = document.createElement('h2'); h.textContent = selected.title; detail.append(h);
    const p = document.createElement('p'); p.className = 'detail-copy'; p.textContent = selected.description; detail.append(p);
    if (selected.modes?.length) { const modes = document.createElement('p'); modes.className = 'work-modes'; modes.textContent = selected.modes.join(' · '); detail.append(modes); }
    if (selected.limits || selected.scope) { const limit = document.createElement('p'); limit.className = 'scope-note'; limit.textContent = 'Scope: ' + (selected.limits || selected.scope); detail.append(limit); }
    const relatedTopics = selected.kind === 'tool' ? selected.links.map(key => byId.get(key)).filter(Boolean) : [];
    if (selected.kind === 'tool' && relatedTopics.length) {
      const heading = document.createElement('h3'); heading.textContent = 'Supported work'; detail.append(heading);
      const list = document.createElement('ul'); relatedTopics.forEach(topic => { const li = document.createElement('li'); li.textContent = topic.title; const copy = document.createElement('p'); copy.textContent = topic.description; li.append(copy); list.append(li); }); detail.append(list);
    }
    const keys = [...new Set((selected.kind === 'tool' ? selected.projects : descendants(selected.id).flatMap(n => n.projects || [])).filter(Boolean))];
    const label = document.createElement('h3'); label.textContent = 'Project evidence'; detail.append(label);
    const list = document.createElement('ul'); keys.forEach(key => {
      const project = projects[key]; if (!project) return;
      const li = document.createElement('li'); addLink(li, project); const description = document.createElement('p'); description.textContent = project.description; li.append(description); list.append(li);
    }); detail.append(list);
    const illustrated = keys.map(k => projects[k]).find(project => project?.image);
    if (illustrated) { const img = document.createElement('img'); img.src = illustrated.image; img.alt = illustrated.alt; detail.append(img); }
  }
  function render() {
    const id = preview || focused || pinned, active = activeNodes(id);
    stage.classList.toggle('is-tracing', Boolean(id));
    nodes.forEach(n => {
      n.element.classList.toggle('is-active', active.has(n.id));
      n.element.classList.toggle('is-preview-label', n.id === id && n.kind !== 'root');
      n.element.setAttribute('aria-pressed', String(pinned === n.id));
      if (n.edge) n.edge.classList.toggle('is-active', active.has(n.id) && active.has(n.parent));
    });
    tools.forEach(tool => tool.edges.forEach(edge => edge.classList.toggle('is-active', active.has(tool.id) && active.has(edge.dataset.to))));
    status.textContent = id ? `${id === pinned && !preview && !focused ? 'Selected' : 'Tracing'}: ${byId.get(id).title}` : 'All connections';
    renderDetail(pinned);
  }
  function toggle(id) {
    pinned = pinned === id ? null : id; preview = null; focused = null; render();
    if (pinned && pinned !== 'root' && window.innerWidth <= 620) document.querySelector('#detailPanel').scrollIntoView({ block: 'nearest' });
  }
  function addNode(n) {
    const button = document.createElement('button'); button.type = 'button'; button.className = `atlas-node node-${n.kind}`;
    button.style.left = `${n.x}px`; button.style.top = `${n.y}px`; button.style.setProperty('--branch', n.color);
    const dot = document.createElement('span'); dot.className = 'node-dot'; button.append(dot);
    const label = document.createElement('span'); label.className = 'node-label'; label.textContent = n.title; button.append(label);
    if (!['root', 'area'].includes(n.kind)) {
      const left = Math.cos(n.angle * Math.PI / 180) < 0;
      button.classList.toggle('label-left', left);
      const rotation = left ? n.angle + 180 : n.angle;
      button.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
      button.style.setProperty('--label-counter-rotation', `${-rotation}deg`);
    }
    button.dataset.node = n.id; button.setAttribute('aria-pressed', 'false');
    const route = []; let ancestor = byId.get(n.parent);
    while (ancestor && ancestor.kind !== 'root') { route.unshift(ancestor.title); ancestor = byId.get(ancestor.parent); }
    button.setAttribute('aria-label', `${n.title}, ${n.kind === 'root' ? 'all work' : n.kind}${route.length ? ', via ' + route.join(', ') : ''}. Select to keep its connections highlighted.`);
    button.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { preview = n.id; render(); } });
    button.addEventListener('pointerleave', () => { preview = null; render(); });
    button.addEventListener('focus', () => { focused = n.id; render(); });
    button.addEventListener('blur', () => { focused = null; render(); });
    button.addEventListener('click', () => toggle(n.id)); nodeLayer.append(button); n.element = button;
  }
  const treeEdges = [];
  nodes.forEach(n => {
    if (n.parent) {
      const parent = byId.get(n.parent), control = point(n.angle, n.kind === 'area' ? 68 : n.kind === 'topic' ? 205 : 350);
      const d = `M ${parent.x} ${parent.y} Q ${control.x} ${control.y} ${n.x} ${n.y}`;
      const edge = svgElement('path', { d, class: 'atlas-edge', 'data-to': n.id }); edge.style.setProperty('--branch', n.color); edges.append(edge); n.edge = edge; treeEdges.push(edge);
    }
  });
  const toolEdgePaths = [];
  tools.forEach(tool => {
    tool.edges = [];
    tool.links.forEach(link => {
      const target = byId.get(link), start = point(tool.angle, 555), end = point(target.angle, target.kind === 'detail' ? 435 : 285);
      const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
      const d = `M ${start.x} ${start.y} Q ${mid.x} ${mid.y} ${end.x} ${end.y}`;
      const edge = svgElement('path', { d, class: 'tool-edge', 'data-to': target.id, 'data-tool': tool.id });
      edge.style.setProperty('--branch', tool.color); edges.append(edge); tool.edges.push(edge); toolEdgePaths.push(edge);
    });
  });
  // Transparent hit paths preserve pointer tracing on the tree connections.
  treeEdges.forEach(edge => {
    const hit = svgElement('path', { d: edge.getAttribute('d'), class: 'edge-hit' });
    hit.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { preview = edge.getAttribute('data-to'); render(); } });
    hit.addEventListener('pointerleave', () => { preview = null; render(); });
    hit.addEventListener('click', () => toggle(edge.getAttribute('data-to'))); edges.append(hit);
  });
  nodes.forEach(addNode);
  function clear() { pinned = null; preview = null; focused = null; render(); }
  document.querySelector('#clearMap').addEventListener('click', clear);
  document.querySelector('#closeDetail').addEventListener('click', () => { const previous = pinned; clear(); byId.get(previous)?.element.focus(); focused = null; render(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });
  let scale = 1, fitted = true;
  function setScale(next, center = false) {
    const old = scale; scale = Math.max(.22, Math.min(1.5, next));
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) / old, y = (viewport.scrollTop + viewport.clientHeight / 2) / old;
      stage.style.transform = `scale(${scale})`; stage.style.setProperty('--label-focus-scale', String(Math.min(3.2, Math.max(1.3, 1.15 / scale))));
    space.style.width = `${MAP_WIDTH * scale}px`; space.style.height = `${MAP_HEIGHT * scale}px`;
    document.querySelector('#zoomLabel').textContent = `${Math.round(scale * 100)}%`;
    document.querySelector('#zoomOut').disabled = scale <= .22; document.querySelector('#zoomIn').disabled = scale >= 1.5;
    viewport.scrollLeft = (center ? MAP_CENTER_X : x) * scale - viewport.clientWidth / 2;
    viewport.scrollTop = (center ? MAP_CENTER_Y : y) * scale - viewport.clientHeight / 2;
  }
  function fit() { fitted = true; setScale(Math.min(1, viewport.clientWidth / MAP_WIDTH, viewport.clientHeight / MAP_HEIGHT), true); }
  document.querySelector('#zoomIn').addEventListener('click', () => { fitted = false; setScale(scale + .15); });
  document.querySelector('#zoomOut').addEventListener('click', () => { fitted = false; setScale(scale - .15); });
  document.querySelector('#fitMap').addEventListener('click', fit);
  window.addEventListener('resize', () => { if (fitted) fit(); });
  nodeLayer.addEventListener('focusin', e => { if (e.target.matches('.atlas-node')) e.target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' }); });
  const legacy = { signals: 'radioml', images: 'cifar', efficient: 'compression', ml: 'models', hardware: 'digital', evaluation: 'model-diagnosis', verification: 'rtl-checks', trace: 'cycle-trace', systolic: 'systolic-dataflow', flow: 'ic-workflow', 'design-space': 'design-decisions', sensitivity: 'weight-sensitivity' };
  const query = new URLSearchParams(location.search).get('topic'), requested = legacy[query] || query;
  if (byId.has(requested)) pinned = requested;
  render(); fit();
})();

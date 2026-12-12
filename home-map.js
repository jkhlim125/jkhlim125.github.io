// Home: a live skill map at the top that colours the branch under the pointer,
// and on each project card a small copy of the map with that project's skills lit.
(() => {
  const data = window.PORTFOLIO_TOPICS;
  if (!data) return;
  const { projects, branches } = data;
  // Same radial layout as explore.js, scaled down.
  const R = { area: 120, topic: 245, skill2: 255, skill3: 450 }, GAP = 2.2, EXT = 490;
  const pt = (a, r) => ({ x: Math.cos(a * Math.PI / 180) * r, y: Math.sin(a * Math.PI / 180) * r });
  const nodes = [{ id: 'root', depth: 0, x: 0, y: 0 }], leaves = [];
  branches.forEach(b => {
    nodes.push({ id: b.id, title: b.title, kind: 'area', depth: 1, parent: 'root', color: b.color });
    b.items.forEach(item => {
      if (item.children) {
        nodes.push({ id: item.id, title: item.title, kind: 'topic', depth: 2, parent: b.id, color: b.color });
        item.children.forEach(c => { const n = { ...c, kind: 'skill', depth: 3, parent: item.id, color: b.color }; nodes.push(n); leaves.push(n); });
      } else { const n = { ...item, kind: 'skill', depth: 2, parent: b.id, color: b.color }; nodes.push(n); leaves.push(n); }
    });
  });
  const byId = new Map(nodes.map(n => [n.id, n]));
  const step = 360 / (leaves.length + GAP * branches.length);
  let cursor = -90 + GAP * step / 2, last = null;
  leaves.forEach(l => {
    let a = l; while (a.kind !== 'area') a = byId.get(a.parent);
    if (last && a !== last) cursor += GAP * step;
    last = a; l.angle = cursor + step / 2; cursor += step;
  });
  const leafAngles = n => n.kind === 'skill' ? [n.angle] : nodes.filter(c => c.parent === n.id).flatMap(leafAngles);
  nodes.forEach(n => {
    if (n.id === 'root') return;
    if (n.angle === undefined) { const a = leafAngles(n); n.angle = (Math.min(...a) + Math.max(...a)) / 2; }
    Object.assign(n, pt(n.angle, n.kind === 'area' ? R.area : n.kind === 'topic' ? R.topic : n.depth === 2 ? R.skill2 : R.skill3));
  });

  const ns = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const keyByHref = Object.fromEntries(Object.entries(projects).map(([k, p]) => [p.href, k]));


  // Top band: the full map; the branch under the pointer keeps its colour, the rest turns grey.
  const band = document.querySelector('.explore-band img');
  if (band) {
    const svg = make('svg', { viewBox: '-980 -690 1960 1380', class: 'band-map', role: 'img', 'aria-label': band.alt });
    const groupOf = n => { let g = n; while (g.parent && byId.get(g.parent).kind !== 'area' && byId.get(g.parent).id !== 'root') g = byId.get(g.parent); return g.kind === 'area' ? null : g.id; };
    const areaOf = n => { let a = n; while (a && a.kind !== 'area') a = byId.get(a.parent); return a && a.id; };
    const parts = [];
    const add = (el, n) => { el.dataset.group = groupOf(n) || ''; el.dataset.area = areaOf(n) || ''; svg.append(el); parts.push(el); return el; };
    nodes.forEach(n => { if (n.parent) { const p = byId.get(n.parent); add(make('line', { x1: p.x, y1: p.y, x2: n.x, y2: n.y, class: 'bm-edge', style: `--c:${n.color}` }), n); } });
    nodes.forEach(n => {
      if (n.id === 'root') return;
      const r = n.kind === 'area' ? 9 : n.kind === 'topic' ? 7 : 5;
      add(make('circle', { cx: n.x, cy: n.y, r, class: 'bm-dot' + (n.evidence === 'studied' ? ' is-open' : ''), style: `--c:${n.color}` }), n);
      const t = make('text', { class: `bm-label bm-${n.kind}` + (n.evidence === 'studied' ? ' is-open' : ''), style: `--c:${n.color}` });
      t.textContent = n.title;
      if (n.kind === 'area') {
        const right = Math.cos(n.angle * Math.PI / 180) >= 0;
        t.setAttribute('x', n.x + (right ? 16 : -16)); t.setAttribute('y', n.y); t.setAttribute('dy', '.35em'); t.setAttribute('text-anchor', right ? 'start' : 'end');
      } else {
        const left = Math.cos(n.angle * Math.PI / 180) < 0, rot = left ? n.angle + 180 : n.angle;
        t.setAttribute('transform', `translate(${n.x} ${n.y}) rotate(${rot})`); t.setAttribute('x', left ? -12 : 12); t.setAttribute('dy', '.35em'); t.setAttribute('text-anchor', left ? 'end' : 'start');
      }
      add(t, n).dataset.node = n.id;
    });
    svg.append(make('circle', { cx: 0, cy: 0, r: 38, class: 'bm-root' }));
    [['Kiheon', -8], ['Lim', 14]].forEach(([w, y]) => { const t = make('text', { x: 0, y, class: 'bm-root-label', 'text-anchor': 'middle' }); t.textContent = w; svg.append(t); });
    band.replaceWith(svg);

    let current = null;
    const light = (group, leafId) => {
      if (group === current?.group && leafId === current?.leaf) return;
      current = group ? { group, leaf: leafId } : null;
      const area = group && areaOf(byId.get(group));
      svg.classList.toggle('is-tracing', !!group);
      parts.forEach(el => {
        el.classList.toggle('is-on', !!group && (el.dataset.group === group || (el.dataset.group === '' && el.dataset.area === area)));
        el.classList.toggle('is-near', !!leafId && el.dataset.node === leafId);
      });
    };
    svg.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const m = svg.getScreenCTM(); if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      if (Math.hypot(p.x, p.y) < 60) { light(null); return; }
      const a = Math.atan2(p.y, p.x) * 180 / Math.PI;
      const diff = l => Math.abs(((a - l.angle) % 360 + 540) % 360 - 180);
      const leaf = leaves.reduce((b, l) => diff(l) < diff(b) ? l : b);
      light(groupOf(leaf), leaf.id);
    });
    svg.addEventListener('pointerleave', () => light(null));
  }

  // Cards: on hover the figure gives way to the map with this project's skills lit, and their names.
  function cardMap(key) {
    const used = leaves.filter(l => (l.projects || []).includes(key));
    const lit = new Set(); used.forEach(l => { for (let n = l; n; n = byId.get(n.parent)) lit.add(n.id); });
    const svg = make('svg', { viewBox: `${-EXT} ${-EXT} ${2 * EXT} ${2 * EXT}`, 'aria-hidden': 'true' });
    nodes.forEach(n => {
      if (!n.parent) return;
      const p = byId.get(n.parent), hot = lit.has(n.id);
      svg.append(make('line', { x1: p.x, y1: p.y, x2: n.x, y2: n.y, class: hot ? 'm-edge is-lit' : 'm-edge', style: hot ? `stroke:${n.color}` : '' }));
    });
    nodes.forEach(n => {
      if (n.id === 'root') return;
      const hot = lit.has(n.id), r = (n.kind === 'area' ? 20 : n.kind === 'topic' ? 15 : 11) * (hot ? 1.2 : 1);
      svg.append(make('circle', { cx: n.x, cy: n.y, r, class: 'm-dot', style: hot ? `fill:${n.color}` : '' }));
    });
    svg.append(make('circle', { cx: 0, cy: 0, r: 34, class: 'm-root' }));
    const list = document.createElement('ul'); list.className = 'card-map-list';
    // Long lists collapse to topics with counts so they fit the figure.
    const rows = used.length <= 14 ? used.map(l => [l.title, l.color]) : [...used.reduce((m, l) => {
      const t = byId.get(l.parent), k = t.kind === 'topic' ? t.title : l.title;
      m.set(k, { color: l.color, n: (m.get(k)?.n || 0) + 1 }); return m;
    }, new Map())].map(([k, v]) => [v.n > 1 ? `${k} (${v.n})` : k, v.color]);
    rows.forEach(([text, color]) => { const li = document.createElement('li'); li.textContent = text; li.style.setProperty('--c', color); list.append(li); });
    const count = document.createElement('p'); count.className = 'card-map-count'; count.textContent = `${used.length} skills used`;
    const side = document.createElement('div'); side.className = 'card-map-side'; side.append(count, list);
    return [svg, side];
  }
  document.querySelectorAll('.work-card').forEach(card => {
    const key = keyByHref[card.getAttribute('href')], img = card.querySelector('img');
    if (!key || !img) return;
    const wrap = document.createElement('span'); wrap.className = 'card-figure';
    img.replaceWith(wrap); wrap.append(img);
    const box = document.createElement('span'); box.className = 'card-map'; wrap.append(box);
    box.append(...cardMap(key));
  });
})();

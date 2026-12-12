// Home: the skill tree in the top band. The point nearest the pointer lights up with its branch.
(() => {
  const band = document.querySelector('.explore-band img');
  if (!band || !window.SkillTree) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'band-graph'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', band.alt);
  band.replaceWith(svg);
  const G = window.SkillTree(svg, { interactive: false, pad: 8, maxFit: 1.1, skillLabels: false, topicsOutside: true });
  let current = null;
  svg.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    let best = null, bestD = 40;
    G.nodes.forEach(n => {
      if (!n.el || n.kind === 'root') return;
      const b = n.shape.getBoundingClientRect(), d = Math.hypot(b.x + b.width / 2 - e.clientX, b.y + b.height / 2 - e.clientY);
      if (d < bestD) { bestD = d; best = n.id; }
    });
    if (best !== current) { current = best; G.highlight(best); G.showTip(best && G.byId.get(best)); }
  });
  svg.addEventListener('pointerleave', () => { current = null; G.highlight(null); G.showTip(null); });
})();

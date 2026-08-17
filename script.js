(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  function current() {
    var attr = root.getAttribute('data-theme');
    if (attr) return attr;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }
  var printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () { window.print(); });
  }

  /* ---------- cursor spotlight ---------- */
  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    var spot = document.createElement('div');
    spot.className = 'spotlight';
    spot.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(spot, document.body.firstChild);

    var px = 0, py = 0, queued = false;
    window.addEventListener('mousemove', function (e) {
      px = e.clientX; py = e.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        spot.style.setProperty('--mx', px + 'px');
        spot.style.setProperty('--my', py + 'px');
      });
    }, { passive: true });
  }

  /* ---------- reveal on scroll ---------- */
  var revealables = document.querySelectorAll('.reveal');
  if (revealables.length && 'IntersectionObserver' in window && !reduced) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    Array.prototype.forEach.call(revealables, function (el) { revealObs.observe(el); });
  } else {
    Array.prototype.forEach.call(revealables, function (el) { el.classList.add('in'); });
  }

  /* ---------- scroll-spy nav ---------- */
  var links = document.querySelectorAll('.jump-link[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    var sections = [];
    Array.prototype.forEach.call(links, function (link) {
      var sec = document.querySelector(link.getAttribute('href'));
      if (sec) { map[sec.id] = link; sections.push(sec); }
    });

    var visible = {};
    var spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });
      var activeId = null;
      for (var i = 0; i < sections.length; i++) {
        if (visible[sections[i].id]) { activeId = sections[i].id; break; }
      }
      if (!activeId) return;
      Array.prototype.forEach.call(links, function (link) { link.classList.remove('active'); });
      map[activeId].classList.add('active');
    }, { rootMargin: '-20% 0px -55% 0px', threshold: 0 });

    sections.forEach(function (sec) { spyObs.observe(sec); });
  }
})();

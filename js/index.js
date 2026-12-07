/* WEBSTRATIX — HOME JS */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero mock: gentle 3D follow on desktop
  const mock = document.getElementById('mock'), vis = document.querySelector('.hero-visual');
  if (mock && vis && !reduce && matchMedia('(min-width: 993px)').matches) {
    vis.addEventListener('mousemove', e => {
      const r = vis.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      mock.style.transform = `rotateY(${-9 + x * 8}deg) rotateX(${5 - y * 8}deg)`;
    });
    vis.addEventListener('mouseleave', () => { mock.style.transform = ''; });
  }

  // Count-up numbers
  const els = document.querySelectorAll('[data-counter]');
  function run(el) {
    const target = parseInt(el.dataset.counter, 10) || 0, suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = target + suffix; return; }
    const t0 = performance.now(), dur = 1600;
    (function tick(now) {
      const p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }), { threshold: 0.6 });
    els.forEach(el => io.observe(el));
  }

  // Cursor spotlight on cards
  if (!reduce) document.querySelectorAll('.service-card, .why-item').forEach(c => {
    c.classList.add('spot');
    c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });
})();

/* ============================================
   WEBSTRATIX — PRICING PAGE JS
   ============================================ */

// ---------- Billing toggle (Project / Monthly) ----------
(function initBillingToggle() {
  const toggleBtns = document.querySelectorAll('.toggle-btn');
  const amounts = document.querySelectorAll('.pricing-price .amount');
  const periods = document.querySelectorAll('.pricing-price .period');

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.mode; // "project" or "monthly"

      amounts.forEach((el, i) => {
        animateNumber(el, parseInt(el.dataset[mode], 10) || 0);
      });
      periods.forEach(el => {
        el.textContent = el.dataset[mode] || '';
      });
    });
  });

  function animateNumber(el, target) {
    const start = parseInt(el.textContent.replace(/\D/g, ''), 10) || 0;
    const duration = 400;
    const t0 = performance.now();

    function tick(now) {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(start + (target - start) * eased);
      el.textContent = val.toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();

// ---------- FAQ accordion ----------
(function initFaq() {
  const items = document.querySelectorAll('.faq-item');

  items.forEach(item => {
    const q = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // close all
      items.forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-answer').style.maxHeight = null;
      });

      // open clicked
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // open first by default
  if (items[0]) {
    items[0].classList.add('open');
    const a = items[0].querySelector('.faq-answer');
    a.style.maxHeight = a.scrollHeight + 'px';
  }

  // recalc max-height on resize (for responsive)
  window.addEventListener('resize', () => {
    items.forEach(item => {
      if (item.classList.contains('open')) {
        const a = item.querySelector('.faq-answer');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
})();

// ---------- Pricing card tilt on hover (desktop only) ----------
if (window.matchMedia('(min-width: 992px)').matches) {
  document.querySelectorAll('.pricing-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const baseY = card.classList.contains('popular') ? -10 : 0;
      card.style.transform =
        `translateY(${baseY - 8}px) rotateX(${y * -3}deg) rotateY(${x * 3}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}
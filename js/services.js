/* ============================================
   WEBSTRATIX — SERVICES PAGE JS
   ============================================ */

// ---------- Filter buttons ----------
const filterBtns = document.querySelectorAll('.filter-btn');
const serviceCards = document.querySelectorAll('.service-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    serviceCards.forEach(card => {
      const cat = card.dataset.category;
      const show = filter === 'all' || cat === filter;
      card.classList.toggle('hide', !show);

      // small fade-in animation
      if (show) {
        card.style.animation = 'none';
        void card.offsetWidth; // reflow
        card.style.animation = 'fadeUp 0.4s ease';
      }
    });
  });
});

// Inject fadeUp keyframes once
(function injectKeyframe() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);
})();

// ---------- Service detail modal ----------
const modal = document.getElementById('serviceModal');
const modalClose = document.getElementById('modalClose');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalFeatures = document.getElementById('modalFeatures');
const modalIcon = document.getElementById('modalIcon');

function openModal(card) {
  modalTitle.textContent = card.dataset.title;
  modalDesc.textContent = card.dataset.desc;

  // icon from card
  const iconEl = card.querySelector('.service-icon i');
  modalIcon.className = iconEl ? iconEl.className : 'fa-solid fa-layer-group';

  // features
  modalFeatures.innerHTML = '';
  (card.dataset.features || '').split('|').forEach(f => {
    if (!f.trim()) return;
    const li = document.createElement('li');
    li.textContent = f.trim();
    modalFeatures.appendChild(li);
  });

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

serviceCards.forEach(card => {
  card.addEventListener('click', () => openModal(card));
});

modalClose?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
});

// ---------- Process step stagger ----------
document.querySelectorAll('.process-step').forEach((el, i) => {
  el.style.transitionDelay = `${i * 0.08}s`;
});
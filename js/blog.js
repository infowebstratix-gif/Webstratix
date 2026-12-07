/* ============================================
   WEBSTRATIX — BLOG PAGE JS
   ============================================ */

// ---------- Category filter + Search ----------
const catBtns = document.querySelectorAll('.cat-btn');
const blogCards = document.querySelectorAll('.blog-card');
const searchInput = document.getElementById('blogSearch');
const noResults = document.getElementById('noResults');

let activeCat = 'all';
let searchTerm = '';

function applyFilters() {
  let visibleCount = 0;

  blogCards.forEach(card => {
    const cat = card.dataset.category;
    const title = (card.dataset.title || '').toLowerCase();
    const excerpt = (card.dataset.excerpt || '').toLowerCase();

    const matchesCat = activeCat === 'all' || cat === activeCat;
    const matchesSearch =
      searchTerm === '' ||
      title.includes(searchTerm) ||
      excerpt.includes(searchTerm);

    const show = matchesCat && matchesSearch;
    card.classList.toggle('hide', !show);

    if (show) {
      visibleCount++;
      card.style.animation = 'none';
      void card.offsetWidth;
      card.style.animation = 'fadeUp 0.4s ease';
    }
  });

  if (noResults) noResults.style.display = visibleCount === 0 ? 'block' : 'none';
}

catBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    catBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCat = btn.dataset.cat;
    applyFilters();
  });
});

if (searchInput) {
  let debounce;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      searchTerm = e.target.value.trim().toLowerCase();
      applyFilters();
    }, 200);
  });
}

// Inject fadeUp keyframe once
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

// ---------- Blog detail modal ----------
const modal = document.getElementById('blogModal');
const modalClose = document.getElementById('modalClose');
const modalIcon = document.getElementById('modalIcon');
const modalTag = document.getElementById('modalTag');
const modalTitle = document.getElementById('modalTitle');
const modalMeta = document.getElementById('modalMeta');
const modalBody = document.getElementById('modalBody');

function openModal(card) {
  modalTitle.textContent = card.dataset.title;
  modalBody.textContent = card.dataset.body;

  // icon
  const iconEl = card.querySelector('.blog-thumb i');
  modalIcon.className = iconEl ? iconEl.className : 'fa-solid fa-newspaper';

  // tag
  const tagEl = card.querySelector('.blog-tag');
  modalTag.textContent = tagEl ? tagEl.textContent : '';

  // meta
  modalMeta.innerHTML = `
    <span><i class="fa-solid fa-calendar"></i> ${card.dataset.date || ''}</span>
    <span><i class="fa-solid fa-user"></i> ${card.dataset.author || ''}</span>
  `;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

blogCards.forEach(card => card.addEventListener('click', () => openModal(card)));
modalClose?.addEventListener('click', closeModal);
modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
});

// ---------- Live session countdown timers ----------
(function initCountdowns() {
  const countdownEls = document.querySelectorAll('[data-countdown]');
  if (!countdownEls.length) return;

  function update(el) {
    const target = new Date(el.dataset.countdown).getTime();
    const now = Date.now();
    const diff = target - now;

    const cells = el.querySelectorAll('strong');
    if (diff <= 0) {
      el.innerHTML = '<div style="flex:1;padding:10px;border-radius:8px;background:rgba(16,185,129,0.1);color:#10B981;font-weight:700;text-align:center;">Started!</div>';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    if (cells[0]) cells[0].textContent = String(d).padStart(2, '0');
    if (cells[1]) cells[1].textContent = String(h).padStart(2, '0');
    if (cells[2]) cells[2].textContent = String(m).padStart(2, '0');
    if (cells[3]) cells[3].textContent = String(s).padStart(2, '0');
  }

  countdownEls.forEach(el => {
    update(el);
    setInterval(() => update(el), 1000);
  });
})();

// ---------- Newsletter form ----------
const newsletterForm = document.getElementById('newsletterForm');
newsletterForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = newsletterForm.querySelector('input[type="email"]');
  if (!input || !input.value) return;
  // Placeholder — Step 8 e API te pathabe
  window.showToast?.('✅ Subscribed! Check your inbox soon.', 'success');
  input.value = '';
});
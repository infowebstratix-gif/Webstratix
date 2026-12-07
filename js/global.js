/* ============================================
   WEBSTRATIX — GLOBAL JS
   ============================================ */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  const safeUrl = (u) => /^(https?:|mailto:|tel:|\/|#)/i.test(String(u || '').trim()) ? esc(u) : '#';
  const readLS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };

  // 1. Navbar scroll state + progress bar
  const navbar = $('.navbar'), bar = $('.progress-bar');
  function onScroll() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 24);
    if (bar) { const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%'; }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // 2. Mobile menu
  const toggle = $('.nav-toggle'), links = $('.nav-links');
  function setMenu(open) {
    if (!toggle || !links) return;
    toggle.classList.toggle('open', open); links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (toggle) toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // 3. Active link
  const path = location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a:not(.btn)').forEach(a => { if (a.getAttribute('href') === path) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); } });

  // 4. Reveal on scroll (gentle stagger inside grids)
  const revealEls = $$('.reveal');
  revealEls.forEach(el => {
    const sibs = el.parentElement ? Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal')) : [];
    const i = sibs.indexOf(el);
    if (i > 0 && !el.style.transitionDelay) el.style.transitionDelay = Math.min(i, 6) * 70 + 'ms';
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else revealEls.forEach(el => el.classList.add('visible'));

  // 5. Toast
  window.showToast = function (message, type, duration) {
    type = type || 'success'; duration = duration || 3200;
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = message; t.classList.remove('success', 'error'); t.classList.add(type, 'show');
    clearTimeout(t._timer); t._timer = setTimeout(() => t.classList.remove('show'), duration);
  };

  // 6. Smooth scroll for hash links
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id && id.length > 1) { const el = $(id); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
  }));

  // 7. Footer year
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // 8. Image fallbacks (CSP-safe replacement for inline onerror)
  function fallback(img) {
    const fb = img.dataset.fallback; if (!fb || img.dataset.fbDone) return;
    img.dataset.fbDone = '1';
    if (fb === 'hide') img.style.display = 'none'; else img.src = fb;
  }
  $$('img[data-fallback]').forEach(img => { if (img.complete && img.naturalWidth === 0) fallback(img); img.addEventListener('error', () => fallback(img)); });

  // 9. Dynamic data saved from the admin dashboard (localStorage)
  document.addEventListener('DOMContentLoaded', () => {
    const content = readLS('ws_content_v1', {});
    $$('[data-content]').forEach(el => {
      const v = content[el.dataset.content]; if (!v) return;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.value = v; else el.textContent = v;
    });
    const ads = readLS('ws_ads_v1', []);
    $$('.ad-slot').forEach(slot => {
      const ad = ads.find(a => a.slot === slot.dataset.slot); if (!ad) return;
      slot.innerHTML = '<a href="' + safeUrl(ad.link) + '" target="_blank" rel="noopener noreferrer"><img src="' + safeUrl(ad.img) + '" alt="Advertisement" loading="lazy"></a>';
      slot.classList.add('has-ad');
    });
    const s = readLS('ws_social_v1', {});
    const map = { LinkedIn: 'linkedin', Facebook: 'facebook', GitHub: 'github', X: 'twitter', WhatsApp: 'whatsapp' };
    Object.keys(map).forEach(label => { const v = s[map[label]]; if (v && /^https?:\/\//i.test(v)) $$('a[aria-label="' + label + '"]').forEach(a => { a.href = v; }); });
    const live = $('#liveGrid'), sessions = readLS('ws_live_v1', []);
    if (live && sessions.length) {
      live.innerHTML = sessions.map(x => '<div class="live-card reveal visible"><div class="live-thumb thumb-upcoming-1"><span class="live-badge upcoming">⏳ UPCOMING</span><i class="fa-solid fa-chart-line"></i></div><div class="live-body"><span class="live-tag">Live Session</span><h3>' + esc(x.title) + '</h3><div class="live-meta"><span><i class="fa-solid fa-calendar"></i> ' + esc(new Date(x.date).toLocaleDateString()) + '</span></div><a href="' + safeUrl(x.link) + '" class="btn btn-outline btn-sm-live" target="_blank" rel="noopener noreferrer">Reserve Seat</a></div></div>').join('');
    }
  });
})();

/* ============================================
   PREMIUM BACK TO TOP BUTTON LOGIC
   ============================================ */
(function initBackToTop() {
  // 1. Create Button Element
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Back to Top');
  btn.innerHTML = `
    <svg viewBox="0 0 50 50">
      <circle cx="25" cy="25" r="22"></circle>
    </svg>
    <i class="fa-solid fa-arrow-up"></i>
  `;
  document.body.appendChild(btn);

  // 2. Scroll Logic
  const circle = btn.querySelector('circle');
  const circumference = 2 * Math.PI * 22; // Radius is 22
  circle.style.strokeDasharray = circumference;

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    // Progress calculation
    const scrollPercent = scrollTop / docHeight;
    const dashoffset = circumference - (scrollPercent * circumference);
    
    // Update Ring
    circle.style.strokeDashoffset = dashoffset;

    // Show/Hide Button (Show after scrolling 300px)
    if (scrollTop > 300) {
      btn.classList.add('show');
    } else {
      btn.classList.remove('show');
    }
  });

  // 3. Click Event (Smooth Scroll to Top)
  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
})();


/* ============================================
   FUNNY PRELOADER LOGIC (Cat & Coffee)
   ============================================ */
(function initPreloader() {
  // লোডারটি HTML-এ তৈরি করা
  const preloaderHTML = `
    <div id="preloader">
      <div class="loader-animation">
        <i class="fa-solid fa-cat loader-cat"></i>
        <i class="fa-solid fa-mug-hot loader-coffee"></i>
      </div>
      <div class="loader-text">Loading<span>.</span><span>.</span><span>.</span></div>
      <div class="loader-subtext" id="loader-subtext">Waking up the coding cat...</div>
    </div>
  `;

  // বডির শুরুতে লোডারটি ইনজেক্ট করা
  document.body.insertAdjacentHTML('afterbegin', preloaderHTML);

  const preloader = document.getElementById('preloader');
  const subtext = document.getElementById('loader-subtext');

  // মজার এবং প্রফেশনাল মেসেজ
  const funnyTexts = [
    "Waking up the coding cat...",
    "Brewing fresh coffee for the team...",
    "Chasing away the bugs...",
    "Polishing the user interface...",
    "Aligning the pixels perfectly...",
    "Just a moment, magic in progress...",
    "Almost there, stretching paws..."
  ];

  let textIndex = 0;
  const textInterval = setInterval(() => {
    textIndex = (textIndex + 1) % funnyTexts.length;
    if (subtext) subtext.textContent = funnyTexts[textIndex];
  }, 1200); // প্রতি ১.২ সেকেন্ডে লেখা পরিবর্তন হবে

  // পেজ লোড হওয়া শেষ হলে লোডারটি সরিয়ে দেওয়া
  window.addEventListener('load', () => {
    clearInterval(textInterval);
    
    setTimeout(() => {
      if (preloader) {
        preloader.classList.add('hidden');
        setTimeout(() => preloader.remove(), 600);
      }
    }, 1000); // ১ সেকেন্ড পর সরে যাবে
  });

  // ফলব্যাক (যদি ইন্টারনেট স্লো হয়)
  setTimeout(() => {
    if (preloader && !preloader.classList.contains('hidden')) {
      clearInterval(textInterval);
      preloader.classList.add('hidden');
      setTimeout(() => preloader.remove(), 600);
    }
  }, 5000); // সর্বোচ্চ ৫ সেকেন্ড
})();




// Web Security Enhancements inspect off system
     
    // 1. Right Click Block
    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
    });

    // 2. F12 ar Developer Tools Shortcut Block
    document.addEventListener('keydown', function(e) {
        if (e.key === "F12" || e.keyCode === 123) {
            e.preventDefault();
            return false;
        }
        
        if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C' || e.keyCode === 73 || e.keyCode === 74 || e.keyCode === 67)) {
            e.preventDefault();
            return false;
        }

        if (e.ctrlKey && (e.key === 'U' || e.keyCode === 85)) {
            e.preventDefault();
            return false;
        }
    });

    // 3. Extra Security
    setInterval(function() {
        debugger; 
    }, 1000); 
    
    document.addEventListener('copy', function(e) {
        e.preventDefault();
        alert("Copying is disabled on this website.");
    });




/* ============================================
   WEBSTRATIX — SECURITY MODULE (No Dependencies)
   ============================================ */

const WS_SECURITY = (() => {
  // 1. XSS Prevention (Sanitize Input)
  function sanitize(input, maxLen = 1000) {
    if (typeof input !== 'string') return '';
    return input.slice(0, maxLen).replace(/[<>]/g, '').replace(/javascript:/gi, '').trim();
  }

  // 2. HTML Escape (Safe Rendering)
  function escapeHTML(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  // 3. Validate Email
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());
  }

  // 4. SHA-256 Hash (for Admin Password)
  async function sha256(text) {
    const buf = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // 5. Session Helper (Auto Logout)
  const session = {
    set(token) {
      sessionStorage.setItem('ws_sess', token);
      sessionStorage.setItem('ws_sess_exp', Date.now() + 30 * 60 * 1000); // 30 Mins
    },
    get() {
      const exp = +sessionStorage.getItem('ws_sess_exp') || 0;
      if (Date.now() > exp) { this.clear(); return null; }
      return sessionStorage.getItem('ws_sess');
    },
    clear() {
      sessionStorage.removeItem('ws_sess');
      sessionStorage.removeItem('ws_sess_exp');
    }
  };

  // 6. Rate Limit & Lockout (Brute force prevention)
  function rateLimit(key, max = 5, windowMs = 60000) {
    const now = Date.now();
    const store = JSON.parse(localStorage.getItem('ws_rl') || '{}');
    const arr = (store[key] || []).filter(t => now - t < windowMs);
    if (arr.length >= max) return false;
    arr.push(now);
    store[key] = arr;
    localStorage.setItem('ws_rl', JSON.stringify(store));
    return true;
  }

  function checkLockout() {
    const lock = JSON.parse(localStorage.getItem('ws_lock') || '{}');
    if (lock.until && Date.now() < lock.until) return Math.ceil((lock.until - Date.now()) / 1000);
    return 0;
  }

  function recordFailedLogin() {
    const lock = JSON.parse(localStorage.getItem('ws_lock') || '{}');
    lock.attempts = (lock.attempts || 0) + 1;
    if (lock.attempts >= 5) { lock.until = Date.now() + 15 * 60 * 1000; lock.attempts = 0; }
    localStorage.setItem('ws_lock', JSON.stringify(lock));
  }

  function clearLockout() { localStorage.removeItem('ws_lock'); }

  return { sanitize, escapeHTML, isValidEmail, sha256, session, rateLimit, checkLockout, recordFailedLogin, clearLockout };
})();

Object.freeze(WS_SECURITY);
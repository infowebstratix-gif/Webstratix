/* WEBSTRATIX — ADMIN LOGIN */
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('loginMsg');
  const lockSec = WS_SECURITY.checkLockout();
  if (lockSec > 0) { msg.textContent = 'Too many attempts. Try again in ' + Math.ceil(lockSec / 60) + ' min.'; msg.className = 'login-msg error'; return; }
  const hash = await WS_SECURITY.sha256(document.getElementById('loginPassword').value);
  if (hash === WS_CONFIG.ADMIN_PASSWORD_HASH) {
    WS_SECURITY.clearLockout();
    WS_SECURITY.session.set('logged_in');
    msg.textContent = 'Signed in. Redirecting…'; msg.className = 'login-msg success';
    setTimeout(() => { window.location.href = WS_CONFIG.ADMIN_PATH + '/dashboard.html'; }, 600);
  } else {
    WS_SECURITY.recordFailedLogin();
    msg.textContent = 'Incorrect password.'; msg.className = 'login-msg error';
  }
});
/* ============================================
   SHOW/HIDE PASSWORD LOGIC
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  const passwordInput = document.getElementById('loginPassword');
  const togglePassword = document.getElementById('togglePassword');

  if (togglePassword && passwordInput) {
    togglePassword.addEventListener('click', function (e) {
      // টাইপ পরিবর্তন করা (password <-> text)
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      
      // আইকন পরিবর্তন করা (eye <-> eye-slash)
      this.classList.toggle('fa-eye');
      this.classList.toggle('fa-eye-slash');
      
      // ✅ ফোকাস ধরে রাখা (যাতে আইকনে ক্লিক করলে ইনপুট থেকে ফোকাস না হারায়)
      passwordInput.focus();
    });
  }
});

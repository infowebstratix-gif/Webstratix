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

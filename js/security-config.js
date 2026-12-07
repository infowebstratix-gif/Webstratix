/* ============================================
   WEBSTRATIX — SECURITY CONFIG
   ============================================ */

const WS_CONFIG = {
  // ⚠️ Admin Email (Inquiry ei email e jabe)
  ADMIN_EMAIL: 'info.webstratix@gmail.com', // <-- Tomar email ta ekhane de

  // ⚠️ Admin Password Hash
  // Default Password: "admin123"
  // Change korte hole: login.html e giye notun password diye hash generate koro, tarpor ei hash ta ekhane paste koro.
  ADMIN_PASSWORD_HASH: '1aac6e2e468c3bacfa8fb9455568c2c0167fa7b2dd5c4e998b6b4b37ed2ab1f4',

  // Admin Dashboard er secret folder name
  ADMIN_PATH: 'ws-admin-x9k2',
  
  // LocalStorage Keys
  LS_INQUIRIES: 'ws_inq_v1'
};

Object.freeze(WS_CONFIG);
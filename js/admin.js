/* ============================================
   WEBSTRATIX — ADMIN DASHBOARD LOGIC (Supabase)
   ============================================ */

// ⚠️ এখানে আপনার Supabase URL এবং Publishable Key বসান
const SUPABASE_URL = 'https://jktrjiokprsyqocgxwia.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_iZidGwZoc11m_f9DLWJonQ_CN38mX78';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ---------- 1. Auth Guard ----------
if (!WS_SECURITY.session.get()) {
  window.location.href = '../login.html';
}

function logout() {
  WS_SECURITY.session.clear();
  window.location.href = '../login.html';
}

// ---------- 2. Tab Switching ----------
const navLinks = document.querySelectorAll('.nav-link[data-tab]');
const tabPanes = document.querySelectorAll('.tab-pane');

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    const tabId = link.dataset.tab;
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    tabPanes.forEach(pane => pane.classList.remove('active'));
    document.getElementById(`tab-${tabId}`).classList.add('active');
  });
});

// ==========================================
// 3. INQUIRIES TAB (Supabase Integration)
// ==========================================
async function loadInquiries() {
  const tbody = document.getElementById('inquiryTable');
  const noMsg = document.getElementById('noInqMsg');
  const search = document.getElementById('searchInq').value.toLowerCase();

  tbody.innerHTML = '<tr><td colspan="6" class="text-center py-3"><i class="fa-solid fa-spinner fa-spin"></i> Loading...</td></tr>';

  try {
    // Supabase থেকে ডেটা নিয়ে আসা
    const { data, error } = await supabaseClient
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // সার্চ ফিল্টার
    const filtered = data.filter(inq => 
      (inq.name && inq.name.toLowerCase().includes(search)) || 
      (inq.email && inq.email.toLowerCase().includes(search))
    );

    if (filtered.length === 0) {
      noMsg.classList.remove('d-none');
      tbody.innerHTML = '';
      return;
    }
    noMsg.classList.add('d-none');
    tbody.innerHTML = '';

    // টেবিলে ডেটা রেন্ডার
    filtered.forEach((inq) => {
      const date = new Date(inq.created_at).toLocaleString();
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><small>${date}</small></td>
        <td><strong>${WS_SECURITY.escapeHTML(inq.name || 'N/A')}</strong></td>
        <td><a href="mailto:${WS_SECURITY.escapeHTML(inq.email || '')}">${WS_SECURITY.escapeHTML(inq.email || '')}</a></td>
        <td><span class="badge bg-secondary">${WS_SECURITY.escapeHTML(inq.service || 'N/A')}</span></td>
        <td style="max-width:300px;"><small>${WS_SECURITY.escapeHTML(inq.message ? (inq.message.length > 60 ? inq.message.slice(0, 60) + '...' : inq.message) : 'No message')}</small></td>
        <td class="text-nowrap">
          <button class="btn btn-sm btn-primary" onclick="viewInquiry('${inq.id}')" title="View">
            <i class="fa-solid fa-eye"></i> View
          </button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteInquiry('${inq.id}')" title="Delete">
            <i class="fa-solid fa-trash"></i>
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });

  } catch (err) {
    console.error(err);
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-danger">Failed to load data.</td></tr>';
  }
}

document.getElementById('searchInq')?.addEventListener('input', loadInquiries);

// Delete Inquiry (Supabase)
window.deleteInquiry = async function(id) {
  if (!confirm('Delete this inquiry?')) return;
  try {
    const { error } = await supabaseClient.from('inquiries').delete().eq('id', id);
    if (error) throw error;
    loadInquiries(); // রিফ্রেশ টেবিল
  } catch (err) {
    alert('Failed to delete: ' + err.message);
  }
}

// ==========================================
// 4. VIEW INQUIRY (Modal) - Updated for Supabase
// ==========================================
window.viewInquiry = async function (id) {
  try {
    const { data, error } = await supabaseClient.from('inquiries').select('*').eq('id', id).single();
    if (error) throw error;
    
    const inq = data;
    const date = new Date(inq.created_at).toLocaleString();
    const modalBody = document.getElementById('inquiryModalBody');

    modalBody.innerHTML = `
      <div class="mb-3">
        <label class="text-muted small">Received</label>
        <div><strong>${date}</strong></div>
      </div>
      <div class="row g-3 mb-3">
        <div class="col-md-6"><label class="text-muted small">Name</label><div><strong>${WS_SECURITY.escapeHTML(inq.name)}</strong></div></div>
        <div class="col-md-6"><label class="text-muted small">Email</label><div><a href="mailto:${WS_SECURITY.escapeHTML(inq.email)}">${WS_SECURITY.escapeHTML(inq.email)}</a></div></div>
        <div class="col-md-6"><label class="text-muted small">Phone</label><div>${WS_SECURITY.escapeHTML(inq.phone || '—')}</div></div>
        <div class="col-md-6"><label class="text-muted small">Company</label><div>${WS_SECURITY.escapeHTML(inq.company || '—')}</div></div>
        <div class="col-md-6"><label class="text-muted small">Service</label><div><span class="badge bg-primary">${WS_SECURITY.escapeHTML(inq.service)}</span></div></div>
        <div class="col-md-6"><label class="text-muted small">Budget</label><div>${WS_SECURITY.escapeHTML(inq.budget || '—')}</div></div>
        <div class="col-md-6"><label class="text-muted small">NDA Requested</label><div>${inq.nda ? '✅ Yes' : 'No'}</div></div>
        <div class="col-md-6"><label class="text-muted small">Status</label><div><span class="badge bg-warning text-dark">${WS_SECURITY.escapeHTML(inq.status || 'new')}</span></div></div>
      </div>
      <hr>
      <label class="text-muted small">Message</label>
      <div class="p-3 bg-light border rounded" style="white-space: pre-wrap;">${WS_SECURITY.escapeHTML(inq.message)}</div>
    `;

    const replyBtn = document.getElementById('inqReplyBtn');
    const subject = encodeURIComponent(`Re: Your inquiry to Webstratix`);
    const mailBody = encodeURIComponent(`Hi ${inq.name},\n\nThanks for reaching out to Webstratix!\n\n---\nYour original message:\n${inq.message}\n\n---\n\nBest regards,\nWebstratix Team`);

    replyBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(inq.email)}&su=${subject}&body=${mailBody}`;
    replyBtn.target = '_blank';
    replyBtn.rel = 'noopener';

    const modalEl = document.getElementById('inquiryModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  } catch (err) {
    alert('Failed to load details.');
  }
};

// ==========================================
// 5. OTHER TABS (Content, Ads, Socials) - Still use LocalStorage
// ==========================================
function loadContent() {
  const content = JSON.parse(localStorage.getItem('ws_content_v1') || '{}');
  document.querySelectorAll('.content-input').forEach(input => {
    const key = input.dataset.key;
    if (content[key]) input.value = content[key];
  });
}

window.saveContent = function() {
  let content = JSON.parse(localStorage.getItem('ws_content_v1') || '{}');
  document.querySelectorAll('.content-input').forEach(input => {
    content[input.dataset.key] = WS_SECURITY.sanitize(input.value, 500);
  });
  localStorage.setItem('ws_content_v1', JSON.stringify(content));
  alert('✅ Content saved!');
}

function loadAds() {
  const ads = JSON.parse(localStorage.getItem('ws_ads_v1') || '[]');
  const list = document.getElementById('adsList');
  list.innerHTML = ads.length === 0 ? '<p class="text-muted">No ads added yet.</p>' : '';
  ads.forEach((ad, index) => {
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `
      <div>
        <strong>Slot: ${WS_SECURITY.escapeHTML(ad.slot)}</strong><br>
        <small class="text-muted">Image: ${WS_SECURITY.escapeHTML(ad.img)} | Link: ${WS_SECURITY.escapeHTML(ad.link)}</small>
      </div>
      <button class="btn btn-sm btn-outline-danger" onclick="deleteAd(${index})">Delete</button>
    `;
    list.appendChild(div);
  });
}

window.addAd = function() {
  const slot = document.getElementById('adSlot').value.trim();
  const img = document.getElementById('adImg').value.trim();
  const link = document.getElementById('adLink').value.trim();
  if (!slot || !img) return alert('Slot and Image URL required');
  const ads = JSON.parse(localStorage.getItem('ws_ads_v1') || '[]');
  ads.push({ slot, img, link });
  localStorage.setItem('ws_ads_v1', JSON.stringify(ads));
  document.getElementById('adSlot').value = '';
  document.getElementById('adImg').value = '';
  document.getElementById('adLink').value = '';
  loadAds();
}

window.deleteAd = function(index) {
  const ads = JSON.parse(localStorage.getItem('ws_ads_v1') || '[]');
  ads.splice(index, 1);
  localStorage.setItem('ws_ads_v1', JSON.stringify(ads));
  loadAds();
}

function loadSessions() {
  const sessions = JSON.parse(localStorage.getItem('ws_live_v1') || '[]');
  const list = document.getElementById('sessionsList');
  list.innerHTML = sessions.length === 0 ? '<p class="text-muted">No sessions added yet.</p>' : '';
  sessions.forEach((sess, index) => {
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `
      <div>
        <strong>${WS_SECURITY.escapeHTML(sess.title)}</strong><br>
        <small class="text-muted">${new Date(sess.date).toLocaleString()} | <a href="${WS_SECURITY.escapeHTML(sess.link)}" target="_blank">Link</a></small>
      </div>
      <button class="btn btn-sm btn-outline-danger" onclick="deleteSession(${index})">Delete</button>
    `;
    list.appendChild(div);
  });
}

window.addSession = function() {
  const title = document.getElementById('sessTitle').value.trim();
  const date = document.getElementById('sessDate').value;
  const link = document.getElementById('sessLink').value.trim();
  if (!title || !date) return alert('Title and Date required');
  const sessions = JSON.parse(localStorage.getItem('ws_live_v1') || '[]');
  sessions.push({ title, date, link });
  localStorage.setItem('ws_live_v1', JSON.stringify(sessions));
  document.getElementById('sessTitle').value = '';
  document.getElementById('sessDate').value = '';
  document.getElementById('sessLink').value = '';
  loadSessions();
}

window.deleteSession = function(index) {
  const sessions = JSON.parse(localStorage.getItem('ws_live_v1') || '[]');
  sessions.splice(index, 1);
  localStorage.setItem('ws_live_v1', JSON.stringify(sessions));
  loadSessions();
}

function loadSocials() {
  const socials = JSON.parse(localStorage.getItem('ws_social_v1') || '{}');
  document.querySelectorAll('.social-input').forEach(input => {
    if (socials[input.dataset.key]) input.value = socials[input.dataset.key];
  });
}

window.saveSocials = function() {
  let socials = {};
  document.querySelectorAll('.social-input').forEach(input => {
    socials[input.dataset.key] = input.value.trim();
  });
  localStorage.setItem('ws_social_v1', JSON.stringify(socials));
  alert('✅ Social links saved!');
}

window.generateHash = async function() {
  const pwd = document.getElementById('newPwd').value;
  if (!pwd) return;
  const hash = await WS_SECURITY.sha256(pwd);
  const res = document.getElementById('hashResult');
  res.style.display = 'block';
  res.innerHTML = `Copy this hash: <br><code>${hash}</code>`;
}

window.clearAllData = function() {
  if (!confirm('⚠️ Are you sure? This will delete ALL settings from this browser.')) return;
  localStorage.removeItem('ws_content_v1');
  localStorage.removeItem('ws_ads_v1');
  localStorage.removeItem('ws_live_v1');
  localStorage.removeItem('ws_social_v1');
  alert('All local data cleared.');
  location.reload();
}

// ---------- Init ----------
loadInquiries();
loadContent();
loadAds();
loadSessions();
loadSocials();

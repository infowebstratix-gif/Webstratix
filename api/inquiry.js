// Vercel Serverless Function: POST /api/inquiry
// Emails the inquiry to you via Resend (https://resend.com).
// Required env vars (Vercel -> Project Settings -> Environment Variables):
//   RESEND_API_KEY   your Resend API key
//   INQUIRY_TO       where inquiries are delivered (e.g. info.webstratix@gmail.com)
// Optional: INQUIRY_FROM (default "Webstratix <onboarding@resend.dev>")
const hits = new Map(); // best-effort per-instance rate limit

const clean = (v, max) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/javascript:/gi, '').trim().slice(0, max);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 5) return res.status(429).json({ ok: false, error: 'Too many requests' });
  recent.push(now); hits.set(ip, recent);

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object') return res.status(400).json({ ok: false });

  const d = {
    name: clean(b.name, 80), email: clean(b.email, 120), phone: clean(b.phone, 20),
    company: clean(b.company, 120), service: clean(b.service, 40), budget: clean(b.budget, 40),
    message: clean(b.message, 1000), nda: !!b.nda
  };
  if (d.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) || d.message.length < 10 || !d.service)
    return res.status(400).json({ ok: false, error: 'Invalid input' });

  const key = process.env.RESEND_API_KEY, to = process.env.INQUIRY_TO;
  if (!key || !to) return res.status(503).json({ ok: false, error: 'Email is not configured' });

  const rows = [['Name', d.name], ['Email', d.email], ['Phone', d.phone || '—'], ['Company', d.company || '—'],
    ['Service', d.service], ['Budget', d.budget || '—'], ['NDA requested', d.nda ? 'Yes' : 'No']];
  const html = '<h2>New inquiry — Webstratix</h2><table cellpadding="6">' +
    rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${esc(r[1])}</td></tr>`).join('') +
    `</table><h3>Message</h3><p style="white-space:pre-wrap">${esc(d.message)}</p>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.INQUIRY_FROM || 'Webstratix <onboarding@resend.dev>',
        to: [to], reply_to: d.email, subject: `New inquiry from ${d.name} — ${d.service}`, html
      })
    });
    if (!r.ok) return res.status(502).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(502).json({ ok: false }); }
};

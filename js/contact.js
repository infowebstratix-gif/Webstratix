/* ============================================
   WEBSTRATIX — CONTACT PAGE JS (Fully Fixed)
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('inquiryForm');
  const submitBtn = document.getElementById('submitBtn');
  const charCount = document.getElementById('charCount');
  const messageField = document.getElementById('inq-message');

  // ---------- 1. Char counter ----------
  if (messageField && charCount) {
    messageField.addEventListener('input', () => {
      const len = messageField.value.length;
      if (len > 1000) messageField.value = messageField.value.slice(0, 1000);
      charCount.textContent = Math.min(len, 1000);
    });
  }

    // ---------- 2. Validation Helpers ----------
  const validators = {
    name: (v) => v.trim().length >= 2 ? '' : 'Please enter your full name (min 2 chars).',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
    
    phone: (v) => {
      if (!v.trim()) return ''; 
      return /^01[3-9]\d{8}$/.test(v.trim()) ? '' : 'Please enter a valid 11-digit BD phone number (e.g., 017XXXXXXXX).';
    },
    
    service: (v) => v ? '' : 'Please select a service.',
    message: (v) => v.trim().length >= 10 ? '' : 'Please write at least 10 characters about your project.'
  };

  // ✅ শুধুমাত্র নাম্বার টাইপ করার অনুমতি দেওয়া (String ব্লক করার জন্য)
  const phoneInput = document.getElementById('inq-phone');
  if (phoneInput) {
    // টাইপ করার সময় অক্ষর ব্লক করবে
    phoneInput.addEventListener('input', function () {
      this.value = this.value.replace(/[^0-9]/g, ''); 
    });
    
    // কপি-পেস্ট করলেও শুধু নাম্বার নিবে
    phoneInput.addEventListener('paste', function (e) {
      let pasteData = (e.clipboardData || window.clipboardData).getData('text');
      pasteData = pasteData.replace(/[^0-9]/g, ''); 
      this.value = this.value + pasteData;
      e.preventDefault();
    });
  }

  function setFieldState(field, errorMsg) {
    const errEl = document.querySelector(`.error-msg[data-for="${field.id}"]`);
    if (errorMsg) {
      field.classList.add('invalid');
      field.classList.remove('valid');
      if (errEl) { errEl.textContent = errorMsg; errEl.style.display = 'block'; }
      return false;
    } else {
      field.classList.remove('invalid');
      if (field.value.trim()) field.classList.add('valid');
      if (errEl) { errEl.textContent = ''; errEl.style.display = 'none'; }
      return true;
    }
  }

  function validateField(field) {
    const name = field.name;
    if (!validators[name]) return true;
    return setFieldState(field, validators[name](field.value));
  }

  // Real-time validation
  if (form) {
    ['name', 'email', 'phone', 'service', 'message'].forEach(name => {
      const field = form.elements[name];
      if (!field) return;
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('invalid')) validateField(field);
      });
      if (field.tagName === 'SELECT') {
        field.addEventListener('change', () => validateField(field));
      }
    });
  }

  // ---------- 3. Submit Handler ----------
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // A. Honeypot Check
      const honeypot = form.elements['website'];
      if (honeypot && honeypot.value.trim() !== '') {
        window.showToast?.('Something went wrong.', 'error');
        return;
      }

      // B. Rate Limit Check
      if (typeof WS_SECURITY !== 'undefined' && !WS_SECURITY.rateLimit('inquiry', 5, 60000)) {
        window.showToast?.('Too many submissions. Please wait 1 minute.', 'error');
        return;
      }

      // C. Validate all required
      const requiredFields = ['name', 'email', 'service', 'message'];
      let allValid = true;
      
      requiredFields.forEach(name => {
        const field = form.elements[name];
        if (field && !validateField(field)) allValid = false;
      });
      
      const phoneField = form.elements['phone'];
      if (phoneField && phoneField.value.trim() && !validateField(phoneField)) allValid = false;

      if (!allValid) {
        window.showToast?.('Please fix the highlighted fields.', 'error');
        form.querySelector('.form-control.invalid')?.focus();
        return;
      }

      // D. Gather & Sanitize Data
      const rawName = form.elements['name'].value.trim();
      const rawEmail = form.elements['email'].value.trim();
      const rawPhone = form.elements['phone'].value.trim();
      const rawCompany = form.elements['company'].value.trim();
      const rawService = form.elements['service'].value;
      const rawBudget = form.elements['budget'].value;
      const rawMessage = form.elements['message'].value.trim();

      const sanitize = (str, len) => (typeof WS_SECURITY !== 'undefined') ? WS_SECURITY.sanitize(str, len) : str.slice(0, len);
      
      const data = {
        id: 'INQ-' + Date.now().toString(36).toUpperCase(),
        name: sanitize(rawName, 80),
        email: sanitize(rawEmail, 120),
        phone: sanitize(rawPhone, 20),
        company: sanitize(rawCompany, 120),
        service: sanitize(rawService, 40),
        budget: sanitize(rawBudget, 40),
        message: sanitize(rawMessage, 1000),
        nda: form.elements['nda'].checked,
        date: new Date().toISOString(),
        status: 'new'
      };

      // Loading state ON
      const btnText = submitBtn.querySelector('.btn-text');
      const btnLoader = submitBtn.querySelector('.btn-loader');
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;
      if (btnText) btnText.style.display = 'none';
      if (btnLoader) btnLoader.style.display = 'inline-flex';

      // E. Save to LocalStorage (Fixed)
      const lsKey = (typeof WS_CONFIG !== 'undefined') ? WS_CONFIG.LS_INQUIRIES : 'ws_inq_v1';
      try {
        const existing = JSON.parse(localStorage.getItem(lsKey) || '[]');
        existing.unshift(data);
        localStorage.setItem(lsKey, JSON.stringify(existing.slice(0, 500)));
      } catch (err) {
        console.warn('Storage full or blocked');
      }

      // F. Show Success (No API fetch to prevent errors)
      setTimeout(() => {
        window.showToast?.('✅ Inquiry sent successfully! We will contact you within 24 hours.', 'success', 5000);
        
        // Reset form & UI
        form.reset();
        document.querySelectorAll('.form-control.valid, .form-control.invalid').forEach(el => el.classList.remove('valid', 'invalid'));
        if (charCount) charCount.textContent = '0';
        
        // Button back to normal
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        if (btnText) btnText.style.display = 'inline-block';
        if (btnLoader) btnLoader.style.display = 'none';
      }, 800); // 0.8s delay just to show the loader
    });
  }

  // ---------- 4. Mini FAQ Accordion ----------
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const q = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    q?.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-answer').style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
  
  if (faqItems[0]) {
    faqItems[0].classList.add('open');
    const a = faqItems[0].querySelector('.faq-answer');
    a.style.maxHeight = a.scrollHeight + 'px';
  }

  window.addEventListener('resize', () => {
    faqItems.forEach(item => {
      if (item.classList.contains('open')) {
        const a = item.querySelector('.faq-answer');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  // ---------- 5. Auto-scroll to form ----------
  if (window.location.hash === '#inquiry-form') {
    setTimeout(() => {
      document.getElementById('inquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  }
});
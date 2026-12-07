/* ============================================
   WEBSTRATIX — CONTACT PAGE JS (Supabase Integration)
   ============================================ */

// ⚠️ এখানে আপনার Supabase URL এবং Publishable Key বসান
const SUPABASE_URL = 'https://jktrjiokprsyqocgxwia.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_iZidGwZoc11m_f9DLWJonQ_CN38mX78';

// Supabase ক্লায়েন্ট তৈরি
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('inquiryForm');
  const submitBtn = document.getElementById('submitBtn');
  const charCount = document.getElementById('charCount');
  const messageField = document.getElementById('inq-message');

  // ১. Character Counter
  if (messageField && charCount) {
    messageField.addEventListener('input', () => {
      const len = messageField.value.length;
      if (len > 1000) messageField.value = messageField.value.slice(0, 1000);
      charCount.textContent = Math.min(len, 1000);
    });
  }

  // ২. Phone Number Filter (শুধু নাম্বার টাইপ)
  const phoneInput = document.getElementById('inq-phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      this.value = this.value.replace(/[^0-9]/g, ''); 
    });
    phoneInput.addEventListener('paste', function (e) {
      let pasteData = (e.clipboardData || window.clipboardData).getData('text');
      pasteData = pasteData.replace(/[^0-9]/g, ''); 
      this.value = this.value + pasteData;
      e.preventDefault();
    });
  }

  // ৩. Validators
  const validators = {
    name: (v) => v.trim().length >= 2 ? '' : 'Please enter your full name (min 2 chars).',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
    phone: (v) => {
      if (!v.trim()) return ''; 
      return /^01[3-9]\d{8}$/.test(v.trim()) ? '' : 'Please enter a valid 11-digit BD phone number.';
    },
    service: (v) => v ? '' : 'Please select a service.',
    message: (v) => v.trim().length >= 10 ? '' : 'Please write at least 10 characters.'
  };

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

  // রিয়েল-টাইম ভ্যালিডেশন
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

  // ৪. Submit Handler (Supabase)
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Honeypot Check
      const honeypot = form.elements['website'];
      if (honeypot && honeypot.value.trim() !== '') return window.showToast?.('Spam detected.', 'error');

      // Validate Form
      const requiredFields = ['name', 'email', 'service', 'message'];
      let allValid = true;
      requiredFields.forEach(name => {
        if (!validateField(form.elements[name])) allValid = false;
      });
      const phoneField = form.elements['phone'];
      if (phoneField && phoneField.value.trim() && !validateField(phoneField)) allValid = false;

      if (!allValid) {
        window.showToast?.('Please fix the highlighted fields.', 'error');
        return form.querySelector('.form-control.invalid')?.focus();
      }

      // Get Data
      const data = {
        name: form.elements['name'].value.trim(),
        email: form.elements['email'].value.trim(),
        phone: form.elements['phone'].value.trim(),
        company: form.elements['company'].value.trim(),
        service: form.elements['service'].value,
        budget: form.elements['budget'].value,
        message: form.elements['message'].value.trim(),
        nda: form.elements['nda'].checked,
        status: 'new'
      };

      // Loader ON
      const btnText = submitBtn.querySelector('.btn-text');
      const btnLoader = submitBtn.querySelector('.btn-loader');
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;
      if (btnText) btnText.style.display = 'none';
      if (btnLoader) btnLoader.style.display = 'inline-flex';

      // ✅ Send to Supabase
      try {
        const { data: insertedData, error } = await supabaseClient
          .from('inquiries')
          .insert([data]);

        if (error) throw error;

        // সফল হলে
        window.showToast?.('✅ Inquiry sent successfully! We will contact you within 24 hours.', 'success', 5000);
        form.reset();
        document.querySelectorAll('.form-control.valid, .form-control.invalid').forEach(el => el.classList.remove('valid', 'invalid'));
        if (charCount) charCount.textContent = '0';
        
      } catch (err) {
        console.error('Error:', err);
        window.showToast?.('❌ Failed to send inquiry. Please try again.', 'error');
      } finally {
        // Loader OFF
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        if (btnText) btnText.style.display = 'inline-block';
        if (btnLoader) btnLoader.style.display = 'none';
      }
    });
  }

  // ৫. FAQ Accordion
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

  // Auto-scroll
  if (window.location.hash === '#inquiry-form') {
    setTimeout(() => {
      document.getElementById('inquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  }
});

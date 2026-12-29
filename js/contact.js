/* ==========================================================================
   Grown Up Systems — contact.js
   Department quick-selector tabs, inline validation for Netlify enquiry form,
   and one-click pre-filled WhatsApp routing to the right desk.
   ========================================================================== */

(function () {
  'use strict';

  function initContact() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const deptSelect = document.getElementById('department');
    const tabs = document.querySelectorAll('.contact-dept-tab');
    const waBtn = document.getElementById('contact-send-whatsapp');
    const statusEl = document.getElementById('contactFormStatus');

    function getTargetNumber() {
      const val = (deptSelect?.value || '').toLowerCase();
      return val.includes('dealer') || val.includes('bulk') ? '919605567200' : '919846302700';
    }

    function syncTabFromSelect() {
      const val = deptSelect?.value || '';
      tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.deptValue === val));
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        if (deptSelect) {
          deptSelect.value = tab.dataset.deptValue;
        }
        syncTabFromSelect();
      });
    });

    deptSelect?.addEventListener('change', syncTabFromSelect);

    function setError(id, msg) {
      const input = document.getElementById(id);
      const err = form.querySelector(`[data-error-for="${id}"]`);
      if (input) input.classList.toggle('is-invalid', Boolean(msg));
      if (err) {
        err.textContent = msg || '';
        err.hidden = !msg;
      }
      return !msg;
    }

    function validate() {
      const nameVal = (document.getElementById('name')?.value || '').trim();
      const phoneVal = (document.getElementById('phone')?.value || '').trim();
      const msgVal = (document.getElementById('message')?.value || '').trim();

      const okName = setError('name', nameVal.length >= 2 ? '' : 'Please enter your name.');
      const okPhone = setError('phone', phoneVal.replace(/\D/g, '').length >= 8 ? '' : 'Please enter a valid phone or WhatsApp number.');
      const okMsg = setError('message', msgVal.length >= 6 ? '' : 'Please briefly tell us what you need.');

      return okName && okPhone && okMsg;
    }

    if (waBtn) {
      waBtn.addEventListener('click', () => {
        const nameVal = (document.getElementById('name')?.value || '').trim();
        const phoneVal = (document.getElementById('phone')?.value || '').trim();
        const locationVal = (document.getElementById('location')?.value || '').trim();
        const deptVal = deptSelect?.value || 'General Enquiry';
        const msgVal = (document.getElementById('message')?.value || '').trim();

        const lines = [
          `Hello Grown Up Systems,`,
          `Enquiry for: ${deptVal}`,
          nameVal ? `Name: ${nameVal}` : null,
          phoneVal ? `Phone: ${phoneVal}` : null,
          locationVal ? `Location: ${locationVal}` : null,
          msgVal ? `Message: ${msgVal}` : 'I would like to enquire about your products and services.'
        ].filter(Boolean);

        const url = `https://wa.me/${getTargetNumber()}?text=${encodeURIComponent(lines.join('\n'))}`;
        window.open(url, '_blank', 'noopener');
      });
    }

    form.addEventListener('submit', (e) => {
      if (!validate()) {
        e.preventDefault();
        if (statusEl) {
          statusEl.hidden = false;
          statusEl.className = 'form-status is-error';
          statusEl.textContent = 'Please fill in the highlighted fields before submitting.';
        }
        return;
      }
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.className = 'form-status is-success';
        statusEl.textContent = 'Sending your enquiry…';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initContact);
})();

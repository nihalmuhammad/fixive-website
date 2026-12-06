/**
 * Fixive site: mobile menu, WhatsApp links and the pilot request form.
 * Shared by index.html and ar/index.html.
 */

// Business WhatsApp number in international format without + or spaces, e.g. '9665XXXXXXXX'.
// While it is empty, every WhatsApp button on the site stays hidden.
const WHATSAPP_NUMBER = '971509562665';
const FORM_ENDPOINT = 'https://formsubmit.co/ajax/nhlcvsbus@gmail.com';

document.addEventListener('DOMContentLoaded', () => {
  const AR = document.documentElement.lang === 'ar';
  const t = (en, ar) => (AR ? ar : en);

  // 1. WhatsApp links
  document.querySelectorAll('[data-whatsapp]').forEach((link) => {
    if (!WHATSAPP_NUMBER) {
      link.classList.add('hidden');
      return;
    }
    // Starts with "Fixive enquiry" so it stands out from other chats on this shared number.
    const text = t(
      'Fixive enquiry (fixivetech.com)\nHello, I would like to ask about a free Fixive pilot for my fridges and freezers.',
      'استفسار Fixive (fixivetech.com)\nمرحبًا، أرغب بالسؤال عن تجربة Fixive المجانية لثلاجاتي وفريزراتي.'
    );
    link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    link.target = '_blank';
    link.rel = 'noopener';
  });

  // 2. Mobile menu
  const menuButton = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (menuButton && menu) {
    const setOpen = (open) => {
      menu.classList.toggle('hidden', !open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? t('Close menu', 'إغلاق القائمة') : t('Open menu', 'فتح القائمة'));
    };
    menuButton.addEventListener('click', () => setOpen(menu.classList.contains('hidden')));
    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  // 3. Pilot request form
  const form = document.getElementById('waitlist-form');
  const modal = document.getElementById('confirmation-modal');
  const closeButton = document.getElementById('close-modal-btn');
  const value = (id) => (document.getElementById(id)?.value || '').trim();

  const closeModal = () => modal && modal.classList.add('hidden');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = value('form-name');
      const brand = value('form-brand');
      const city = value('form-city');
      const units = value('form-units');
      const whatsapp = value('form-whatsapp');

      if (!name || !brand || !whatsapp) {
        alert(t('Please fill out all required fields.', 'يرجى تعبئة جميع الحقول المطلوبة.'));
        return;
      }

      const submit = form.querySelector('button[type="submit"]');
      const label = submit ? submit.textContent : '';
      if (submit) {
        submit.disabled = true;
        submit.textContent = t('Sending…', 'جارٍ الإرسال…');
      }

      const data = new FormData(form);
      data.append('_subject', `New Fixive pilot request from ${brand} (${city}, ${units} cold units)`);
      data.append('_template', 'table');
      data.append('_captcha', 'false');

      let sent = false;
      try {
        const response = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
        const result = await response.json();
        if (result && result.success === 'false' && result.message && result.message.includes('Activation')) {
          // FormSubmit needs the inbox owner to activate this domain once; its own page explains this.
          console.warn('FormSubmit activation required for', window.location.origin);
          form.submit();
          return;
        }
        sent = response.ok && result && result.success !== 'false';
        if (!sent) throw new Error(result && result.message ? result.message : `HTTP ${response.status}`);
      } catch (err) {
        console.warn('Pilot request failed:', err);
        alert(t('We could not send your request. Please try again, or contact Fixive by email.', 'تعذّر إرسال طلبك. حاول مرة أخرى أو تواصل مع Fixive بالبريد الإلكتروني.'));
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.textContent = label;
        }
      }

      if (!sent || !modal) return;
      document.getElementById('modal-user-name').textContent = name;
      document.getElementById('modal-brand-name').textContent = brand;
      document.getElementById('modal-city').textContent = document.getElementById('form-city').selectedOptions[0]?.textContent || city;
      modal.classList.remove('hidden');
      closeButton && closeButton.focus();
      form.reset();
    });
  }

  if (modal) {
    closeButton && closeButton.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }
});

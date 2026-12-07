(() => {
  'use strict';
  const form = document.querySelector('#mb-contact-form');
  if (!form) return;
  const endpoint = new URL('api/contact', document.currentScript.src);
  const status = form.querySelector('#mb-form-status');
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Wysyłamy wiadomość…';
    status.dataset.state = 'sending';
    try {
      const fields = Object.fromEntries(new FormData(form));
      fields.source = location.pathname;
      fields.unit = form.dataset.unit || document.body.dataset.unit || '';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify(fields),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || 'Nie udało się wysłać wiadomości. Spróbuj ponownie.');
      }
      form.reset();
      status.dataset.state = 'success';
      status.textContent = 'Wiadomość została wysłana pomyślnie. Dziękujemy za kontakt.';
    } catch (error) {
      status.dataset.state = 'error';
      status.textContent = error instanceof TypeError
        ? 'Nie udało się połączyć z serwerem. Spróbuj ponownie lub zadzwoń pod 888 610 648.'
        : error.message;
    } finally {
      submit.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
})();

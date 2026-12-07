(() => {
  'use strict';
  const form = document.querySelector('#mb-contact-form');
  if (!form) return;
  const endpoint = new URL('api/contact', document.currentScript.src);
  const status = form.querySelector('#mb-form-status');
  const submit = form.querySelector('button[type="submit"]');
  if (typeof HTMLDialogElement !== 'undefined') {
    const dialog = document.createElement('dialog');
    dialog.className = 'mb-contact-dialog';
    dialog.setAttribute('aria-labelledby', 'mb-contact-title');
    dialog.innerHTML = '<div class="mb-contact-dialog-content">' +
      '<div class="mb-contact-dialog-header"><h2 id="mb-contact-title">Napisz do nas</h2>' +
      '<button class="mb-contact-close" type="button">Zamknij</button></div></div>';

    const trigger = document.createElement('button');
    trigger.className = 'mb-contact-trigger';
    trigger.type = 'button';
    trigger.textContent = 'Napisz do nas';
    trigger.setAttribute('aria-haspopup', 'dialog');
    form.replaceWith(trigger);
    dialog.querySelector('.mb-contact-dialog-content').append(form);
    document.body.append(dialog);

    let opener;
    function openDialog(control) {
      if (dialog.open) return;
      opener = control;
      dialog.showModal();
    }

    trigger.addEventListener('click', () => openDialog(trigger));
    for (const link of document.querySelectorAll('a[href="#kontakt"]')) {
      if (link.textContent.trim() !== 'Napisz do nas') continue;
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openDialog(link);
      });
    }
    dialog.querySelector('.mb-contact-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => opener?.focus({preventScroll: true}));
  }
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

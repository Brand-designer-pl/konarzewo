(() => {
  'use strict';

  const links = [...document.querySelectorAll('.mosina-gallery a:has(img)')];
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'mosina-lightbox';
  dialog.setAttribute('aria-label', 'Galeria inwestycji');
  dialog.innerHTML = `
    <div class="mosina-lightbox-content">
      <button class="mosina-lightbox-close" type="button" autofocus>Zamknij</button>
      <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
      <div class="mosina-lightbox-controls">
        <button type="button" data-step="-1">Poprzednie</button>
        <span data-counter></span>
        <button type="button" data-step="1">Następne</button>
      </div>
    </div>`;
  document.body.append(dialog);

  const image = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  const counter = dialog.querySelector('[data-counter]');
  let selected = 0;
  let trigger;

  function show(index) {
    selected = (index + links.length) % links.length;
    const link = links[selected];
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
    counter.textContent = (selected + 1) + ' / ' + links.length;
    image.src = link.href;
  }

  links.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      show(index);
      dialog.showModal();
    });
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  for (const button of dialog.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => show(selected + Number(button.dataset.step)));
  }
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(selected + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    trigger?.focus({ preventScroll: true });
  });
})();

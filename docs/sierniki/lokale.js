(() => {
  'use strict';
  const units = [...document.querySelectorAll('.sier-unit input')];
  const money = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0 });
  const date = new Intl.DateTimeFormat('pl-PL');
  const statuses = { available: 'Dostępny', reserved: 'Zarezerwowany', sold: 'Sprzedany' };
  const historyList = document.querySelector('[data-sier-history]');
  const historyEmpty = document.querySelector('[data-sier-history-empty]');

  function selectionName(unit) {
    const card = unit.closest('.sier-unit');
    const building = card.querySelector('[data-unit-building]').textContent;
    const label = card.querySelector('[data-unit-label]').textContent;
    return building + ' · ' + label.toLowerCase();
  }

  function renderSelection() {
    const selected = units.find(unit => unit.checked);
    const card = selected.closest('.sier-unit');
    document.querySelector('#mb-contact-form').dataset.unit = selected.value;
    for (const unit of units) {
      unit.closest('.sier-unit').querySelector('[data-unit-action]').textContent =
        unit === selected ? 'Wybrany lokal' : 'Wybierz lokal';
    }
    document.querySelector('[data-sier-selection]').textContent = selectionName(selected);
    document.querySelector('.sier-sticky-total').textContent = card.querySelector('[data-unit-price]').textContent;
    const history = window.mbOffers?.get(selected.value)?.history ?? [];
    const items = [...history].reverse().map(entry => {
      const item = document.createElement('li');
      item.textContent = date.format(new Date(entry.at)) + ' — ' + money.format(entry.price);
      return item;
    });
    historyList.replaceChildren(...items);
    historyList.hidden = items.length === 0;
    historyEmpty.hidden = items.length !== 0;
  }

  function renderOffers() {
    for (const unit of units) {
      const offer = window.mbOffers?.get(unit.value);
      if (!offer) continue;
      const card = unit.closest('.sier-unit');
      card.querySelector('[data-unit-price]').textContent = money.format(offer.price);
      const status = card.querySelector('[data-unit-status]');
      status.textContent = statuses[offer.status];
      status.hidden = false;
    }
    renderSelection();
  }

  for (const unit of units) unit.addEventListener('change', renderSelection);
  for (const link of document.querySelectorAll('[data-sier-contact]')) {
    link.addEventListener('click', () => {
      const message = document.querySelector('#mb-contact-form textarea');
      if (message.value.trim() === '' || message.value === message.dataset.sierPrefill) {
        const selected = units.find(unit => unit.checked);
        message.value = 'Interesuje mnie inwestycja Sierniki, ' + selectionName(selected).toLowerCase() + '.';
        message.dataset.sierPrefill = message.value;
      }
    });
  }
  window.addEventListener('offersready', renderOffers);
  renderOffers();
})();

(() => {
  'use strict';
  const price = new Intl.NumberFormat('pl-PL', {style:'currency', currency:'PLN', maximumFractionDigits:0});
  const statuses = {available:'Dostępny', reserved:'Zarezerwowany', sold:'Sprzedany', pending:'Dostępność do potwierdzenia'};
  async function fetchOffers() {
    const response = await fetch(window.MB_OFFERS_URL || '../data/offers.json', {cache:'no-store'});
    if (!response.ok) throw new Error('Nie udało się odczytać ofert.');
    const {offers} = await response.json();
    return offers;
  }
  function displayPrice(offer) {
    return Number.isFinite(offer.price) ? price.format(offer.price) : 'Cena do potwierdzenia';
  }
  const offerId = document.body.dataset.unit;
  if (offerId) {
    const controls = document.querySelector('.sz-floor-controls');
    const tabs = [...controls.querySelectorAll('[role="tab"]')];

    function selectFloor(index) {
      tabs.forEach((tab, position) => {
        const active = position === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectFloor(index));
      tab.addEventListener('keydown', event => {
        const indices = {
          ArrowRight: (index + 1) % tabs.length,
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
        };
        if (!Object.hasOwn(indices, event.key)) return;
        event.preventDefault();
        const next = indices[event.key];
        selectFloor(next);
        tabs[next].focus();
      });
    });
    controls.hidden = false;
    selectFloor(0);

    fetchOffers().then(offers => {
      const offer = offers.find(item => item.id === offerId);
      if (!offer) return;
      document.querySelector('[data-detail-price]').textContent = displayPrice(offer);
      document.querySelector('[data-detail-status]').textContent = statuses[offer.status] ?? statuses.pending;
    }).catch(() => {});
    return;
  }
  const mapLinks = [...document.querySelectorAll('.sz-map-link')];
  const cards = new Map([...document.querySelectorAll('[data-unit]')].map(card => [card.dataset.unit, card]));
  const panel = document.querySelector('#wybrany');
  let selected = mapLinks[0].hash.slice(1);
  let entries = new Map();

  function select(id, focus = false) {
    const card = cards.get(id);
    if (!card) return;
    selected = id;
    for (const link of [...mapLinks, ...cards.values()]) {
      const current = link.dataset.unit === id || link.hash === '#' + id;
      if (current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    const label = card.children[1].textContent + ' · ' + card.querySelector('strong').textContent.toLowerCase();
    panel.querySelector('h3').textContent = label;
    panel.querySelector('[data-selected-price]').textContent = card.querySelector('[data-price]').textContent;
    panel.querySelector('[data-selected-status]').textContent = statuses[entries.get(id)?.status] ?? statuses.pending;
    panel.querySelector('[data-unit-page]').href = card.href;
    document.querySelector('#mb-contact-form').dataset.unit = id;
    if (focus) panel.focus();
  }

  for (const link of mapLinks) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(link.hash.slice(1), true);
    });
  }
  select(cards.has(location.hash.slice(1)) ? location.hash.slice(1) : selected);
  fetchOffers().then(offers => {
      entries = new Map(offers.filter(offer => cards.has(offer.id)).map(offer => [offer.id, offer]));
      for (const [id, offer] of entries) {
        cards.get(id).querySelector('[data-price]').textContent = displayPrice(offer);
      }
      select(selected);
    }).catch(() => {});
})();

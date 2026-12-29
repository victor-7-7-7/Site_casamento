/* Reservas confirmadas pelo servidor; nenhum dado pessoal em armazenamento do navegador. */
(() => {
  'use strict';
  const c = window.WEDDING_CONFIG;
  if (!c) return;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const t = (key, values = {}) => String(c.copy?.reservations?.[key] || key)
    .replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match));
  const notice = $('#gift-catalog-notice');
  if (c.giftCatalog?.demo !== false) { notice.textContent = t('demo'); return; }
  const https = value => { try { const url = new URL(value); return url.protocol === 'https:' ? url.href.replace(/\/$/, '') : ''; } catch { return ''; } };
  const api = window.WEDDING_API;
  const money = value => new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'}).format(value / 100);
  const make = (tag, className = '', text) => { const el = document.createElement(tag); el.className = className; if (text !== undefined) el.textContent = text; return el; };
  const dialog = $('#reservation-dialog'), form = $('#reservation-form'), status = $('#reservation-status'), submit = $('#reservation-submit');
  let gifts = [], filter = 'all', selected, trigger, sending = false, loaded = false, requestId = '', fingerprint = '', refreshing = false;
  function uuid() {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16)); bytes[6] = (bytes[6] & 15) | 64; bytes[8] = (bytes[8] & 63) | 128;
    return [...bytes].map((value, index) => ([4,6,8,10].includes(index) ? '-' : '') + value.toString(16).padStart(2, '0')).join('');
  }
  function appendLink(body, address, label) {
    if (!https(address)) return;
    const link = make('a', 'text-link', label);
    link.href = address; link.target = '_blank'; link.rel = 'noopener noreferrer';
    body.append(link);
  }
  let purchase = false;
  function openReservation(gift, button, confirming = false) {
    purchase = confirming;
    selected = gift; trigger = button; requestId = ''; fingerprint = ''; form.reset(); form.hidden = false;
    status.textContent = ''; status.className = ''; submit.disabled = false; submit.textContent = purchase ? 'Confirmar que já comprei' : t('submit');
    $('#reservation-title').textContent = purchase ? 'Já comprei este presente' : t('title');
    $('#reservation-instructions').textContent = purchase ? 'Confirme apenas uma compra já realizada na loja. Se reservou antes, informe o código e a quantidade da reserva.' : t('instructions');
    $('#purchase-receipt-field').hidden = !purchase;
    $('#purchase-receipt').required = purchase && gift.remaining === 0;
    $('#reservation-gift-name').textContent = gift.name;
    $('#reservation-quantity').value = '1'; $('#reservation-quantity').max = String(purchase ? gift.quantity : gift.remaining);
    dialog.showModal(); document.body.style.overflow = 'hidden'; $('#reservation-name').focus();
  }
  function render() {
    const container = $('#gift-list'); container.replaceChildren();
    const visible = gifts.filter(gift => filter === 'all' || gift.status === filter);
    $('#gift-empty').hidden = visible.length > 0; if (!visible.length) $('#gift-empty').textContent = gifts.length ? c.copy.gifts.empty : t('empty');
    for (const gift of visible) {
      const card = make('article', `gift-card${gift.status === 'ganhamos' ? ' received' : ''}`); card.dataset.status = gift.status;
      const img = make('img'); img.width = 500; img.height = 435; img.loading = 'lazy'; img.decoding = 'async'; img.alt = gift.name;
      img.src = typeof gift.image === 'string' && /^(assets\/|https:\/\/)/.test(gift.image) ? gift.image : 'assets/images/presente.svg';
      img.addEventListener('error', () => { img.src = 'assets/images/presente.svg'; }, {once: true});
      const body = make('div', 'gift-body');
      body.append(make('span', 'gift-kind', t(gift.kind === 'symbolic' ? 'symbolic' : 'traditional')),
        make('span', 'gift-status', c.copy.gifts.states[gift.status]), make('h3', '', gift.name));
      if (gift.description) body.append(make('p', '', gift.description));
      const offer = gift.offer || {};
      if (offer.note) body.append(make('p', 'small', offer.note));
      if (Number.isInteger(offer.original_cents)) body.append(make('small', '', 'Preço anterior: ' + money(offer.original_cents)));
      const price = gift.price_cents === null ? 'Preço não informado' : money(gift.price_cents);
      body.append(make('strong', 'gift-price', Number.isInteger(offer.max_cents) ? price + ' a ' + money(offer.max_cents) : price));
      if (offer.discount) body.append(make('small', '', 'Desconto anunciado: ' + offer.discount));
      if (offer.coupon) body.append(make('p', 'small', 'Cupom anunciado: ' + offer.coupon));
      appendLink(body, gift.url, 'Ver na loja ↗');
      appendLink(body, offer.coupon_url, 'Ver cupom ↗');
      if (gift.quantity === null || offer.unidentified) {
        body.append(make('p', 'small', offer.unidentified ? 'Aguardando identificação do produto.' : 'Quantidade desejada a definir pelo casal.'));
        const bought = make('button', 'text-link purchase-gift', 'Já comprei este presente');
        bought.type = 'button'; bought.disabled = true; body.append(bought);
      } else {
        if (gift.purchased || gift.reserved) body.append(make('p', 'small', `Comprados: ${gift.purchased || 0} · Reservados: ${gift.reserved || 0}`));
        if (gift.remaining > 0) {
          body.append(make('p', 'gift-availability', t('availability', {count: gift.remaining})));
          const button = make('button', 'button reserve-gift', t('reserve')); button.type = 'button'; button.disabled = !loaded;
          button.addEventListener('click', () => openReservation(gift, button)); body.append(button);
        }
        if (gift.status !== 'ganhamos') {
          const bought = make('button', 'text-link purchase-gift', 'Já comprei este presente');
          bought.type = 'button'; bought.disabled = !loaded;
          bought.addEventListener('click', () => openReservation(gift, bought, true)); body.append(bought);
        }
      }
      card.append(img, body); container.append(card);
    }
  }
  async function refresh() {
    if (refreshing) return;
    refreshing = true; loaded = false; $('#refresh-gifts').disabled = true; notice.textContent = t('loading'); render();
    try {
      const response = await api.request('gifts', {cache: 'no-store', signal: AbortSignal.timeout(10000)});
      if (!response.ok) throw Error('Lista indisponível');
      const result = await response.json();
      if (!Array.isArray(result.gifts) || result.gifts.length > 200 || result.gifts.some(gift => !gift || typeof gift.id !== 'string' || typeof gift.name !== 'string' || !['traditional','symbolic'].includes(gift.kind) || !['disponivel','reservado','ganhamos'].includes(gift.status) || !Number.isInteger(gift.remaining) || gift.remaining < 0 || (gift.price_cents !== null && (!Number.isInteger(gift.price_cents) || gift.price_cents < 0)))) throw Error('Lista inválida');
      gifts = result.gifts; loaded = true; notice.textContent = gifts.length ? '' : t('empty'); notice.hidden = gifts.length > 0;
    } catch { notice.hidden = false; notice.textContent = t('error'); }
    finally { refreshing = false; $('#refresh-gifts').disabled = false; render(); }
  }
  $('#refresh-gifts').hidden = false; $('#refresh-gifts').addEventListener('click', refresh);
  $$('.filter').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; render(); }));
  $('#close-reservation').addEventListener('click', () => { if (!sending) dialog.close(); });
  dialog.addEventListener('cancel', event => { if (sending) event.preventDefault(); });
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; (trigger?.isConnected ? trigger : $('#refresh-gifts')).focus(); });
  const normalizePhone = raw => {
    const digits = raw.replace(/\D/g, '');
    if (raw.trim().startsWith('+')) return /^[1-9]\d{9,14}$/.test(digits) ? `+${digits}` : '';
    if (/^\d{10,11}$/.test(digits)) return `+55${digits}`;
    return /^55\d{10,11}$/.test(digits) ? `+${digits}` : '';
  };
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (sending || !selected || !loaded || !form.reportValidity()) return;
    if ($('#reservation-website').value) return;
    const name = $('#reservation-name').value.trim().replace(/\s+/g, ' '), phone = normalizePhone($('#reservation-phone').value), quantity = Number($('#reservation-quantity').value);
    if (!/^[\p{L}\p{M}][\p{L}\p{M}'’.-]*(?:\s+[\p{L}\p{M}][\p{L}\p{M}'’.-]*)+$/u.test(name) || !phone || !Number.isInteger(quantity) || quantity < 1 || quantity > (purchase && $('#purchase-receipt').value.trim() ? selected.quantity : selected.remaining) || !$('#reservation-consent').checked) { status.className = 'error'; status.textContent = t('invalid'); return; }
    const payload = {gift_id: selected.id, full_name: name, phone, quantity, consent: true};
    if (purchase && $('#purchase-receipt').value.trim()) payload.reservation_id = $('#purchase-receipt').value.trim();
    const signature = JSON.stringify(payload);
    if (fingerprint !== signature) { requestId = uuid(); fingerprint = signature; }
    payload.request_id = requestId;
    sending = true; submit.disabled = true; $('#close-reservation').disabled = true; submit.textContent = t('sending'); status.textContent = '';
    try {
      const response = await api.request(purchase ? 'purchases' : 'reservations', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload), signal: AbortSignal.timeout(15000)});
      if (!response.ok) {
        status.className = 'error'; status.textContent = t(response.status === 409 || response.status === 404 ? 'conflict' : response.status === 429 ? 'rateLimit' : 'networkError');
        if (response.status === 409 || response.status === 404) { await refresh(); selected = gifts.find(gift => gift.id === selected.id) || {...selected, remaining: 0}; $('#reservation-quantity').max = String(purchase ? selected.quantity : selected.remaining); }
        return;
      }
      const result = await response.json();
      if (result.saved !== true || !result.reservation_id || typeof result.reservation_id !== 'string' || (purchase && result.purchased !== true)) throw Error('Sem confirmação');
      form.reset(); form.hidden = true; status.className = 'success'; status.textContent = purchase ? 'Compra confirmada. Obrigado por nos presentear!' : t('success') + ' Guarde seu código para confirmar a compra: ' + result.reservation_id; await refresh();
    } catch { status.className = 'error'; status.textContent = t('networkError'); }
    finally { sending = false; submit.disabled = false; $('#close-reservation').disabled = false; submit.textContent = purchase ? 'Confirmar que já comprei' : t('submit'); }
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !dialog.open) refresh(); });
  refresh();
})();

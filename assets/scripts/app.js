(() => {
  'use strict';
  const c = window.WEDDING_CONFIG;
  if (!c) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const configValue = path => path.split('.').reduce((value, key) => value?.[key], c);
  const textFor = (path, fallback = '') => {
    const value = configValue(path);
    return typeof value === 'string' && value.trim() ? value : fallback;
  };
  const formatText = (path, fallback, values) => textFor(path, fallback)
    .replace(/\{(\w+)\}/g, (match, key) => Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match);
  const money = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const webUrl = value => {
    try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
    catch { return ''; }
  };
  const imageUrl = value => {
    if (typeof value !== 'string') return 'assets/images/foto-placeholder.svg';
    return /^(assets\/|https:\/\/)/.test(value) ? value : 'assets/images/foto-placeholder.svg';
  };
  function photo(img, data) {
    img.alt = data?.alt || textFor('copy.accessibility.photoMissing', 'Foto do casal a adicionar');
    img.decoding = 'async';
    // Arquivos locais mantêm a origem; fotos Unsplash recebem variantes
    // adequadas ao tamanho exibido, sem modificar config.js.
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    const source = imageUrl(data?.src);
    try {
      const url = new URL(source);
      if (url.hostname === 'images.unsplash.com') {
        const maxWidth = Number(url.searchParams.get('w')) || 1200;
        const widths = [...new Set([320, 480, 700, 960, 1440, 1920, maxWidth])]
          .filter(width => width <= maxWidth).sort((a, b) => a - b);
        img.srcset = widths.map(width => {
          const variant = new URL(url);
          variant.searchParams.set('w', width);
          return `${variant.href} ${width}w`;
        }).join(', ');
        img.sizes = img.matches('.hero-photo')
          ? '100vw'
          : '(min-width: 1000px) 480px, (min-width: 761px) 42vw, 85vw';
      }
    } catch { /* Caminhos locais não precisam de variantes. */ }
    img.addEventListener('error', () => {
      img.removeAttribute('srcset');
      img.src = 'assets/images/foto-placeholder.svg';
      img.alt = textFor('copy.accessibility.photoFallback', 'Espaço reservado para uma fotografia do casal');
    }, { once: true });
    img.src = imageUrl(data?.src);
    if (data?.position) img.style.objectPosition = data.position;
  }
  c.couple = `${c.bride} & ${c.groom}`;
  const eventDate = c.dateISO ? new Date(c.dateISO) : null;
  const validDate = eventDate && Number.isFinite(eventDate.getTime());
  if (validDate) {
    try {
      c.dateLabel = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: c.timeZone }).format(eventDate);
      c.timeLabel = formatText('copy.location.ceremonyTime', 'Cerimônia às {time}', { time: new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: c.timeZone }).format(eventDate) });
    } catch { /* Mantém os rótulos editáveis se o fuso for inválido. */ }
  }
  document.title = `${c.couple} | ${textFor('copy.site.titleSuffix', 'Nosso casamento')}`;
  $$('[data-text]').forEach(el => {
    const value = configValue(el.dataset.text);
    if (typeof value === 'string') el.textContent = value;
  });
  [['data-placeholder', 'placeholder'], ['data-label', 'aria-label'], ['data-content', 'content']].forEach(([binding, attribute]) => {
    $$(`[${binding}]`).forEach(el => {
      const value = configValue(el.getAttribute(binding));
      if (typeof value === 'string') el.setAttribute(attribute, value);
    });
  });
  $$('[data-optional]').forEach(el => {
    const value = configValue(el.dataset.optional);
    el.hidden = typeof value === 'string' ? !value.trim()
      : !value || !Object.values(value).some(item => typeof item === 'string' && item.trim());
  });
  $$('[data-photo]').forEach(img => {
    const key = img.dataset.photo;
    const data = key === 'invitation' && !c.photos.invitation?.src ? c.photos.old : c.photos[key];
    if (!data && img.getAttribute('src')) return;
    photo(img, data);
  });
  // A identificação por foto evita marcar a fotografia real da abertura como exemplo.
  $('.photo-note').hidden = !(c.photos.hero.illustrative ?? c.photosAreIllustrative);
  $$('[data-map]').forEach(link => {
    const mapUrl = webUrl(link.dataset.map === 'reception' ? c.reception?.mapUrl : c.venue.mapUrl);
    if (mapUrl) { link.href = mapUrl; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    else { link.removeAttribute('href'); link.hidden = true; link.setAttribute('aria-disabled', 'true'); link.textContent = textFor('copy.location.noMap', 'Localização em breve'); }
  });
  const schedule = Array.isArray(c.schedule) ? c.schedule.filter(item => item && typeof item.title === 'string' && item.title.trim()) : [];
  const scheduleSection = $('#programacao');
  scheduleSection.hidden = schedule.length === 0;
  schedule.forEach(item => {
    const row = make('li'), details = make('div');
    if (typeof item.time === 'string' && item.time.trim()) row.append(make('span', 'event-time', item.time));
    else row.classList.add('without-time');
    details.append(make('h3', '', item.title));
    if (typeof item.description === 'string' && item.description.trim()) details.append(make('p', 'personal-copy', item.description));
    row.append(details); $('#event-schedule').append(row);
  });

  const toggle = $('.menu-toggle'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? textFor('copy.accessibility.closeMenu', 'Fechar menu') : textFor('copy.accessibility.openMenu', 'Abrir menu'));
  }
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', event => { if (!event.target.closest('.header')) setMenu(false); });
  matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));

  function updateCountdown() {
    if (!validDate) return;
    const remaining = Math.max(0, Math.floor((eventDate.getTime() - Date.now()) / 1000));
    const parts = { days: Math.floor(remaining / 86400), hours: Math.floor(remaining / 3600) % 24, minutes: Math.floor(remaining / 60) % 60, seconds: remaining % 60 };
    Object.entries(parts).forEach(([id, value]) => { $(`#${id}`).textContent = String(value).padStart(2, '0'); });
    return remaining;
  }
  updateCountdown();
  if (validDate && eventDate.getTime() > Date.now()) {
    const timer = setInterval(() => { if (updateCountdown() === 0) clearInterval(timer); }, 1000);
  }
  if (validDate) {
    $('#save-date').hidden = false;
    $('#save-date').addEventListener('click', () => {
      const escapeICS = value => String(value).replace(/\\/g, '\\\\').replace(/\r?\n|\r/g, '\\n').replace(/[,;]/g, '\\$&');
      const stamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      // Dobrar por bytes mantém nomes acentuados dentro do limite do formato ICS.
      const fold = line => {
        let result = '', length = 0;
        for (const char of line) {
          const size = new TextEncoder().encode(char).length;
          if (length + size > 74) { result += '\r\n '; length = 1; }
          result += char; length += size;
        }
        return result;
      };
      const content = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nosso casamento//PT-BR', 'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT', `UID:casamento-${eventDate.getTime()}@nosso-casamento`, `DTSTAMP:${stamp(new Date())}`,
        `DTSTART:${stamp(eventDate)}`, `SUMMARY:${escapeICS(formatText('copy.location.calendarSummary', 'Casamento de {names}', { names: c.couple }))}`,
        `LOCATION:${escapeICS(`${c.venue.name}, ${c.venue.address}`)}`, `DESCRIPTION:${escapeICS(c.welcome)}`,
        'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
      const url = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' }));
      const link = make('a'); link.href = url; link.download = 'nosso-casamento.ics';
      document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
  function openEnvelope() {
    $('#envelope').classList.add('open');
    $('#open-envelope').setAttribute('aria-expanded', 'true');
    $('#open-envelope').setAttribute('aria-label', textFor('copy.accessibility.openedEnvelope', 'Convite aberto'));
    $('#invitation-card').inert = false;
    $('#envelope-hint').textContent = textFor('invitation.openedHint', 'Esperamos você para celebrar com a gente.');
  }
  $('#open-envelope').addEventListener('click', openEnvelope);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: 0 });
    if (!reducedMotion) { document.body.classList.add('motion-ready'); $$('.reveal').forEach(el => observer.observe(el)); }
    const envelopeObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { openEnvelope(); envelopeObserver.disconnect(); }
    }, { threshold: 0.65 });
    envelopeObserver.observe($('#envelope'));
  }

  function renderGifts(filter = 'all') {
    if (c.giftCatalog?.demo === false) return;
    const container = $('#gift-list'); container.replaceChildren();
    const gifts = c.gifts.filter(item => filter === 'all' || item.status === filter);
    $('#gift-empty').hidden = gifts.length > 0;
    gifts.forEach(gift => {
      const status = ['disponivel', 'reservado', 'ganhamos'].includes(gift.status) ? gift.status : 'reservado';
      const card = make('article', `gift-card${status === 'ganhamos' ? ' received' : ''}`);
      card.dataset.status = status;
      const img = make('img'); img.loading = 'lazy'; img.width = 500; img.height = 435;
      photo(img, { src: gift.image, alt: gift.name });
      const body = make('div', 'gift-body');
      body.append(make('span', 'gift-status', textFor(`copy.gifts.states.${status}`, { disponivel: 'Disponível', reservado: 'Reservado com carinho', ganhamos: '✓ GANHAMOS!' }[status])), make('h3', '', gift.name));
      if (gift.description) body.append(make('p', '', gift.description));
      body.append(make('strong', 'gift-price', money(gift.price)));
      const url = webUrl(gift.url);
      if (status === 'disponivel' && url) {
        const link = make('a', 'button', textFor('copy.gifts.view', 'Ver presente ↗')); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.setAttribute('aria-label', formatText('copy.gifts.viewLabel', 'Ver {name} na loja (abre em nova aba)', { name: gift.name })); body.append(link);
      } else {
        const label = status === 'ganhamos' ? textFor('copy.gifts.thanks', 'Obrigado pelo carinho ♡') : status === 'reservado' ? textFor('copy.gifts.alreadyReserved', 'Já está reservado') : textFor('copy.gifts.noLink', 'Link em breve');
        body.append(make('span', 'small', label));
      }
      card.append(img, body); container.append(card);
    });
  }
  renderGifts();
  $$('.filter').forEach(button => button.addEventListener('click', () => {
    $$('.filter').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', String(item === button)); });
    renderGifts(button.dataset.filter);
  }));
  c.party.palette.forEach(item => {
    const itemLabel = make('span', 'palette-item');
    const swatch = make('span', 'palette-swatch');
    if (/^#[\da-f]{6}$/i.test(item.color)) swatch.style.background = item.color;
    swatch.setAttribute('aria-hidden', 'true');
    itemLabel.append(swatch, make('span', 'palette-name', item.name));
    $('#palette').append(itemLabel);
  });

  const form = $('#rsvp-form'), count = $('#companion-count'), submit = $('#rsvp-submit'), status = $('#rsvp-status');
  const maxCompanions = Number.isInteger(c.rsvp?.maxCompanions) ? Math.max(0, Math.min(6, c.rsvp.maxCompanions)) : 6;
  count.replaceChildren();
  for (let index = 0; index <= maxCompanions; index++) {
    const label = index === 0 ? textFor('rsvp.labels.onlyMe', 'Somente eu')
      : index === 1 ? textFor('rsvp.labels.oneCompanion', '1 acompanhante')
      : formatText('rsvp.labels.manyCompanions', '{count} acompanhantes', { count: index });
    const option = make('option', '', label); option.value = String(index); count.append(option);
  }
  count.value = '0';
  const api = window.WEDDING_API;
  let ready = api.remote;
  submit.disabled = !ready;
  if (!ready) {
    status.textContent = textFor('rsvp.messages.unavailable', 'A confirmação on-line estará disponível em breve. Aguarde as orientações do casal.');
    if (api.local) {
      api.request('health', { signal: AbortSignal.timeout(4000) })
        .then(response => response.ok ? response.json() : null)
        .then(health => {
          if (health?.service === 'wedding-rsvp' && health.ready === true) {
            ready = true; submit.disabled = false;
            status.textContent = textFor('rsvp.messages.localPreview', 'Prévia local: as respostas serão salvas neste computador.');
          }
        }).catch(() => {});
    }
  }
  function companionFields() {
    const previous = $$('input', $('#companion-fields')).map(input => input.value);
    $('#companion-fields').replaceChildren();
    for (let index = 0; index < Math.min(maxCompanions, Number(count.value)); index++) {
      const row = make('div'), label = make('label', '', formatText('rsvp.labels.companionName', 'Nome completo do acompanhante {index} *', { index: index + 1 })), input = make('input');
      input.id = `companion-${index}`; input.name = `companion-${index}`; input.required = true; input.minLength = 3; input.maxLength = 120;
      input.autocomplete = 'off'; input.value = previous[index] || ''; label.htmlFor = input.id; row.append(label, input); $('#companion-fields').append(row);
    }
  }
  count.addEventListener('change', companionFields);
  $$('input[name=attending]').forEach(radio => radio.addEventListener('change', () => {
    const attending = radio.value === 'yes'; $('#companions-group').hidden = !attending || maxCompanions === 0;
    if (!attending) { count.value = '0'; companionFields(); }
  }));
  function normalizePhone(raw) {
    const digits = raw.replace(/\D/g, '');
    if (raw.trim().startsWith('+')) return /^[1-9]\d{9,14}$/.test(digits) ? `+${digits}` : '';
    if (/^\d{10,11}$/.test(digits)) return `+55${digits}`;
    if (/^55\d{10,11}$/.test(digits)) return `+${digits}`;
    return '';
  }
  const fullName = name => name.trim().replace(/\s+/g, ' ');
  const validName = name => /^[\p{L}\p{M}][\p{L}\p{M}'’.-]*(?:\s+[\p{L}\p{M}][\p{L}\p{M}'’.-]*)+$/u.test(name);
  let sending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !ready || event.submitter !== submit || !form.reportValidity()) return;
    status.className = ''; status.textContent = '';
    const data = new FormData(form);
    if (data.get('website')) return;
    const name = fullName(String(data.get('full_name') || ''));
    const phone = normalizePhone(String(data.get('phone') || ''));
    const attending = data.get('attending') === 'yes';
    const companions = attending ? $$('input', $('#companion-fields')).map(input => fullName(input.value)) : [];
    if (!validName(name) || !phone || companions.some(value => !validName(value))) {
      status.className = 'error'; status.textContent = textFor('rsvp.messages.invalid', 'Confira o telefone com DDD e informe nome e sobrenome de cada pessoa.'); return;
    }
    // A função já implantada aceita o campo legado de observações como texto vazio.
    const payload = { full_name: name, phone, attending, companion_count: companions.length, companions, notes: '', consent: true };
    sending = true; submit.disabled = true; submit.textContent = textFor('rsvp.messages.sending', 'Enviando com carinho…');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await api.request('rsvp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: controller.signal
      });
      if (!response.ok) {
        if (response.status === 429) {
          status.className = 'error'; status.textContent = textFor('rsvp.messages.rateLimit', 'Aguarde um minuto antes de tentar novamente.'); return;
        }
        if (response.status === 409) {
          status.className = 'error'; status.textContent = textFor('rsvp.messages.duplicate', 'Já existe uma resposta para este nome e telefone. Para conferir ou alterar, fale com o casal.'); return;
        }
        throw new Error('Não foi possível salvar');
      }
      const result = await response.json();
      if (result.saved !== true) throw new Error('Sem confirmação do servidor');
      status.className = 'success';
      status.textContent = attending ? textFor('rsvp.messages.successAttending', 'Resposta recebida com carinho! Estamos felizes em celebrar esse dia com você. ♡') : textFor('rsvp.messages.successDeclining', 'Resposta recebida. Obrigado por nos avisar e por fazer parte da nossa história. ♡');
      form.reset(); $('#companions-group').hidden = true; companionFields();
    } catch {
      status.className = 'error'; status.textContent = textFor('rsvp.messages.networkError', 'Não conseguimos confirmar o recebimento. Verifique sua conexão e tente novamente. Se já recebemos a resposta, o reenvio não criará outra.');
    } finally {
      clearTimeout(timeout); sending = false; submit.disabled = false; submit.textContent = textFor('rsvp.labels.submit', 'Autorizar e enviar resposta');
    }
  });
})();

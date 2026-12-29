/* Verificações do JavaScript com DOM simulado; não substituem o navegador. */
async function runPersonalizationChecks(bundle) {
  let assertions = 0;
  const scenarios = [];
  const check = (condition, message) => { if (!condition) throw new Error(message); assertions++; };
  const clone = value => JSON.parse(JSON.stringify(value));

  function createDocument(source) {
    const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
    let document;
    const simpleMatch = (el, selector) => {
      const bare = selector.replace(/\[[^\]]*\]/g, '');
      const tag = bare.match(/^[a-z][\w-]*/i)?.[0];
      if (tag && el.tagName !== tag.toLowerCase()) return false;
      for (const match of bare.matchAll(/#([\w-]+)/g)) if (el.id !== match[1]) return false;
      for (const match of bare.matchAll(/\.([\w-]+)/g)) if (!el.classList.contains(match[1])) return false;
      for (const match of selector.matchAll(/\[([\w-]+)(?:=['"]?([^\]'"=]+)['"]?)?\]/g)) {
        if (el.getAttribute(match[1]) === null) return false;
        if (match[2] !== undefined && el.getAttribute(match[1]) !== match[2]) return false;
      }
      return true;
    };
    const matches = (el, selectors) => selectors.split(',').some(selector => {
      const parts = selector.trim().split(/\s+/);
      if (!simpleMatch(el, parts.pop())) return false;
      let ancestor = el.parent;
      while (parts.length) {
        const part = parts.pop();
        while (ancestor && !simpleMatch(ancestor, part)) ancestor = ancestor.parent;
        if (!ancestor) return false;
        ancestor = ancestor.parent;
      }
      return true;
    });
    class Element {
      constructor(tag, attrs = {}) {
        this.tagName = tag.toLowerCase(); this.attrs = attrs; this.children = []; this.events = {}; this.style = {};
        this.hidden = 'hidden' in attrs; this.inert = 'inert' in attrs; this.disabled = 'disabled' in attrs;
        this.checked = 'checked' in attrs; this.open = false;
        const self = this;
        this.dataset = new Proxy({}, {
          get: (_, key) => self.attrs['data-' + String(key).replace(/[A-Z]/g, char => '-' + char.toLowerCase())],
          set: (_, key, value) => { self.setAttribute('data-' + String(key).replace(/[A-Z]/g, char => '-' + char.toLowerCase()), value); return true; }
        });
        this.classList = {
          contains: name => (self.className || '').split(/\s+/).includes(name),
          add: (...names) => { self.className = [...new Set([...self.className.split(/\s+/).filter(Boolean), ...names])].join(' '); },
          remove: (...names) => { self.className = self.className.split(/\s+/).filter(name => !names.includes(name)).join(' '); },
          toggle: (name, force) => { const add = force ?? !self.classList.contains(name); self.classList[add ? 'add' : 'remove'](name); return add; }
        };
      }
      get id() { return this.attrs.id || ''; }
      set id(value) { this.attrs.id = value; }
      get className() { return this.attrs.class || ''; }
      set className(value) { this.attrs.class = value; }
      get value() { return this.currentValue ?? this.attrs.value ?? (this.tagName === 'select' ? this.querySelector('option')?.value : '') ?? ''; }
      set value(value) { this.currentValue = String(value); }
      get textContent() { return this.children.map(child => typeof child === 'string' ? child : child.textContent).join(''); }
      set textContent(value) { this.replaceChildren(String(value)); }
      setAttribute(name, value) { this.attrs[name] = String(value); }
      getAttribute(name) { return this.attrs[name] ?? null; }
      removeAttribute(name) { delete this.attrs[name]; }
      append(...children) { for (const child of children) { if (typeof child !== 'string') child.parent = this; this.children.push(child); } }
      replaceChildren(...children) { for (const child of this.children) if (typeof child !== 'string') child.parent = null; this.children = []; this.append(...children); }
      remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); this.parent = null; }
      querySelectorAll(selector) { const result = []; const walk = node => { for (const child of node.children) if (typeof child !== 'string') { if (matches(child, selector)) result.push(child); walk(child); } }; walk(this); return result; }
      querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
      matches(selector) { return matches(this, selector); }
      closest(selector) { let el = this; while (el) { if (el.matches(selector)) return el; el = el.parent; } return null; }
      addEventListener(type, listener, options = {}) { (this.events[type] ||= []).push({listener, once: options.once}); }
      async dispatch(type, data = {}) {
        const event = {type, target: this, preventDefault() {}, ...data};
        const pending = [];
        for (const entry of [...(this.events[type] || [])]) {
          if (entry.once) this.events[type] = this.events[type].filter(item => item !== entry);
          pending.push(entry.listener(event));
        }
        await Promise.all(pending);
      }
      async click() {
        if (this.disabled) return;
        if (this.getAttribute('type') === 'radio') {
          for (const radio of document.querySelectorAll(`input[name=${this.getAttribute('name')}]`)) radio.checked = radio === this;
          await this.dispatch('change');
        }
        await this.dispatch('click');
      }
      focus() { document.activeElement = this; }
      select() { this.focus(); }
      showModal() { this.open = true; }
      close() { this.open = false; this.dispatch('close'); }
      load() { this.loadCount = (this.loadCount || 0) + 1; }
      reportValidity() { return true; } // Validação nativa é responsabilidade dos testes de navegador.
      reset() { for (const el of this.querySelectorAll('input, textarea, select')) { el.value = el.attrs.value || (el.tagName === 'select' ? '0' : ''); el.checked = false; } }
      getBoundingClientRect() { return {left: 0, top: 0, right: 100, bottom: 100}; }
    }
    for (const key of ['src', 'alt', 'href', 'srcset', 'sizes', 'poster', 'name', 'srclang', 'label']) {
      Object.defineProperty(Element.prototype, key, { get() { return this.attrs[key] || ''; }, set(value) { this.attrs[key] = String(value); } });
    }
    document = new Element('document');
    document.createElement = tag => new Element(tag);
    const stack = [document];
    for (const token of source.match(/<!--[\s\S]*?-->|<![^>]*>|<\/?[^>]+>|[^<]+/g) || []) {
      if (token.startsWith('<!')) continue;
      if (token.startsWith('</')) { stack.pop(); continue; }
      if (!token.startsWith('<')) { stack.at(-1).append(token); continue; }
      const tag = token.match(/^<([\w-]+)/)?.[1];
      if (!tag) continue;
      const attrs = {};
      const attributeText = token.slice(tag.length + 1, -1);
      for (const attr of attributeText.matchAll(/([\w-]+)(?:=(?:'([^']*)'|"([^"]*)"|([^\s>]+)))?/g)) attrs[attr[1]] = attr[2] ?? attr[3] ?? attr[4] ?? '';
      const el = new Element(tag, attrs); stack.at(-1).append(el);
      if (!voidTags.has(tag.toLowerCase())) stack.push(el);
    }
    document.body = document.querySelector('body');
    return document;
  }

  // Node usa as APIs nativas. O executor V8 sem APIs Web usa estes shims
  // limitados às URLs HTTPS e aos textos UTF-8 dos cenários de teste.
  const URLImplementation = typeof URL === 'function' ? URL : class {
    constructor(input) {
      const match = String(input).match(/^(https?):\/\/([^/?#]+)([^?#]*)(?:\?([^#]*))?(#.*)?$/);
      if (!match) throw new TypeError('URL absoluta esperada no teste');
      this.protocol = match[1] + ':'; this.host = match[2]; this.hostname = this.host.split(':')[0];
      this.path = match[3] || '/'; this.hash = match[5] || '';
      this.query = new Map((match[4] || '').split('&').filter(Boolean).map(item => item.split('=').map(decodeURIComponent)));
      this.searchParams = {get: key => this.query.get(key) ?? null, set: (key, value) => this.query.set(key, String(value))};
    }
    get href() { return this.protocol + '//' + this.host + this.path + (this.query.size ? '?' + [...this.query].map(([key, value]) => encodeURIComponent(key) + '=' + encodeURIComponent(value)).join('&') : '') + this.hash; }
    toString() { return this.href; }
  };
  const EncoderImplementation = typeof TextEncoder === 'function' ? TextEncoder : class {
    encode(value) { return Uint8Array.from([...encodeURIComponent(value).matchAll(/%([\da-f]{2})|([^%])/gi)].map(match => match[1] ? parseInt(match[1], 16) : match[2].charCodeAt(0))); }
  };

  async function setup(edit = () => {}, configSource = bundle.configSource, replies = [], behavior = {}) {
    const window = {};
    new Function('window', configSource)(window);
    // Cenários locais independem da configuração real; fetch é sempre simulado.
    if (!behavior.configuredBackend) {
      window.WEDDING_CONFIG.supabase = {url: '', publishableKey: '', functionName: 'wedding-api'};
      if (window.WEDDING_CONFIG.giftCatalog) window.WEDDING_CONFIG.giftCatalog.demo = true;
    }
    edit(window.WEDDING_CONFIG);
    const config = window.WEDDING_CONFIG, document = createDocument(bundle.html), requests = [], copied = [], blobs = [];
    class FormDataStub {
      constructor(form) { this.form = form; }
      get(name) { const fields = this.form.querySelectorAll(`[name=${name}]`); return fields.find(field => field.getAttribute('type') !== 'radio' || field.checked)?.value ?? null; }
    }
    const fetchStub = async (url, options = {}) => {
      requests.push({url, options});
      if (url === '/api/health') return {ok: true, status: 200, json: async () => ({service: 'wedding-rsvp', ready: true})};
      if (url.endsWith('/gifts')) return {ok: !behavior.catalogError, status: behavior.catalogError ? 503 : 200, json: async () => clone({gifts: behavior.catalog || []})};
      const reply = replies.shift() ?? 201;
      if (reply === 'network-error') throw new Error('Conexão de teste indisponível');
            if (url.endsWith('/reservations') && reply === 201 && !behavior.unconfirmed) {
        const data = JSON.parse(options.body), item = behavior.catalog?.find(gift => gift.id === data.gift_id);
        if (item) { item.remaining -= data.quantity; item.status = item.remaining > 0 ? 'disponivel' : 'reservado'; }
      }
      if (url.endsWith('/purchases') && reply === 201 && !behavior.unconfirmed) {
        const purchase = JSON.parse(options.body), item = behavior.catalog.find(gift => gift.id === purchase.gift_id);
        item.status = 'ganhamos'; item.remaining = 0; item.purchased = purchase.quantity;
      }
      return {ok: reply >= 200 && reply < 300, status: reply, json: async () => behavior.unconfirmed ? {} : {saved: true, purchased: url.endsWith('/purchases'), reservation_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'}};
    };
    class BlobStub { constructor(parts, options) { this.parts = parts; this.type = options.type; blobs.push(this); } }
    class TestURL extends URLImplementation { static createObjectURL() { return 'blob:teste'; } static revokeObjectURL() {} }
    class AbortStub { constructor() { this.signal = {}; } abort() {} }
    const names = ['window', 'document', 'location', 'matchMedia', 'navigator', 'fetch', 'FormData', 'AbortController', 'AbortSignal', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'URL', 'Blob', 'TextEncoder'];
    const pageLocation = {protocol: 'http:', hostname: '127.0.0.1', ...behavior.location};
    const values = [window, document, pageLocation, () => ({matches: false, addEventListener() {}}), {clipboard: {writeText: async value => copied.push(value)}}, fetchStub, FormDataStub, AbortStub, {timeout: () => ({})}, () => 1, () => {}, () => 1, () => {}, TestURL, BlobStub, EncoderImplementation];
    new Function(...names, bundle.apiSource)(...values);
    new Function(...names, bundle.appSource)(...values);
    if (bundle.giftsSource) new Function(...names, 'crypto', bundle.giftsSource)(...values, {randomUUID: () => 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'});
    for (let i = 0; i < 12; i++) await Promise.resolve();
    const $ = selector => document.querySelector(selector);
    const $$ = selector => document.querySelectorAll(selector);
    const send = async (attending = true) => {
      $('#full-name').value = 'Pessoa de Teste'; $('#phone').value = '(11) 99999-9999';
      await $(`input[name=attending][value=${attending ? 'yes' : 'no'}]`).click();
      await $('#rsvp-form').dispatch('submit', {submitter: $('#rsvp-submit')});
    };
    return {config, document, $, $$, requests, copied, blobs, send, behavior};
  }

  const current = await setup();
  const configuredDate = current.config.dateISO ? new Date(current.config.dateISO) : null;
  if (configuredDate && Number.isFinite(configuredDate.getTime())) {
    check(!current.$('#save-date').hidden, 'Data configurada deve ativar o calendário');
    check(current.$$('[data-text=dateLabel]').every(el => el.textContent === current.config.dateLabel), 'Abertura, convite e local devem reutilizar a mesma data');
    check(current.$$('[data-text=timeLabel]').every(el => el.textContent === current.config.timeLabel), 'Convite e local devem reutilizar o mesmo horário');
    await current.$('#save-date').click();
    const expected = configuredDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    check(current.blobs[0].parts.join('').includes('DTSTART:' + expected), 'Calendário deve corresponder à data configurada em UTC');
    check(Number(current.$('#days').textContent) === Math.max(0, Math.floor((configuredDate - Date.now()) / 86400000)), 'Contagem deve usar a data configurada');
  }
  check(current.$('.photo-note').hidden === !(current.config.photos.hero.illustrative ?? current.config.photosAreIllustrative), 'Aviso da abertura deve respeitar a foto individual');
  for (const selector of ['.memories', '#gallery-dialog', '.video-section', '#pix', '#pix-dialog', '.closing', '#notes', '#rsvp-form input[name=consent]', '#countdown-message', '.rsvp-deadline', '.botanical']) {
    check(!current.$(selector), 'Elemento removido reapareceu: ' + selector);
  }
  check(current.$('footer') && current.$('#rsvp-submit').getAttribute('aria-describedby') === 'rsvp-privacy' && current.$('#rsvp-privacy').textContent.includes('retirar a autorização'), 'Rodapé e aviso de privacidade devem permanecer');
  await current.$('#rsvp-form').dispatch('submit');
  check(!current.requests.some(request => request.url.endsWith('/rsvp')), 'Envio exige a ação de autorizar');
  await current.$('[data-photo=hero]').dispatch('error');
  check(current.$('[data-photo=hero]').src === 'assets/images/foto-placeholder.svg', 'Falha de fotografia deve carregar a imagem local de espera');
  check(current.$('[data-photo=hero]').alt === current.config.copy.accessibility.photoFallback, 'Falha de fotografia deve ter descrição acessível');
  const defaults = await setup(c => { c.dateISO = ''; c.photos.invitation.src = ''; c.photos.story.caption = ''; });
  for (const [binding, attribute] of [['data-text', null], ['data-placeholder', 'placeholder'], ['data-content', 'content'], ['data-label', 'aria-label']]) {
    for (const el of defaults.$$(`[${binding}]`)) {
      const path = el.getAttribute(binding);
      const value = path.split('.').reduce((part, key) => part?.[key], defaults.config);
      check(typeof value === 'string', `Vínculo de configuração ausente: ${path}`);
      const expected = !attribute && el.getAttribute('data-map') !== null && el.getAttribute('aria-disabled') === 'true' ? defaults.config.copy.location.noMap : value;
      check((attribute ? el.getAttribute(attribute) : el.textContent) === expected, `Conteúdo não aplicado: ${path}`);
    }
  }
  check(defaults.$('#rsvp-submit').disabled === false, 'RSVP local deve ficar disponível');
  check(defaults.$('#programacao').hidden, 'Programação vazia deve ficar oculta');
  check(defaults.$$('[data-optional]').every(el => el.hidden), 'Blocos opcionais vazios devem ficar ocultos');
  check(defaults.$('#save-date').hidden, 'Data ausente não deve produzir calendário');
  check(defaults.$('#companion-count').children.length === 7, 'Limite padrão deve manter seis acompanhantes');
  check(defaults.$('[data-photo=invitation]').src === defaults.config.photos.old.src, 'Polaroid vazia deve reutilizar foto antiga');
  await defaults.$('.menu-toggle').click();
  check(defaults.$('#menu').classList.contains('open'), 'Menu deve abrir');
  await defaults.document.dispatch('keydown', {key: 'Escape'});
  check(!defaults.$('#menu').classList.contains('open') && defaults.document.activeElement === defaults.$('.menu-toggle'), 'Escape deve fechar menu e restaurar foco');
  await defaults.$('#open-envelope').click();
  check(!defaults.$('#invitation-card').inert && defaults.$('#envelope-hint').textContent === defaults.config.invitation.openedHint, 'Convite deve manter abertura e instrução');
  await defaults.$('[data-filter=reservado]').click();
  check(defaults.$$('#gift-list article').length === 1, 'Filtro de reservados deve funcionar');
  await defaults.$('[data-filter=ganhamos]').click();
  check(defaults.$$('#gift-list article').length === 1, 'Filtro de recebidos deve funcionar');
  await defaults.$('[data-filter=all]').click();
  check(defaults.$$('#gift-list article').length === 4, 'Todos os presentes devem reaparecer');
  scenarios.push('Seções removidas, privacidade, menu, convite e filtros de presentes');

  const fixture = await setup(c => {
    c.bride = 'Nome A de Teste'; c.groom = 'Nome B de Teste'; c.dateISO = '2099-10-16T16:00:00-03:00';
    c.story = 'Texto literal <script>não executar</script>\nSegundo parágrafo';
    c.venue.guestArrival = '15h30'; c.venue.mapUrl = 'https://example.invalid/cerimonia';
    c.reception = {name: 'Recepção de teste', address: 'Endereço de teste', startTime: '18h', mapUrl: 'https://example.invalid/recepcao', notes: 'Acesso de teste'};
    c.schedule = [{time: '15h30', title: 'Chegada de teste', description: 'Primeiro item'}, {time: '16h', title: 'Cerimônia de teste', description: ''}, {time: '17h', title: '   '}];
    c.guestDressCode = 'Orientação de teste'; c.invitation.text = 'Convite de teste';
    c.photos.invitation = {src: 'assets/images/casal/convite/teste.jpg', alt: 'Polaroid de teste', caption: 'Legenda de teste'};
    c.photosAreIllustrative = false; c.rsvp.maxCompanions = 2;
    c.rsvp.labels.submit = 'Confirmar teste'; c.rsvp.messages.successAttending = 'Presença recebida no teste';
    c.rsvp.messages.successDeclining = 'Ausência recebida no teste'; c.rsvp.messages.duplicate = 'Duplicata de teste';
    c.rsvp.messages.rateLimit = 'Limite de teste'; c.rsvp.messages.networkError = 'Falha de rede de teste';
    c.rsvp.placeholders.fullName = 'Nome no teste';
  }, bundle.configSource, [201, 409, 429, 'network-error', 201]);
  check(fixture.$('[data-text=story]').textContent === fixture.config.story && fixture.$$('script').length === (bundle.html.match(/<script /g) || []).length, 'Texto personalizado deve permanecer literal');
  check(fixture.$('#full-name').getAttribute('placeholder') === 'Nome no teste', 'Placeholder deve ser editável');
  check(fixture.$('#rsvp-submit').textContent === 'Confirmar teste', 'Botão inicial deve ser editável');
  check(!fixture.$('#programacao').hidden && fixture.$$('#event-schedule li').length === 2, 'Programação deve mostrar só itens com título');
  check(!fixture.$('[data-optional=reception]').hidden && fixture.$('[data-map=reception]').href === fixture.config.reception.mapUrl, 'Recepção deve ter dados e mapa próprios');
  check(!fixture.$('[data-optional=guestDressCode]').hidden, 'Dress code preenchido deve aparecer');
  check(fixture.$('[data-photo=invitation]').src.endsWith('/teste.jpg') && fixture.$('[data-text=photos.invitation.caption]').textContent === 'Legenda de teste', 'Polaroid deve aceitar foto e legenda próprias');
  check(fixture.$$('.photo-note').every(el => el.hidden), 'Fotos reais devem ocultar avisos ilustrativos');
  check(!fixture.$('#save-date').hidden && Number(fixture.$('#days').textContent) > 0, 'Data válida deve ativar contador e calendário');
  check(fixture.config.timeLabel.includes('16:00'), 'Horário deve respeitar o fuso configurado');
  await fixture.$('#save-date').click();
  const calendar = fixture.blobs[0].parts.join('');
  check(calendar.includes('DTSTART:20991016T190000Z') && calendar.includes('SUMMARY:Casamento de Nome A de Teste & Nome B de Teste'), 'Calendário deve reutilizar data com fuso e nomes');
  check(fixture.$('#companion-count').children.length === 3, 'Limite personalizado deve restringir as opções');
  await fixture.$('input[name=attending][value=yes]').click();
  fixture.$('#companion-count').value = '2'; await fixture.$('#companion-count').dispatch('change');
  check(fixture.$$('#companion-fields input').length === 2, 'Seleção deve criar campos de acompanhantes');
  fixture.$('#companion-0').value = 'Primeiro de Teste'; fixture.$('#companion-1').value = 'Segundo de Teste';
  await fixture.send(true);
  const saved = fixture.requests.find(request => request.url === '/api/rsvp');
  const payload = JSON.parse(saved.options.body);
  check(Object.keys(payload).sort().join(',') === 'attending,companion_count,companions,consent,full_name,notes,phone', 'Contrato do payload deve permanecer igual');
  check(payload.phone === '+5511999999999' && payload.companion_count === 2 && payload.consent === true && payload.notes === '', 'Normalização e acompanhantes devem ser preservados');
  check(fixture.$('#rsvp-status').textContent === 'Presença recebida no teste' && fixture.$('#rsvp-status').classList.contains('success'), 'Sucesso deve usar mensagem personalizada');
  await fixture.send(false);
  check(fixture.$('#rsvp-status').textContent === 'Duplicata de teste' && fixture.$('#rsvp-status').classList.contains('error'), 'Duplicata deve manter tratamento e texto editável');
  await fixture.send(false);
  check(fixture.$('#rsvp-status').textContent === 'Limite de teste', '429 deve manter tratamento próprio');
  await fixture.send(false);
  check(fixture.$('#rsvp-status').textContent === 'Falha de rede de teste' && !fixture.$('#rsvp-submit').disabled, 'Falha de rede deve permitir nova tentativa');
  await fixture.send(false);
  check(fixture.$('#rsvp-status').textContent === 'Ausência recebida no teste', 'Ausência deve ter mensagem própria');
  check(fixture.requests.filter(request => request.url === '/api/rsvp').slice(1).every(request => JSON.parse(request.options.body).companion_count === 0), 'Ausência nunca deve enviar acompanhantes');
  scenarios.push('Personalização, textos literais, programação, calendário, acompanhantes e respostas da API');

  for (const [limit, expected] of [[0, 0], [99, 6], [-1, 0], [1.5, 6]]) {
    const test = await setup(c => { c.rsvp.maxCompanions = limit; });
    check(test.$('#companion-count').children.length === expected + 1, `Limite ${limit} deve respeitar contrato`);
    await test.$('input[name=attending][value=yes]').click();
    check(test.$('#companions-group').hidden === (expected === 0), `Visibilidade dos acompanhantes com limite ${limit}`);
  }
  const missing = await setup(c => { c.dateISO = 'data-invalida'; c.reception.mapUrl = 'http://example.invalid/mapa'; });
  check(missing.$('#save-date').hidden, 'Data inválida não deve gerar calendário');
  check(missing.$('[data-map=reception]').getAttribute('aria-disabled') === 'true', 'Mapa sem HTTPS deve permanecer indisponível');
  const remote = await setup(c => { c.supabase.url = 'https://example.invalid'; c.supabase.publishableKey = 'sb_publishable_apenas_teste_em_memoria'; });
  await remote.send(false);
  const request = remote.requests.find(item => item.url.includes('/functions/v1/'));
  check(request.url === 'https://example.invalid/functions/v1/wedding-api/rsvp' && request.options.headers.apikey === remote.config.supabase.publishableKey, 'Contrato remoto deve usar a função protegida e preservar o payload');
  check(JSON.parse(request.options.body).attending === false, 'Envio remoto deve manter ausência');
  check(!('Authorization' in request.options.headers) && request.options.credentials === 'omit', 'RSVP remoto não deve enviar chave como Bearer ou cookies');
  remote.behavior.unconfirmed = true;
  await remote.send(false);
  check(remote.$('#rsvp-status').classList.contains('error') && !remote.$('#rsvp-submit').disabled, 'HTTP 201 sem saved=true não pode confirmar RSVP e deve permitir reenvio');
  check(remote.requests.every(item => item.url !== '/api/rsvp' && item.url !== '/api/health'), 'Falha remota não pode gravar silenciosamente no backend local');
  scenarios.push('Limites de acompanhantes, mapa e contrato remoto de RSVP');
  if (bundle.giftsSource) {
    check(current.$('#gift-catalog-notice').textContent === current.config.copy.reservations.demo, 'Presentes demonstrativos devem ter aviso explícito');
    check(current.$$('#gift-list .reserve-gift').length === 0, 'Presentes demonstrativos não podem aceitar reservas reais');
    check(current.$$('[data-map]').every(link => link.hidden && !link.getAttribute('href')), 'Mapas sem link devem ficar ocultos e sem destino');
    const gift = {id: 'item-teste', name: 'Presente <script> de teste', description: 'Texto literal', image: 'assets/images/presentes/lista-01.jpg', url: 'javascript:alert(1)', kind: 'traditional', price_cents: 12500, quantity: 1, remaining: 1, status: 'disponivel'};
    const configured = await setup(() => {}, bundle.configSource, [], {configuredBackend: true, catalog: [clone(gift)]});
    const base = 'https://ouyifoampyhizdwtthci.supabase.co/functions/v1/wedding-api';
    const sqlite = await setup(() => {}, bundle.configSource, [], {configuredBackend: true, location: {search: '?backend=sqlite'}, catalog: [clone(gift)]});
    await sqlite.send();
    await sqlite.$('#gift-list .reserve-gift').click();
    sqlite.$('#reservation-name').value = 'Pessoa de Teste'; sqlite.$('#reservation-phone').value = '11999999999';
    sqlite.$('#reservation-quantity').value = '1'; sqlite.$('#reservation-consent').checked = true;
    await sqlite.$('#reservation-form').dispatch('submit');
    for (const route of ['health', 'gifts', 'rsvp', 'reservations']) {
      check(sqlite.requests.some(request => request.url === '/api/' + route), 'Prévia SQLite deve usar /api/' + route);
    }
    check(sqlite.requests.every(request => request.url.startsWith('/api/') && !request.options.headers.apikey), 'Prévia SQLite deve omitir a chave pública e chamadas remotas');
    const hosted = await setup(() => {}, bundle.configSource, [], {configuredBackend: true, location: {protocol: 'https:', hostname: 'example.invalid', search: '?backend=sqlite'}});
    check(hosted.requests.some(request => request.url === base + '/gifts'), 'Domínio público deve ignorar a seleção local de SQLite');
    check(configured.config.giftCatalog.demo === false && configured.config.giftCatalog.items.length === 56, 'Configuração real deve conter as 56 ofertas identificadas');
    await configured.send(false);
    await configured.$('#gift-list .reserve-gift').click();
    configured.$('#reservation-name').value = 'Pessoa de Teste'; configured.$('#reservation-phone').value = '11999999999';
    configured.$('#reservation-quantity').value = '1'; configured.$('#reservation-consent').checked = true;
    await configured.$('#reservation-form').dispatch('submit');
    for (const [route, method] of [['gifts', 'GET'], ['rsvp', 'POST'], ['reservations', 'POST']]) {
      const call = configured.requests.find(item => item.url === `${base}/${route}`);
      check(call && (call.options.method || 'GET') === method, `Configuração real deve chamar ${method} /${route}`);
      check(call.options.headers.apikey === 'sb_publishable_Ma_2zpssfbiJu0LNtIa1_Q_bmjaRaGt' && !('Authorization' in call.options.headers), `/${route} deve enviar somente a chave publishable em apikey`);
      check(call.options.credentials === 'omit', `/${route} não deve enviar cookies`);
      if (method === 'POST') check(call.options.headers['Content-Type'] === 'application/json', `/${route} deve enviar JSON`);
    }
    check(!configured.requests.some(item => item.url.startsWith('/api') || item.url.includes('/rest/v1/')), 'Configuração remota não pode chamar SQLite ou Data API diretamente');
    const boughtItem = await setup(() => {}, bundle.configSource, [], {configuredBackend:true, catalog:[{...gift, url:'https://example.invalid/produto',offer:{coupon_url:'https://example.invalid/cupom'}}]});
    check(!boughtItem.requests.some(call => call.options.method === 'POST'), 'Exibir links não pode registrar compra');
    await boughtItem.$('#gift-list .purchase-gift').click();
    boughtItem.$('#reservation-name').value = 'Pessoa de Teste'; boughtItem.$('#reservation-phone').value = '11999999999';
    boughtItem.$('#reservation-quantity').value = '1'; boughtItem.$('#reservation-consent').checked = true;
    await boughtItem.$('#reservation-form').dispatch('submit');
    check(boughtItem.requests.some(call => call.url === base + '/purchases'), 'Confirmação explícita usa a rota de compras');
    check(boughtItem.$('#reservation-status').className === 'success' && boughtItem.$('#gift-list article').dataset.status === 'ganhamos', 'Confirmação atualiza o estado público');
    check(boughtItem.$$('#gift-list a').length === 2 && !boughtItem.$('#gift-list .reserve-gift'), 'Produto e cupom continuam disponíveis após a compra');
    check(boughtItem.$('#gift-list img').src === gift.image, 'O cartão comprado mantém a foto do presente');
    await boughtItem.$('#gift-list img').dispatch('error');
    check(boughtItem.$('#gift-list img').src === 'assets/images/presente.svg', 'Se a foto falhar, o cartão exibe a ilustração de reserva');
    const emptyRemote = await setup(() => {}, bundle.configSource, [], {configuredBackend: true});
    check(emptyRemote.$('#gift-catalog-notice').textContent === emptyRemote.config.copy.reservations.empty && !emptyRemote.$('#gift-list .reserve-gift'), 'Catálogo remoto vazio deve exibir espera sem oferecer reservas fictícias');
    const live = await setup(c => { c.giftCatalog.demo = false; }, bundle.configSource, [409, 429, 'network-error', 201], {catalog: [clone(gift)]});
    check(live.$$('#gift-list article').length === 1 && !live.$('#gift-list .reserve-gift').disabled, 'Catálogo deve vir do servidor e habilitar reservas');
    check(live.$('#gift-list h3').textContent === gift.name && !live.$('#gift-list a'), 'Catálogo deve usar texto literal e rejeitar link inseguro');
    await live.$('#gift-list .reserve-gift').click();
    check(live.$('#reservation-dialog').open && live.document.activeElement === live.$('#reservation-name'), 'Reserva deve abrir com foco no nome');
    const fill = () => { live.$('#reservation-name').value = 'Pessoa de Teste'; live.$('#reservation-phone').value = '11999999999'; live.$('#reservation-quantity').value = '1'; live.$('#reservation-consent').checked = true; };
    fill(); live.$('#reservation-consent').checked = false; await live.$('#reservation-form').dispatch('submit');
    check(live.$('#reservation-status').textContent === live.config.copy.reservations.invalid && !live.requests.some(request => request.url.endsWith('/reservations')), 'Reserva exige consentimento antes de enviar');
    fill(); await live.$('#reservation-form').dispatch('submit');
    check(live.$('#reservation-status').textContent === live.config.copy.reservations.conflict, '409 de reserva deve apresentar conflito e atualizar catálogo');
    await live.$('#reservation-form').dispatch('submit');
    check(live.$('#reservation-status').textContent === live.config.copy.reservations.rateLimit, '429 de reserva deve ter orientação própria');
    await live.$('#reservation-form').dispatch('submit');
    check(live.$('#reservation-status').className === 'error' && !live.$('#reservation-submit').disabled && !live.$('#reservation-form').hidden, 'Falha de rede não pode mostrar reserva concluída');
    await live.$('#reservation-form').dispatch('submit');
    check(live.$('#reservation-status').className === 'success' && live.$('#reservation-form').hidden, 'Reserva só termina com confirmação estruturada do servidor');
    check(live.$('#gift-list article').dataset.status === 'reservado' && !live.$('#gift-list .reserve-gift'), 'Disponibilidade deve ser recarregada após confirmação');
    check(live.$('#gift-list img').src === gift.image, 'O cartão reservado mantém a foto do presente');
    const reservations = live.requests.filter(request => request.url.endsWith('/reservations'));
    check(reservations.length === 4 && reservations.every(request => JSON.parse(request.options.body).request_id === JSON.parse(reservations[0].options.body).request_id), 'Reenvio dos mesmos dados deve reutilizar identificador idempotente');
    const payload = JSON.parse(reservations[0].options.body);
    check(payload.phone === '+5511999999999' && payload.quantity === 1 && payload.consent === true, 'Reserva deve normalizar telefone e enviar quantidade e consentimento');
    await live.$('#close-reservation').click();
    check(!live.$('#reservation-dialog').open && live.document.body.style.overflow === '', 'Fechar reserva deve liberar rolagem');
    await live.$('[data-filter=disponivel]').click(); check(live.$('#gift-empty').hidden === false, 'Filtro disponível deve refletir o estado persistido');
    const failure = await setup(c => { c.giftCatalog.demo = false; }, bundle.configSource, [], {catalogError: true});
    check(failure.$('#gift-catalog-notice').textContent === failure.config.copy.reservations.error && !failure.$('#gift-list .reserve-gift'), 'Erro de consulta não deve oferecer reserva com dados fictícios');
    failure.behavior.catalogError = false; failure.behavior.catalog = [clone(gift)]; await failure.$('#refresh-gifts').click();
    check(!failure.$('#gift-list .reserve-gift').disabled, 'Atualização deve recuperar catálogo após falha');
    failure.behavior.unconfirmed = true; await failure.$('#gift-list .reserve-gift').click();
    failure.$('#reservation-name').value = 'Pessoa de Teste'; failure.$('#reservation-phone').value = '11999999999'; failure.$('#reservation-quantity').value = '1'; failure.$('#reservation-consent').checked = true;
    await failure.$('#reservation-form').dispatch('submit');
    check(failure.$('#reservation-status').className === 'error', 'HTTP 201 sem saved/id não pode confirmar uma reserva');
    scenarios.push('Reservas: catálogo remoto, consentimento, concorrência sinalizada, erros, idempotência e confirmação do servidor');
  }
  if (bundle.legacyConfigSource) {
    const legacy = await setup(() => {}, bundle.legacyConfigSource);
    check(legacy.$('[data-photo=venue]').src === 'assets/images/local-aquarela.svg', 'Configuração anterior deve manter arte do local');
    check(!legacy.$('#rsvp-submit').disabled && legacy.$('#companion-count').children.length === 7, 'Configuração anterior deve continuar inicializando');
    scenarios.push('Compatibilidade com a configuração anterior');
  }
  return {assertions, scenarios};
}

/* API pública sem dependências. A chave privilegiada existe somente no runtime. */
const env = name => Deno.env.get(name) || '';
const root = env('SUPABASE_URL').replace(/\/+$/, '');
const serviceKey = env('SUPABASE_SERVICE_ROLE_KEY');
const publicKey = env('WEDDING_PUBLISHABLE_KEY');
const rateSecret = env('WEDDING_RATE_SECRET');
const origins = env('WEDDING_ALLOWED_ORIGINS').split(',').map(value => value.trim()).filter(Boolean);
const validName = value => typeof value === 'string' && value.length >= 5 && value.length <= 120 && /^[\p{L}\p{M}][\p{L}\p{M}'’.-]*(?:\s+[\p{L}\p{M}][\p{L}\p{M}'’.-]*)+$/u.test(value);
const normalizeName = value => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
function validate(data, route) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.consent !== true || data.website) return null;
  const full_name = normalizeName(data.full_name), phone = data.phone;
  if (!validName(full_name) || typeof phone !== 'string' || !/^\+[1-9][0-9]{9,14}$/.test(phone)) return null;
  if (route === 'rsvp') {
    const {notes = ''} = data;
    if (typeof data.attending !== 'boolean' || !Array.isArray(data.companions) || data.companions.length > 6 || !Number.isInteger(data.companion_count) || data.companion_count !== data.companions.length || (!data.attending && data.companion_count !== 0) || typeof notes !== 'string' || notes.length > 1000) return null;
    const companions = data.companions.map(normalizeName);
    if (companions.some(value => !validName(value))) return null;
    return {full_name, phone, attending: data.attending, companion_count: companions.length, companions, notes: notes.trim(), consent: true};
  }
  if (typeof data.gift_id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(data.gift_id) || !Number.isInteger(data.quantity) || data.quantity < 1 || data.quantity > 1000 || typeof data.request_id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.request_id)) return null;
  const result = {full_name, phone, gift_id: data.gift_id, quantity: data.quantity, request_id: data.request_id, consent: true};
  if (route === 'purchases' && data.reservation_id !== undefined) {
    if (typeof data.reservation_id !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(data.reservation_id)) return null;
    result.reservation_id = data.reservation_id;
  }
  return result;
}
async function readJSON(request) {
  // Limite real de bytes, inclusive para requisições sem Content-Length.
  if (!request.body || Number(request.headers.get('content-length')) > 16384) throw Error('size');
  const reader = request.body.getReader(), chunks = []; let size = 0;
  try {
    while (true) { const part = await reader.read(); if (part.done) break; size += part.value.length; if (size > 16384) { await reader.cancel(); throw Error('size'); } chunks.push(part.value); }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size); let offset = 0;
  chunks.forEach(chunk => { bytes.set(chunk, offset); offset += chunk.length; });
  return JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
}
async function rest(path, body) {
  const response = await fetch(`${root}/rest/v1/${path}`, {method: 'POST', headers: {apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json', Prefer: path === 'wedding_rsvps' ? 'return=minimal' : 'return=representation'}, body: JSON.stringify(body), signal: AbortSignal.timeout(10000)});
  const text = await response.text(); let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* Erro remoto nunca é repassado ao visitante. */ }
  return {ok: response.ok, status: response.status, data};
}
async function clientHash(request) {
  // Usa o último salto informado pelo gateway. Validar a cadeia do proxy na homologação.
  // Sem endereço utilizável, compartilha um bucket conservador em vez de liberar envios.
  const forwarded = (request.headers.get('x-forwarded-for') || '').split(',').at(-1).trim();
  const address = /^[0-9a-f.:]{3,64}$/i.test(forwarded) ? forwarded : 'unattributed';
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(rateSecret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const hash = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(address));
  return [...new Uint8Array(hash)].map(value => value.toString(16).padStart(2, '0')).join('');
}
Deno.serve(async request => {
  const origin = request.headers.get('origin') || '';
  const allowed = origins.includes(origin);
  const headers = {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin'};
  if (allowed) Object.assign(headers, {'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'apikey, content-type'});
  const reply = (status, data) => new Response(JSON.stringify(data), {status, headers});
  if (!allowed) return reply(403, {error: 'Origem não autorizada.'});
  if (request.method === 'OPTIONS') return new Response(null, {status: 204, headers});
  if (!root.startsWith('https://') || !serviceKey || !publicKey.startsWith('sb_publishable_') || rateSecret.length < 32) return reply(503, {error: 'Serviço ainda não configurado.'});
  if (request.headers.get('apikey') !== publicKey) return reply(401, {error: 'Acesso inválido.'});
  const route = new URL(request.url).pathname.split('/').filter(Boolean).at(-1);
  try {
    if (request.method === 'GET' && route === 'gifts') {
      const result = await rest('rpc/wedding_catalog', {});
      return result.ok ? reply(200, result.data) : reply(503, {error: 'Lista temporariamente indisponível.'});
    }
    if (request.method !== 'POST' || !['rsvp','reservations','purchases'].includes(route)) return reply(404, {error: 'Operação não encontrada.'});
    if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return reply(415, {error: 'Envie JSON.'});
    // Limite persistido no PostgreSQL: não depende da instância da função ou navegador.
    const rate = await rest('rpc/wedding_check_rate', {client_hash: await clientHash(request)});
    if (!rate.ok) return reply(503, {error: 'Serviço temporariamente indisponível.'});
    if (rate.data !== true) return reply(429, {error: 'Aguarde um minuto antes de tentar novamente.'});
    let raw;
    try { raw = await readJSON(request); } catch (error) { return reply(error.message === 'size' ? 413 : 400, {error: 'Confira os campos.'}); }
    const data = validate(raw, route);
    if (!data) return reply(400, {error: 'Confira os campos e o consentimento.'});
    const result = route === 'rsvp' ? await rest('wedding_rsvps', data) : await rest(route === 'purchases' ? 'rpc/wedding_purchase' : 'rpc/wedding_reserve', {data});
    if (!result.ok) {
      const code = result.data?.code, message = result.data?.message;
      if (code === '23505' || ['duplicate','unavailable'].includes(message)) return reply(409, {error: 'Resposta duplicada ou item indisponível. Fale com o casal para conferir.'});
      if (['23514','22P02','22003','23502'].includes(code) || message === 'invalid') return reply(400, {error: 'Confira os campos.'});
      return reply(503, {error: 'Não foi possível salvar. Tente novamente.'});
    }
    return reply(201, route === 'rsvp' ? {saved: true} : result.data);
  } catch { return reply(503, {error: 'Não foi possível confirmar o recebimento. Tente novamente.'}); }
});

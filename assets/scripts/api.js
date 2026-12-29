(() => {
  'use strict';
  const config = window.WEDDING_CONFIG?.supabase || {};
  const loopback = location.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(location.hostname);
  const useSQLite = loopback && new URLSearchParams(location.search).get('backend') === 'sqlite';
  let base = loopback ? '/api' : '';
  let remote = false;

  if (!useSQLite && config.url && config.publishableKey?.startsWith('sb_publishable_')) {
    try {
      const url = new URL(config.url);
      if (url.protocol === 'https:') {
        const name = /^[a-z0-9-]+$/.test(config.functionName || '') ? config.functionName : 'wedding-api';
        base = `${url.origin}/functions/v1/${name}`;
        remote = true;
      }
    } catch { /* URL inválida. Só a prévia local pode usar SQLite. */ }
  }

  function request(route, options = {}) {
    if (!base) throw new Error('Backend indisponível');
    const headers = {...options.headers};
    if (remote) headers.apikey = config.publishableKey;
    return fetch(`${base}/${route}`, {...options, headers, credentials: 'omit', referrerPolicy: 'no-referrer'});
  }

  window.WEDDING_API = {remote, local: base === '/api', request};
})();

// Executa código real com DOM simulado; usa somente módulos nativos do Node.
import { readFile } from 'node:fs/promises';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [html, configSource, apiSource, appSource, giftsSource, harness] = await Promise.all([
  read('index.html'), read('assets/scripts/config.js'), read('assets/scripts/api.js'), read('assets/scripts/app.js'), read('assets/scripts/gifts.js'), read('tests/personalization_harness.js')
]);
const run = new Function(harness + '\nreturn runPersonalizationChecks;')();
console.log(JSON.stringify(await run({ html, configSource, apiSource, appSource, giftsSource }), null, 2));
const [edgeSource, edgeHarness] = await Promise.all([read('supabase/functions/wedding-api/index.js'), read('tests/edge_harness.js')]);
const runEdge = new Function(edgeHarness + '\nreturn runEdgeChecks;')();
console.log(JSON.stringify(await runEdge(edgeSource), null, 2));

/* Testes isolados do handler real; HTTP, banco e criptografia são simulados. */
async function runEdgeChecks(source) {
  let assertions = 0;
  const check = (value, message) => { if (!value) throw Error(message); assertions++; };
  const encode = value => Uint8Array.from([...encodeURIComponent(value).matchAll(/%([\da-f]{2})|([^%])/gi)].map(match => match[1] ? parseInt(match[1],16) : match[2].charCodeAt(0)));
  class Encoder { encode(value) { return encode(value); } }
  class Decoder { decode(bytes) { return decodeURIComponent([...bytes].map(value => '%' + value.toString(16).padStart(2,'0')).join('')); } }
  class ResponseStub { constructor(body, options) { this.status = options.status; this.headers = options.headers; this.body = body; } json() { return JSON.parse(this.body); } }
  class URLStub { constructor(value) { this.pathname = value.replace(/^https?:\/\/[^/]+/, '').split('?')[0]; } }
  const prepare = (overrides = {}) => {
    const env = {SUPABASE_URL:'https://project.invalid',SUPABASE_SERVICE_ROLE_KEY:'server-only-test-key',WEDDING_PUBLISHABLE_KEY:'sb_publishable_test',WEDDING_RATE_SECRET:'x'.repeat(64),WEDDING_ALLOWED_ORIGINS:'https://wedding.invalid',...overrides};
    let handler; const calls = [], replies = [];
    const Deno = {env:{get:name=>env[name]},serve:fn=>{handler=fn;}};
    const fetch = async (url, options) => { calls.push({url,options}); const reply = replies.shift() || {status:200,data:true}; return {ok:reply.status<300,status:reply.status,text:async()=>JSON.stringify(reply.data)}; };
    const crypto = {subtle:{importKey:async()=>({}),sign:async()=>new Uint8Array(32).buffer}};
    new Function('Deno','fetch','Response','URL','TextEncoder','TextDecoder','crypto','AbortSignal',source)(Deno,fetch,ResponseStub,URLStub,Encoder,Decoder,crypto,{timeout:()=>({})});
    const request = async ({method='POST',route='rsvp',origin='https://wedding.invalid',key='sb_publishable_test',body,raw,contentType='application/json'}={}) => {
      const bytes=encode(raw===undefined?JSON.stringify(body || {}):raw); let read=false;
      const headers={origin,apikey:key,'content-type':contentType,'x-forwarded-for':'127.0.0.1'};
      return handler({method,url:'https://project.invalid/functions/v1/wedding-api/'+route,headers:{get:name=>headers[name]??null},body:{getReader:()=>({read:async()=>{if(read)return {done:true}; read=true;return {done:false,value:bytes};},cancel:async()=>{},releaseLock(){}})}});
    };
    return {request,calls,replies};
  };
  const payload={full_name:'Pessoa de Teste',phone:'+5511999999999',attending:true,companion_count:1,companions:['Outra Pessoa'],notes:'',consent:true};
  const test=prepare();
  check((await test.request({origin:'https://untrusted.invalid',body:payload})).status===403,'Origem não autorizada deve falhar');
  check((await test.request({method:'OPTIONS'})).status===204,'Preflight permitido');
  check((await test.request({key:'wrong',body:payload})).status===401,'Chave pública incorreta deve falhar');
  check(test.calls.length===0,'Requisições rejeitadas não podem consultar banco');
  test.replies.push({status:200,data:{gifts:[]}});
  const catalog=await test.request({method:'GET',route:'gifts'});
  check(catalog.status===200 && catalog.json().gifts.length===0,'Catálogo deve usar projeção pública');
  check(test.calls[0].url.endsWith('rpc/wedding_catalog'),'Consulta deve usar RPC do catálogo');
  check((await test.request({route:'admin'})).status===404,'API não pode oferecer administração');
  check((await test.request({contentType:'text/plain',body:payload})).status===415,'POST exige JSON');
  test.replies.push({status:200,data:false});
  check((await test.request({body:payload})).status===429,'Limite persistido deve impedir envio');
  check(test.calls.at(-1).url.endsWith('rpc/wedding_check_rate'),'Frequência deve ser validada no banco');
  for (const change of [{consent:false},{consent:undefined},{notes:null},{full_name:'<script>'},{phone:'123'},{attending:'yes'},{companion_count:2},{attending:false},{companions:[null]},{notes:'x'.repeat(1001)}]) {
    check((await test.request({body:{...payload,...change}})).status===400,'Entrada inválida deve falhar no servidor');
  }
  test.replies.push({status:200,data:true},{status:201,data:null});
  const saved=await test.request({body:{...payload,notes:undefined}});
  check(saved.status===201 && saved.json().saved===true,'RSVP só confirma após escrita aceita');
  const insertion=test.calls.at(-1);
  check(insertion.url.endsWith('wedding_rsvps') && insertion.options.headers.Authorization==='Bearer server-only-test-key','Chave privilegiada deve ficar na requisição servidor-banco');
  check(JSON.parse(insertion.options.body).companions[0]==='Outra Pessoa','Acompanhantes preservados');
  check(JSON.parse(insertion.options.body).notes === '', 'RSVP sem observações deve ser aceito');
  test.replies.push({status:200,data:true},{status:409,data:{code:'23505',message:'nome privado do banco'}});
  const duplicate=await test.request({body:payload});
  check(duplicate.status===409 && !duplicate.body.includes('nome privado'),'Duplicata não deve vazar erro privado');
  test.replies.push({status:200,data:true},{status:201,data:null});
  check((await test.request({body:{...payload,attending:false,companion_count:0,companions:[]}})).status===201,'Ausência deve continuar disponível');
  const gift={gift_id:'item-teste',full_name:'Pessoa de Teste',phone:'+5511999999999',quantity:1,request_id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',consent:true};
  test.replies.push({status:200,data:true},{status:200,data:{saved:true,reservation_id:'id-teste'}});
  const reserved=await test.request({route:'reservations',body:gift});
  check(reserved.status===201 && reserved.json().reservation_id==='id-teste','Reserva deve retornar confirmação da transação');
  check(test.calls.at(-1).url.endsWith('rpc/wedding_reserve'),'Reserva deve usar operação atômica');
  test.replies.push({status:200,data:true},{status:400,data:{code:'P0001',message:'unavailable'}});
  check((await test.request({route:'reservations',body:gift})).status===409,'Conflito de estoque deve ser 409');
  check((await test.request({route:'reservations',body:{...gift,quantity:1.5}})).status===400,'Quantidade fracionada deve falhar');
  test.replies.push({status:200,data:true},{status:200,data:{saved:true,purchased:true,reservation_id:gift.request_id}});
  const purchase = await test.request({route:'purchases',body:{...gift,reservation_id:gift.request_id}});
  check(purchase.status===201 && purchase.json().purchased===true,'Compra confirmada pela transação');
  check(test.calls.at(-1).url.endsWith('rpc/wedding_purchase'),'Compra usa a função transacional');
  check(JSON.parse(test.calls.at(-1).options.body).data.reservation_id===gift.request_id,'Preserva o comprovante privado');
  check((await test.request({route:'purchases',body:{...gift,reservation_id:'inválido'}})).status===400,'Valida o comprovante');
  check((await test.request({raw:'{'})).status===400,'JSON inválido deve falhar');
  check((await test.request({raw:'x'.repeat(16385)})).status===413,'Corpo sem Content-Length também deve ter limite');
  const missing=prepare({WEDDING_RATE_SECRET:''});
  check((await missing.request({body:payload})).status===503 && missing.calls.length===0,'Configuração incompleta deve falhar fechada');
  test.replies.push({status:503,data:{message:'erro privado',details:'phone privado'}});
  const failed=await test.request({body:payload});
  check(failed.status===503 && !failed.body.includes('privado'),'Falha do banco não pode expor dados internos');
  check(test.calls.every(call=>!call.url.includes('api/reservations')),'Nenhuma chamada administrativa do visitante');
  return {assertions,scope:'Handler real com transporte, banco e criptografia simulados; não valida Supabase remoto.'};
}

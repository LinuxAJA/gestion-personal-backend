import test from 'node:test';
import assert from 'node:assert/strict';
import { GestionRepository } from '../src/repositories/gestion.repository.js';

const json = (value, status = 200) => new Response(JSON.stringify(value), {status, headers:{'Content-Type':'application/json'}});
const repo = (fetchImpl, timeoutMs = 1000) => new GestionRepository({gestionUrl:'https://gestion.example.com', timeoutMs, fetchImpl});

test('tres solicitudes concurrentes con mismo Bearer y sin redirecciones', async () => {
  const calls = [];
  let release;
  const barrier = new Promise(resolve => { release = resolve; });
  const r = repo(async (url, opts) => {
    calls.push([url.pathname, opts]);
    if (calls.length === 3) release();
    await barrier;
    return json({data: [url.pathname]});
  });
  const result = await r.obtenerDatos('Bearer token-de-prueba');
  assert.deepEqual(result.flat(), ['/api/usuarios','/api/telefonos','/api/perfiles-sociales']);
  assert.equal(calls.length, 3);
  for (const [, opts] of calls) {
    assert.equal(opts.headers.Authorization, 'Bearer token-de-prueba');
    assert.equal(opts.redirect, 'error');
    assert.equal(opts.method, 'GET');
  }
});
test('rechaza respuestas HTTP no exitosas y no confía en mensajes externos', async () => {
  for (const [upstream, expected] of [[401,401],[403,403],[500,502],[503,503],[504,503],[404,502]]) {
    await assert.rejects(repo(async () => json({error:'secreto'}, upstream)).obtenerDatos('Bearer x'), {status:expected});
  }
});
test('rechaza JSON inválido, cuerpo no JSON y data no array', async () => {
  for (const resp of [() => new Response('<html>error</html>'), () => new Response('{', {headers:{'Content-Type':'application/json'}}), () => json({data:{}})]) {
    await assert.rejects(repo(async () => resp()).obtenerDatos('Bearer x'), {status:502});
  }
});
test('si una petición falla, cancela las demás', async () => {
  let cancelled = false;
  const r = repo(async (url,{signal}) => {
    if (url.pathname === '/api/usuarios') return json({},500);
    return new Promise((resolve,reject) => signal.addEventListener('abort',()=>{cancelled=true;reject(signal.reason);},{once:true}));
  });
  await assert.rejects(r.obtenerDatos('Bearer x'), {status:502});
  assert.equal(cancelled,true);
});
test('timeout compartido devuelve 503; error de red devuelve 502', async () => {
  await assert.rejects(repo(async (url,{signal}) => new Promise((resolve,reject) => signal.addEventListener('abort',()=>reject(signal.reason),{once:true})),20).obtenerDatos('Bearer x'), {status:503});
  await assert.rejects(repo(async () => {throw new TypeError('network');}).obtenerDatos('Bearer x'), {status:502});
});
test('health consulta solo el endpoint público, sin token', async () => {
  await repo(async (url,opts)=>{assert.equal(url.pathname,'/health'); assert.equal(opts.headers.Authorization,undefined); return json({status:'ok'});}).health();
  await assert.rejects(repo(async()=>json({status:'error'})).health(), {status:502});
});

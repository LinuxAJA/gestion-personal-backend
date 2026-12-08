// Requiere npm install. Usa gestión simulada; no usa una BD ni credenciales reales.
import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { multipage } from '../fixtures/report-data.js';
import { once } from 'node:events';
const secret = 'test-only-secret-never-use-in-production-1234567890';
const config = loadEnv({JWT_SECRET:secret,GESTION_SERVICE_URL:'https://gestion.example.com', CORS_ORIGIN:'https://cliente.example.com',GESTION_SERVICE_TIMEOUT_MS:'1000'});
const token = jwt.sign({email:'prueba@example.com'}, secret, {algorithm:'HS256',subject:'1',expiresIn:'1h'});
const bearer = {Authorization:`Bearer ${token}`};
const json = (data, status=200) => new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
async function withApp(fetchImpl, run) {
  const server = createApp(config,{fetchImpl}).listen(0,'127.0.0.1');
  await once(server,'listening');
  try { await run(`http://127.0.0.1:${server.address().port}`); }
  finally { server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); }
}
async function expectError(res, status) {
  assert.equal(res.status,status);
  assert.match(res.headers.get('content-type'),/application\/json/);
  const body = await res.json();
  assert.deepEqual(Object.keys(body).sort(),['detalles','error']);
  assert.equal(typeof body.error,'string');
  assert.ok(Array.isArray(body.detalles));
  assert.equal(res.headers.get('content-disposition'),null);
}
async function expectPdf(res) {
  assert.equal(res.status,200);
  assert.equal(res.headers.get('content-type'),'application/pdf');
  assert.match(res.headers.get('content-disposition'),/^attachment; filename="reporte_personas_\d{4}-\d{2}-\d{2}\.pdf"$/);
  assert.equal(res.headers.get('cache-control'),'no-store');
  const bytes = Buffer.from(await res.arrayBuffer());
  assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
  assert.match(bytes.subarray(-30).toString(),/%%EOF/);
  return bytes;
}
test('sin JWT, inválido, vencido, HS384 o claims incompletos: 401 sin consultar gestión', async () => {
  await withApp(()=>{throw Error('No debía consultar gestión');},async base=>{
    const invalid = ['xxx',jwt.sign({email:'prueba@example.com'},secret,{subject:'1',expiresIn:-1}),jwt.sign({email:'prueba@example.com'},secret,{algorithm:'HS384',subject:'1',expiresIn:'1h'}),jwt.sign({},secret)];
    await expectError(await fetch(base+'/api/reportes/personas'),401);
    for (const value of invalid) await expectError(await fetch(base+'/api/reportes/personas',{headers:{Authorization:`Bearer ${value}`}}),401);
  });
});
test('PDF multipágina con JWT y datos de tres endpoints', async () => {
  const data = multipage();
  const paths = ['/api/usuarios','/api/telefonos','/api/perfiles-sociales'];
  await withApp(async (url,options)=>{
    assert.equal(options.headers.Authorization,bearer.Authorization);
    return json({data:data[paths.indexOf(url.pathname)]});
  },async base=>{
    const bytes=await expectPdf(await fetch(base+'/api/reportes/personas',{headers:bearer}));
    assert.ok(bytes.length>1000);
  });
});
test('PDF vacío válido', async () => {
  await withApp(async()=>json({data:[]}),async base=>{await expectPdf(await fetch(base+'/api/reportes/personas',{headers:bearer}));});
});
test('gestión no disponible o respuesta incompatible no produce PDF', async () => {
  for (const [mock,status] of [[async()=>json({},503),503],[async()=>json({data:null}),502],[async()=>{throw new TypeError('network');},502],[async()=>json({},401),401]]) {
    await withApp(mock,async base=>{await expectError(await fetch(base+'/api/reportes/personas',{headers:bearer}),status);});
  }
});
test('health público y CORS', async () => {
  await withApp(async()=>json({status:'ok'}),async base=>{
    assert.equal((await fetch(base+'/health')).status,200);
    assert.equal((await fetch(base+'/health/gestion')).status,200);
    const denied=await fetch(base+'/health',{headers:{Origin:'https://otro.example.com'}}); await expectError(denied,403);
    const allowed=await fetch(base+'/health',{headers:{Origin:'https://cliente.example.com'}});
    assert.equal(allowed.headers.get('access-control-allow-origin'),'https://cliente.example.com');
  });
});
test('producción exige HTTPS y no permite rutas o credenciales en URL', () => {
  for(const url of ['http://localhost:3000','https://user:pass@example.com','https://example.com/api','https://example.com/?a=1']) {
    assert.throws(()=>loadEnv({NODE_ENV:'production',JWT_SECRET:secret,GESTION_SERVICE_URL:url}));
  }
});

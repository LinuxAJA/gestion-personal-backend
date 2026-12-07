import test from 'node:test';
import assert from 'node:assert/strict';
import {randomCode,randomToken,sha,challenge,codeHash,equal,encrypt,decrypt} from '../src/utils/crypto.js';
import {AuthModel as M} from '../src/models/auth.model.js';
test('códigos y hashes',()=>{for(let i=0;i<100;i++)assert.match(randomCode(),/^\d{8}$/);assert.equal(M.codigo('00123456'),'00123456');assert.throws(()=>M.codigo(123456));assert.equal(sha(randomToken()).length,64);assert.notEqual(codeHash('secret','a','00123456'),codeHash('secret','b','00123456'));});
test('PKCE y cifrado',()=>{assert.equal(challenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'),'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');const key='ab'.repeat(32),v=randomToken();assert.equal(decrypt(encrypt(v,key),key),v);assert.equal(equal('a','b'),false);});
test('validación de modelos',()=>{assert.equal(M.correo(' A@B.CO '),'a@b.co');assert.throws(()=>M.password('é'.repeat(37),true));assert.throws(()=>M.nombre('x'.repeat(121)));assert.throws(()=>new M(null));assert.throws(()=>M.token('x'));assert.equal(M.password('12345678',true),'12345678');});

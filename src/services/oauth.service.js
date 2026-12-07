import {randomUUID} from 'node:crypto';
import {env} from '../config/env.js';
import {authRepository as accounts} from '../repositories/auth.repository.js';
import {oauthRepository as repo} from '../repositories/oauth.repository.js';
import {providers} from './providers.js';
import {emailService} from './email.service.js';
import {checkLimits,hashCode} from './auth.service.js';
import {randomToken,randomCode,sha,challenge,equal,encrypt,decrypt} from '../utils/crypto.js';
import {AuthModel} from '../models/auth.model.js';
import {HttpError} from '../utils/http-error.js';
import {issueToken} from './jwt.service.js';
const invalid=()=>new HttpError(400,'Desafío o código inválido, usado o vencido.');
export class OAuthService {
 async start(provider,app){if(env.mobile)app=AuthModel.token(app);else app=null;const state=randomToken(),correlation=randomToken(),verifier=provider==='google'?randomToken():null;await repo.cleanup();await repo.start(randomUUID(),provider,sha(state),sha(correlation),app,verifier?encrypt(verifier,env.OAUTH_PROVIDER_ENCRYPTION_KEY):null);return {url:providers[provider].authorization(state,verifier),correlation};}
 async consume(provider,state,correlation){const t=await repo.consumeState(provider,sha(AuthModel.token(state)),sha(AuthModel.token(correlation)));if(!t)throw new HttpError(400,'State OAuth inválido o vencido.');return t;}
 async complete(tx,t,p){let a=await accounts.account(tx,p.correo);const existing=await accounts.identity(tx,t.proveedor,p.external);if(existing&&(!a||existing.cuenta_id!==a.id))throw new HttpError(409,'Conflicto de identidad OAuth.');if(a){const linked=await accounts.accountIdentity(tx,a.id,t.proveedor);if(linked&&linked.proveedor_usuario_id!==p.external)throw new HttpError(409,'Conflicto de identidad OAuth.');if(!a.verificada)await accounts.takeOver(tx,a.id);}else a=await accounts.create(tx,p.correo,p.nombre,null,true);if(!existing)await accounts.link(tx,a.id,t.proveedor,p.external);const code=randomToken();await repo.issue(tx,t.id,a.id,sha(code));return code;}
 async callback(t,code){if(typeof code!=='string'||!code||code.length>4096)throw new HttpError(400,'Código del proveedor inválido.');const p=await providers[t.proveedor].authenticate(code,t.provider_verifier_cifrado?decrypt(t.provider_verifier_cifrado,env.OAUTH_PROVIDER_ENCRYPTION_KEY):null);if(p.trusted){const codigo=await accounts.transaction(async tx=>{await accounts.lock(tx,p.correo);return this.complete(tx,t,p);});return {codigo};}const desafio=randomToken(),verification=randomCode();await accounts.transaction(async tx=>{await accounts.lock(tx,p.correo);await checkLimits(tx,p.correo);await repo.pending(tx,t.id,p,sha(desafio),hashCode(`oauth:${t.id}`,verification));});const result={desafio,verificacion_requerida:'true'};try{await emailService.send(p.correo,p.nombre,verification);}catch{result.error='envio_fallido';}return result;}
 async withChallenge(desafio,fn){const hash=sha(desafio),hint=await repo.findChallenge(hash);if(!hint)throw invalid();return accounts.transaction(async tx=>{await accounts.lock(tx,hint.correo);const t=await repo.lockedChallenge(tx,hash);if(!t)throw invalid();return fn(tx,t);});}
 async verify(desafio,code){const result=await this.withChallenge(desafio,async(tx,t)=>{if(!t.vigente||t.verificacion_intentos>=5)return null;if(!equal(t.codigo_verificacion_hash,hashCode(`oauth:${t.id}`,code))){await repo.failAttempt(tx,t.id);return null;}return this.complete(tx,t,{correo:t.correo,nombre:t.nombre,external:t.proveedor_usuario_id});});if(!result)throw invalid();return {codigo:result};}
 async resend(desafio){const code=randomCode();const t=await this.withChallenge(desafio,async(tx,t)=>{await checkLimits(tx,t.correo);await repo.resend(tx,t.id,hashCode(`oauth:${t.id}`,code));return t;});await emailService.send(t.correo,t.nombre,code);return {mensaje:'Código de verificación enviado.'};}
 async exchange(code,verifier){const token=await accounts.transaction(async tx=>{const r=await repo.exchangeRow(tx,sha(code));if(!r)return null;if(r.app_code_challenge||env.mobile){if(!r.app_code_challenge||!equal(r.app_code_challenge,challenge(AuthModel.verifier(verifier))))return null;}const token=issueToken(r.cuenta_id,r.correo);await repo.consumeCode(tx,r);return token;});if(!token)throw new HttpError(401,'Código OAuth inválido, usado o vencido.');return {token};}
 redirect(params){const u=new URL(env.APP_REDIRECT_URL);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);return u.href;}
}
export const oauthService=new OAuthService();

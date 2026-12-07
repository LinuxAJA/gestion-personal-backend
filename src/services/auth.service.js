import bcrypt from 'bcrypt';
import {authRepository as repo} from '../repositories/auth.repository.js';
import {emailService} from './email.service.js';
import {env} from '../config/env.js';
import {randomCode,codeHash,equal} from '../utils/crypto.js';
import {HttpError} from '../utils/http-error.js';
import {issueToken} from './jwt.service.js';
export const generic='Si la cuenta existe y está pendiente de verificación, recibirás un código.';
export const hashCode=(context,code)=>codeHash(env.VERIFICATION_CODE_SECRET,context,code);
export async function checkLimits(tx,correo){const l=await repo.limits(tx,correo);if(l.recent||l.count>=5)throw new HttpError(429,'Límite de solicitudes de verificación alcanzado.');}
const dummyHash=bcrypt.hash('dummy-password-not-a-user',12);
export class PasswordStrategy {
 async authenticate({correo,password}){const a=await repo.byEmail(correo);const valid=await bcrypt.compare(password,a?.password||await dummyHash);if(!a?.password||!valid)throw new HttpError(401,'Credenciales incorrectas.');if(!a.verificada)throw new HttpError(403,'La cuenta no está verificada.');return {token:issueToken(a.id,a.correo)};}
}
export class AuthService {
 async register({correo,nombre,password}){const hashed=await bcrypt.hash(password,12),code=randomCode();try{await repo.transaction(async tx=>{await repo.lock(tx,correo);if(await repo.account(tx,correo))throw new HttpError(409,'El correo ya existe.');await checkLimits(tx,correo);const a=await repo.create(tx,correo,nombre,hashed);await repo.newCode(tx,a.id,hashCode(`cuenta:${a.id}`,code));});}catch(e){if(e.code==='23505')throw new HttpError(409,'El correo ya existe.');throw e;}try{await emailService.send(correo,nombre,code);}catch{throw new HttpError(503,'No fue posible enviar el código de verificación.',['La cuenta quedó registrada. Solicite el reenvío del código.']);}return {mensaje:'Cuenta registrada. Revisa tu correo para verificarla.'};}
 async resend(correo){const code=randomCode();const a=await repo.transaction(async tx=>{await repo.lock(tx,correo);const a=await repo.account(tx,correo);if(!a||a.verificada)return null;await checkLimits(tx,correo);await repo.invalidate(tx,a.id);await repo.newCode(tx,a.id,hashCode(`cuenta:${a.id}`,code));return a;});if(a)await emailService.send(correo,a.nombre,code);return {mensaje:generic};}
 async verify(correo,code){const ok=await repo.transaction(async tx=>{await repo.lock(tx,correo);const a=await repo.account(tx,correo);if(!a||a.verificada)return false;const v=await repo.currentCode(tx,a.id);if(!v||!v.vigente||v.intentos>=5)return false;if(!equal(v.codigo_hash,hashCode(`cuenta:${a.id}`,code))){await repo.failCode(tx,v.id);return false;}await repo.verify(tx,a.id,v.id);return true;});if(!ok)throw new HttpError(400,'Código inválido, usado o vencido.');return {mensaje:'Correo verificado correctamente.'};}
 login(data){return new PasswordStrategy().authenticate(data);}
 async profile(id){const a=await repo.profile(id);if(!a)throw new HttpError(404,'Cuenta no encontrada.');return a;}
}
export const authService=new AuthService();

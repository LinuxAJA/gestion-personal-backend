import {randomBytes,randomInt,createHash,createHmac,timingSafeEqual,createCipheriv,createDecipheriv} from 'node:crypto';
export const randomToken = () => randomBytes(32).toString('base64url');
export const randomCode = () => String(randomInt(100000000)).padStart(8,'0');
export const sha = value => createHash('sha256').update(value).digest('hex');
export const challenge = value => createHash('sha256').update(value).digest('base64url');
export const codeHash = (secret, context, code) => createHmac('sha256',secret).update(`${context}:${code}`).digest('hex');
export function equal(a,b) { if(typeof a!=='string'||typeof b!=='string') return false; const x=Buffer.from(a),y=Buffer.from(b); return x.length===y.length && timingSafeEqual(x,y); }
export function encrypt(value,key) { const iv=randomBytes(12), c=createCipheriv('aes-256-gcm',Buffer.from(key,'hex'),iv); const data=Buffer.concat([c.update(value,'utf8'),c.final()]); return [iv,c.getAuthTag(),data].map(x=>x.toString('base64url')).join('.'); }
export function decrypt(value,key) { const [iv,tag,data]=value.split('.').map(x=>Buffer.from(x,'base64url')); const c=createDecipheriv('aes-256-gcm',Buffer.from(key,'hex'),iv); c.setAuthTag(tag); return Buffer.concat([c.update(data),c.final()]).toString('utf8'); }

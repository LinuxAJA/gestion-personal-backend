import emailjs from '@emailjs/nodejs';
import {setTimeout as delay} from 'node:timers/promises';
import {sql} from '../config/database.js';
import {env} from '../config/env.js';
import {HttpError} from '../utils/http-error.js';
export class EmailService {
 async send(correo,nombre,code){let connection,locked=false;try{
  connection=await sql.reserve();
  // Session Pooler only: lock remains on the reserved connection.
  for(let i=0;i<40;i++){const [r]=await connection`SELECT pg_try_advisory_lock(731,901) AS locked`;if(r.locked){locked=true;break;}await delay(250);}
  if(!locked)throw new Error('busy');
  await delay(1100);
  // SDK has no documented cancellation interface. Keep lock until SDK settles.
  await emailjs.send(env.EMAILJS_SERVICE_ID,env.EMAILJS_TEMPLATE_ID,{to_email:correo,to_name:nombre,verification_code:code,expiration_minutes:15},{publicKey:env.EMAILJS_PUBLIC_KEY,privateKey:env.EMAILJS_PRIVATE_KEY});
 }catch{throw new HttpError(503,'No fue posible enviar el código de verificación.',['Solicite el reenvío del código.']);}finally{if(connection){try{if(locked)await connection`SELECT pg_advisory_unlock(731,901)`;}finally{connection.release();}}}}
}
export const emailService=new EmailService();

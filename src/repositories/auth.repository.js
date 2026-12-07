import {sql} from '../config/database.js';
export class AuthRepository {
 transaction(fn){return sql.begin(fn);}
 async lock(tx,correo){await tx`SELECT pg_advisory_xact_lock(hashtextextended(${correo}, 731))`;}
 async account(tx,correo){return (await tx`SELECT * FROM authentication.cuenta WHERE correo=${correo} FOR UPDATE`)[0];}
 async byEmail(correo){return (await sql`SELECT * FROM authentication.cuenta WHERE correo=${correo}`)[0];}
 async profile(id){return (await sql`SELECT id,correo,nombre,verificada FROM authentication.cuenta WHERE id=${id}`)[0];}
 async create(tx,correo,nombre,password,verified=false){return (await tx`INSERT INTO authentication.cuenta(correo,nombre,password,verificada) VALUES(${correo},${nombre},${password},${verified}) RETURNING *`)[0];}
 async invalidate(tx,id){await tx`UPDATE authentication.codigo_verificacion SET invalidado=true WHERE cuenta_id=${id} AND NOT usado AND NOT invalidado`;}
 async newCode(tx,id,hash){await tx`INSERT INTO authentication.codigo_verificacion(cuenta_id,codigo_hash,expira_en) VALUES(${id},${hash},clock_timestamp()+interval '15 minutes')`;}
 async currentCode(tx,id){return (await tx`SELECT *, expira_en>clock_timestamp() AS vigente FROM authentication.codigo_verificacion WHERE cuenta_id=${id} AND NOT usado AND NOT invalidado ORDER BY id DESC LIMIT 1 FOR UPDATE`)[0];}
 async failCode(tx,id){await tx`UPDATE authentication.codigo_verificacion SET intentos=intentos+1,invalidado=(intentos+1>=5) WHERE id=${id} AND intentos<5`;}
 async verify(tx,id,codeId){await tx`UPDATE authentication.codigo_verificacion SET usado=true WHERE id=${codeId}`;await tx`UPDATE authentication.cuenta SET verificada=true,actualizada_en=clock_timestamp() WHERE id=${id}`;}
 async limits(tx,correo){return (await tx`WITH conventional AS (SELECT v.creado_en AS fecha,row_number() OVER(ORDER BY v.id) AS n FROM authentication.codigo_verificacion v JOIN authentication.cuenta c ON c.id=v.cuenta_id WHERE c.correo=${correo}), events AS (SELECT fecha,n>1 AS counted FROM conventional UNION ALL SELECT unnest(envios_en),true FROM authentication.oauth_transaccion WHERE correo=${correo}) SELECT count(*) FILTER(WHERE counted AND fecha>clock_timestamp()-interval '1 hour')::int AS count,coalesce(bool_or(fecha>clock_timestamp()-interval '60 seconds'),false) AS recent FROM events`)[0];}
 async identity(tx,provider,external){return (await tx`SELECT * FROM authentication.identidad_oauth WHERE proveedor=${provider} AND proveedor_usuario_id=${external}`)[0];}
 async accountIdentity(tx,id,provider){return (await tx`SELECT * FROM authentication.identidad_oauth WHERE cuenta_id=${id} AND proveedor=${provider}`)[0];}
 async link(tx,id,provider,external){await tx`INSERT INTO authentication.identidad_oauth(cuenta_id,proveedor,proveedor_usuario_id) VALUES(${id},${provider},${external})`;}
 async takeOver(tx,id){await tx`UPDATE authentication.cuenta SET password=NULL,verificada=true,actualizada_en=clock_timestamp() WHERE id=${id}`;await this.invalidate(tx,id);}
 async health(){await sql`SELECT 1 FROM authentication.cuenta LIMIT 1`;await sql`SELECT 1 FROM authentication.identidad_oauth LIMIT 1`;await sql`SELECT 1 FROM authentication.codigo_verificacion LIMIT 1`;await sql`SELECT 1 FROM authentication.codigo_oauth LIMIT 1`;await sql`SELECT 1 FROM authentication.oauth_transaccion LIMIT 1`;}
}
export const authRepository=new AuthRepository();

import {HttpError} from '../utils/http-error.js';
const fail = msg => {throw new HttpError(400,'Error de validación.',[msg]);};
export class AuthModel {
 static object(body){if(!body||typeof body!=='object'||Array.isArray(body)) fail('Se requiere un objeto JSON.');return body;}
 static correo(v){if(typeof v!=='string')fail('Correo obligatorio.');v=v.trim().toLowerCase();if(v.length>150||!/^\S+@[^\s@]+\.[^\s@]+$/.test(v)||v.split('@').length!==2)fail('Correo inválido.');return v;}
 static nombre(v){if(typeof v!=='string'||!v.trim()||v.trim().length>120)fail('Nombre obligatorio, máximo 120 caracteres.');return v.trim();}
 static password(v,register=false){if(typeof v!=='string'||!v.length||Buffer.byteLength(v)>72||(register&&[...v].length<8))fail('Contraseña inválida (mínimo 8 caracteres al registrar, máximo 72 bytes).');return v;}
 static codigo(v){if(typeof v!=='string'||!/^\d{8}$/.test(v))fail('Código de ocho dígitos requerido.');return v;}
 static token(v,status=400){if(typeof v!=='string'||! /^[A-Za-z0-9_-]{43}$/.test(v))throw new HttpError(status,'Código o identificador inválido.');return v;}
 static verifier(v){if(typeof v!=='string'||! /^[A-Za-z0-9._~-]{43,128}$/.test(v))throw new HttpError(401,'Código OAuth inválido.');return v;}
 constructor(body){this.body=AuthModel.object(body);}
 registro(){return {correo:AuthModel.correo(this.body.correo),nombre:AuthModel.nombre(this.body.nombre),password:AuthModel.password(this.body.password,true)};}
 login(){return {correo:AuthModel.correo(this.body.correo),password:AuthModel.password(this.body.password)};}
}

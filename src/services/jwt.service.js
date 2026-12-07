import jwt from 'jsonwebtoken';
import {env} from '../config/env.js';
import {HttpError} from '../utils/http-error.js';
export function issueToken(id,email){return jwt.sign({email},env.JWT_SECRET,{algorithm:'HS256',subject:String(id),expiresIn:env.jwtExpires});}
export function verifyToken(token){try{const p=jwt.verify(token,env.JWT_SECRET,{algorithms:['HS256']});if(typeof p.sub!=='string'||! /^[1-9]\d*$/.test(p.sub)||Number(p.sub)>2147483647||typeof p.email!=='string'||!p.email||!Number.isInteger(p.iat)||!Number.isInteger(p.exp)||p.exp<=p.iat)throw Error();return p;}catch{throw new HttpError(401,'El token es inválido o ha expirado.');}}

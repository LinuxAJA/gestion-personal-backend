import {verifyToken} from '../services/jwt.service.js';
import {HttpError} from '../utils/http-error.js';
export function authenticate(req,res,next){const m=/^Bearer ([^\s]+)$/i.exec(req.get('Authorization')||'');if(!m)throw new HttpError(401,'Token requerido.');req.auth=verifyToken(m[1]);next();}

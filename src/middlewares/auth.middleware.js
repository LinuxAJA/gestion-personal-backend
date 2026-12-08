import jwt from 'jsonwebtoken';
import { HttpError } from '../utils/http-error.js';

export function authenticate(jwtSecret) {
  return (req, res, next) => {
    const authorization = req.get('Authorization') || '';
    const match = /^Bearer ([^\s]+)$/i.exec(authorization);
    if (!match) return next(new HttpError(401, 'Token requerido.'));
    try {
      const p = jwt.verify(match[1], jwtSecret, { algorithms: ['HS256'] });
      if (!p || typeof p.sub !== 'string' || !/^[1-9]\d*$/.test(p.sub) || Number(p.sub) > 2147483647 ||
          typeof p.email !== 'string' || !p.email.trim() || !Number.isInteger(p.iat) ||
          !Number.isInteger(p.exp) || p.exp <= p.iat) throw new Error('Claims inválidos');
      req.auth = p;
      req.authorization = authorization;
      return next();
    } catch {
      return next(new HttpError(401, 'El token es inválido o ha expirado.'));
    }
  };
}

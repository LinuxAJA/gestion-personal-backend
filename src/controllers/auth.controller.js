import {AuthModel as M} from '../models/auth.model.js';
import {authService as service} from '../services/auth.service.js';
export class AuthController {
 async register(req,res){res.status(201).json(await service.register(new M(req.body).registro()));}
 async login(req,res){res.json(await service.login(new M(req.body).login()));}
 async verify(req,res){const b=M.object(req.body);res.json(await service.verify(M.correo(b.correo),M.codigo(b.codigo)));}
 async resend(req,res){res.json(await service.resend(M.correo(M.object(req.body).correo)));}
 async profile(req,res){res.json(await service.profile(Number(req.auth.sub)));}
}

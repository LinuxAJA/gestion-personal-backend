import {Router} from 'express';
import {AuthController} from '../controllers/auth.controller.js';
import {OAuthController} from '../controllers/oauth.controller.js';
import {authenticate} from '../middlewares/auth.middleware.js';
const a=new AuthController(),o=new OAuthController(),r=Router();
r.post('/registro',a.register);r.post('/login',a.login);r.post('/verificar',a.verify);r.post('/reenviar-verificacion',a.resend);r.get('/perfil',authenticate,a.profile);
for(const p of ['google','facebook']){r.get(`/${p}`,o.start(p));r.get(`/${p}/callback`,o.callback(p));}
r.post('/oauth/verificar-correo',o.verify);r.post('/oauth/reenviar-verificacion',o.resend);r.post('/oauth/token',o.exchange);r.get('/oauth/resultado',o.result);
export default r;

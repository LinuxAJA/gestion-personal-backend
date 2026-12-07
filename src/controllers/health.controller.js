import {authRepository} from '../repositories/auth.repository.js';
import {HttpError} from '../utils/http-error.js';
export class HealthController { health(req,res){res.json({status:'ok',service:'authentication'});} async database(req,res){try{await authRepository.health();res.json({status:'ok',schema:'authentication'});}catch{throw new HttpError(503,'Base de datos no disponible.');}} }

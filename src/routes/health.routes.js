import {Router} from 'express';
import {HealthController} from '../controllers/health.controller.js';
const r=Router(),c=new HealthController();r.get('/',c.health);r.get('/db',c.database);export default r;

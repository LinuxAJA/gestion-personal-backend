import {app} from './app.js';
import {env} from './config/env.js';
import {sql} from './config/database.js';
const server=app.listen(env.port,'0.0.0.0',()=>console.log(`Autenticación disponible en puerto ${env.port}`));
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>{server.close(async()=>{await sql.end({timeout:5});process.exit(0);});});

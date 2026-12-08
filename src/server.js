import { loadEnv } from './config/env.js';
import { createApp } from './app.js';

const config = loadEnv();
const server = createApp(config).listen(config.port, '0.0.0.0', () => {
  console.log(`personal-reportes escuchando en puerto ${config.port}`);
});
server.on('error', error => { console.error(`No fue posible iniciar reportes: ${error.code || 'ERROR'}`); process.exitCode = 1; });

import 'dotenv/config';
const required=['DATABASE_URL','JWT_SECRET','VERIFICATION_CODE_SECRET','EMAILJS_SERVICE_ID','EMAILJS_TEMPLATE_ID','EMAILJS_PUBLIC_KEY','EMAILJS_PRIVATE_KEY','GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET','GOOGLE_CALLBACK_URL','FACEBOOK_APP_ID','FACEBOOK_APP_SECRET','FACEBOOK_CALLBACK_URL','FACEBOOK_GRAPH_VERSION','APP_REDIRECT_URL','OAUTH_PROVIDER_ENCRYPTION_KEY'];
for(const k of required)if(!process.env[k])throw new Error(`Falta ${k}`);
for(const k of ['JWT_SECRET','VERIFICATION_CODE_SECRET'])if(process.env[k].length<32)throw new Error(`${k} requiere al menos 32 caracteres`);
if(process.env.JWT_SECRET===process.env.VERIFICATION_CODE_SECRET)throw new Error('Secretos deben ser independientes');
if(!/^[a-fA-F0-9]{64}$/.test(process.env.OAUTH_PROVIDER_ENCRYPTION_KEY))throw new Error('Clave de cifrado: 64 caracteres hex');
const production=process.env.NODE_ENV==='production';
const redirect=new URL(process.env.APP_REDIRECT_URL);
const mobile=!['http:','https:'].includes(redirect.protocol);
if(!mobile&&redirect.pathname!=='/api/auth/oauth/resultado')throw new Error('Destino de evaluación inválido');
if(redirect.search||redirect.hash||redirect.username||redirect.password||['javascript:','data:','file:'].includes(redirect.protocol))throw new Error('Destino inválido');
for(const provider of ['GOOGLE','FACEBOOK']){const u=new URL(process.env[`${provider}_CALLBACK_URL`]);if((production&&u.protocol!=='https:')||!['http:','https:'].includes(u.protocol)||u.pathname!==`/api/auth/${provider.toLowerCase()}/callback`||u.search||u.hash)throw new Error('Callback inválido');}
if(production&&!mobile&&redirect.protocol!=='https:')throw new Error('HTTPS requerido');
if(!/^v\d+\.\d+$/.test(process.env.FACEBOOK_GRAPH_VERSION))throw new Error('Configure versión Graph habilitada');
export const env={...process.env,production,mobile,port:Number(process.env.PORT||process.env.LOCAL_PORT||3001),origins:(process.env.CORS_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean),jwtExpires:process.env.JWT_EXPIRES_IN||'1h'};

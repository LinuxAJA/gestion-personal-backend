# Gestión de personal — Backend de microservicios

**Estado al 9 de diciembre de 2026:** backend finalizado. Los tres microservicios están implementados, desplegados en Render y las pruebas contra Render fueron superadas, según confirmación del responsable del proyecto. Esta consolidación no constituye una nueva ejecución independiente de pruebas; no se dispone de logs individuales, commit SHA ni valores privados de configuración. El alcance de backend queda cerrado; comienza la integración React Native.

API REST para autenticación por correo, Google y Facebook; gestión de personas, teléfonos, redes y perfiles; generación de reportes PDF. Cliente previsto: React Native. Node.js >=20.12, Express, ES Modules, PostgreSQL en Supabase mediante Postgres.js; PDFKit. Repositorio: `LinuxAJA/gestion-personal-backend`.

## Arquitectura y servicios

```mermaid
flowchart LR
  RN[React Native / Postman] -->|Registro, login, OAuth| A[Autenticación]
  A -->|JWT| RN
  RN -->|Bearer| G[Gestión]
  RN -->|Bearer| R[Reportes]
  R -->|HTTPS, mismo Bearer| G
  R -->|PDF| RN
  A -->|app_auth| DB1[(authentication)]
  G -->|app_gestion| DB2[(personal_management)]
  A <-->|OAuth| O[Google / Facebook]
  A -->|HTTPS| E[EmailJS]
  subgraph Supabase PostgreSQL
    DB1
    DB2
  end
```

| Servicio       | Rama                  | Plataforma | URL pública                                        | Local                 |
| -------------- | --------------------- | ---------- | --------------------------------------------------- | --------------------- |
| Autenticación | `srv-autenticacion` | Render     | https://gestion-personal-autenticacion.onrender.com | http://localhost:3001 |
| Gestión       | `srv-gestion`       | Render     | https://gestion-personal-gestion.onrender.com       | http://localhost:3000 |
| Reportes       | `srv-reportes`      | Render     | https://gestion-personal-reportes.onrender.com      | http://localhost:3002 |

Las cuentas autenticadas y las personas gestionadas son independientes. Reportes no tiene BD. Los servicios de gestión y reportes verifican el mismo JWT HS256 emitido por autenticación. No hay API Gateway ni Supabase Auth.

## Instalación local

Requisitos: Git, Node.js >=20.12 (Node 22 recomendado), npm, acceso a Supabase y configuración de proveedores. Para ejecutar simultáneamente usar tres directorios o worktrees, no cambiar la rama de un directorio mientras se trabaja en otro servicio.

```bash
git clone https://github.com/LinuxAJA/gestion-personal-backend.git backend
git -C backend fetch origin
git -C backend worktree add --detach ../srv-gestion origin/srv-gestion
git -C backend worktree add --detach ../srv-autenticacion origin/srv-autenticacion
git -C backend worktree add --detach ../srv-reportes origin/srv-reportes
```

Los worktrees anteriores sirven para ejecutar la versión remota sin modificar ramas; para editar, usar ramas locales correspondientes. En cada directorio ejecutar `npm ci` si existe lockfile (si no, `npm install` y versionarlo), copiar `.env.example` a `.env`, completar configuración y ejecutar `npm test` y `npm run dev` (o `npm start`). Mantener tres terminales. No sobrescribir un .env existente. No repetir npm init.

## Base de datos: instalación completa en Supabase

El directorio `sql/` permite preparar un proyecto Supabase nuevo sin copiar datos de producción. Contiene la estructura de las ocho tablas originales contrastadas con las consultas de catálogo compartidas y la tabla auxiliar OAuth de la migración entregada. No modifica las reglas del backend ni los contratos del frontend. Para instrucciones completas: [`sql/LEEME.md`](sql/LEEME.md).

| Orden      | Script                           | Finalidad                                                                                                                          |
| ---------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Auditoría | `00_auditoria_catalogo.sql`    | Inspección de solo lectura de la BD existente (opcional antes de instalar).                                                       |
| 1          | `01_roles_y_esquemas.sql`      | Roles PostgreSQL `app_auth` y `app_gestion`, credenciales independientes y esquemas.                                           |
| 2          | `02_authentication.sql`        | Cuenta, identidad OAuth y códigos de verificación/intercambio.                                                                   |
| 3          | `03_personal_management.sql`   | Personas, teléfonos, redes y perfiles.                                                                                            |
| 4          | `04_oauth_transaccion.sql`     | Persistencia de state, desafíos y PKCE; equivalente a la migración `sql/001_oauth_transaccion.sql` de auth. Ejecutar solo uno. |
| 5          | `05_permisos.sql`              | CRUD por esquema propio y USAGE/SELECT de secuencias; sin acceso cruzado.                                                          |
| Opcional   | `06_cuentas_prueba.sql`        | Cuenta verificada y pendiente; hashes bcrypt coste 12 generados por el responsable.                                                |
| Opcional   | `07_personas_prueba.sql`       | Fixtures ficticios para CRUD y PDF.                                                                                                |
| 8          | `08_verificar_instalacion.sql` | Verificación de inventario y permisos efectivos, solo lectura.                                                                    |

Ejecutar 01–05 por separado en SQL Editor como administrador de un **proyecto nuevo**; 06–07 exclusivamente en QA aislado, habilitándolos expresamente; después 08. Si la BD ya está configurada, no repetir la creación ni los grants: ejecutar solo los scripts de lectura 00 y 08 si se requiere comprobación. No hay DROP/TRUNCATE ni migración destructiva. Total: dos esquemas, nueve tablas y siete secuencias. Cuentas y personas independientes, sin FK entre esquemas. No exponer los esquemas en Data API ni usar el rol administrativo `postgres` como credencial de ejecución.

Generar dos contraseñas fuertes e independientes para los roles, sustituir marcadores en copia privada de 01 (no guardar en Git). Usar Supabase Connect / Session Pooler puerto 5432 y SSL require, con usuario propio según la referencia de proyecto y contraseña URL-encoded en cada `DATABASE_URL`. Reportes no tiene conexión a BD. Generar secretos independientes con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`; JWT_SECRET idéntico en los tres servicios.

**Pruebas:** las cuentas `verificada@example.invalid` y `pendiente@example.invalid` son fixtures opcionales sin contraseñas públicas. Generar los hashes con bcrypt desde autenticación siguiendo `sql/LEEME.md`; la primera debe obtener JWT y la segunda 403 con contraseña correcta. Para EmailJS y OAuth se requiere correo real controlado y prueba por API; no se insertan códigos ni identidades de proveedores ficticios. Los scripts de datos no deben ejecutarse contra el entorno público de producción.

**Evidencia:** los despliegues y pruebas del backend están completados según la confirmación previa del responsable. La reconstrucción SQL se ha contrastado estáticamente con las fuentes, pero no se ha ejecutado contra una nueva instancia. Se eligen roles sin privilegios administrativos y secuencias SERIAL estándar; la configuración exacta del catálogo de producción (incluidos RLS, triggers, atributos de roles, ACL y defaults de secuencias) debe contrastarse mediante 00 si se requiere una reproducción exacta. La instalación nueva no depende de políticas RLS ni de extensiones adicionales; el aislamiento se basa en permisos SQL.

## Variables de entorno

| Variable                      | Servicios      | Valor / finalidad                                                           |
| ----------------------------- | -------------- | --------------------------------------------------------------------------- |
| NODE_ENV                      | Todos          | development local / production Render                                       |
| PORT                          | Todos          | Inyectado por Render; no fijarlo allí                                      |
| LOCAL_PORT                    | Todos          | Gestión 3000, auth 3001, reportes 3002                                     |
| JWT_SECRET                    | Todos          | Secreto compartido, mínimo 32 caracteres; privado                          |
| CORS_ORIGIN                   | Todos          | Lista de orígenes exactos separados por coma; sin Origin permitido         |
| DATABASE_URL                  | Auth, gestión | Session Pooler 5432, SSL; rol propio                                        |
| APP_TIME_ZONE                 | Gestión       | America/Bogota                                                              |
| JWT_EXPIRES_IN                | Auth           | 1h                                                                          |
| VERIFICATION_CODE_SECRET      | Auth           | Secreto HMAC independiente                                                  |
| OAUTH_PROVIDER_ENCRYPTION_KEY | Auth           | 64 caracteres hex para AES-256-GCM                                          |
| EMAILJS_SERVICE_ID            | Auth           | ID del servicio de correo                                                   |
| EMAILJS_TEMPLATE_ID           | Auth           | ID de plantilla                                                             |
| EMAILJS_PUBLIC_KEY            | Auth           | Clave pública EmailJS                                                      |
| EMAILJS_PRIVATE_KEY           | Auth           | Clave privada EmailJS                                                       |
| GOOGLE_CLIENT_ID              | Auth           | ID cliente OAuth web                                                        |
| GOOGLE_CLIENT_SECRET          | Auth           | Secreto OAuth                                                               |
| GOOGLE_CALLBACK_URL           | Auth           | Callback exacto del backend                                                 |
| FACEBOOK_APP_ID               | Auth           | ID aplicación Meta                                                         |
| FACEBOOK_APP_SECRET           | Auth           | Secreto aplicación Meta                                                    |
| FACEBOOK_CALLBACK_URL         | Auth           | Callback exacto del backend                                                 |
| FACEBOOK_GRAPH_VERSION        | Auth           | Versión habilitada en la aplicación (valor real no suministrado)          |
| APP_REDIRECT_URL              | Auth           | Resultado de evaluación o deep link móvil real                            |
| GESTION_SERVICE_URL           | Reportes       | https://gestion-personal-gestion.onrender.com (local http://localhost:3000) |
| GESTION_SERVICE_TIMEOUT_MS    | Reportes       | 90000                                                                       |
| REPORT_TIME_ZONE              | Reportes       | America/Bogota                                                              |

No publicar `.env`, secretos o tokens. React Native utiliza únicamente URL públicas y JWT de usuario, no estas credenciales.

## Configuración Google, Facebook y EmailJS

### Google OAuth

Crear cliente Web application, configurar consentimiento y usuarios de prueba cuando corresponda. Registrar exactamente:

- Producción: `https://gestion-personal-autenticacion.onrender.com/api/auth/google/callback`
- Local: `http://localhost:3001/api/auth/google/callback`

Copiar ID y secreto a entorno del backend. Scopes `openid email profile`; flujo Authorization Code, UserInfo HTTPS y PKCE S256 del proveedor. Correo de Gmail verificado o Workspace acreditado puede vincularse directamente; otro correo requiere prueba adicional si no se acredita titularidad.

### Facebook Login

Configurar aplicación Meta, producto Facebook Login, permisos `email public_profile`, usuarios autorizados y versión Graph habilitada. Registrar URI válida de redirección:

- Producción: `https://gestion-personal-autenticacion.onrender.com/api/auth/facebook/callback`
- Local de referencia: `http://localhost:3001/api/auth/facebook/callback` (sujeto a configuración admitida por Meta).

Configurar ID, secreto y versión Graph reales. Backend valida debug_token y /me; ante falta de evidencia de titularidad verifica el correo por EmailJS. Sin correo o cancelación se informa error. No asumir soporte de PKCE del proveedor Facebook; el PKCE de la app sí se exige en modo móvil.

### Destino final OAuth

En evaluación `APP_REDIRECT_URL=https://gestion-personal-autenticacion.onrender.com/api/auth/oauth/resultado` (local http://localhost:3001/api/auth/oauth/resultado). Para React Native configurar URI profunda real, por ejemplo `miapp://auth`, en app y backend. El valor actualmente desplegado y la URI móvil definitiva no se han comunicado. Los callbacks de proveedores anteriores no cambian. El modo móvil exige challenge S256 al abrir navegador y verifier al intercambiar; el JWT nunca viaja en URL. No enviar redirecciones arbitrarias desde el cliente.

### EmailJS

Habilitar solicitudes desde backend/no navegador, conectar servicio de correo real y crear una plantilla reutilizable. Destinatario dinámico `{{to_email}}`. Ejemplo de plantilla compatible:

```text
Asunto: Verificación de correo
Hola {{to_name}},
Tu código de verificación es {{verification_code}}.
Vence en {{expiration_minutes}} minutos.
```

| Variable de plantilla | Contenido                    |
| --------------------- | ---------------------------- |
| to_email              | Correo destinatario          |
| to_name               | Nombre                       |
| verification_code     | Código string de 8 dígitos |
| expiration_minutes    | 15                           |

Configurar ID servicio, ID plantilla, claves pública/privada en auth. Cuotas del instructivo 200/mes, 2 plantillas, 1 petición/s; coordinación PostgreSQL, 60 s entre envíos y cinco solicitudes contabilizadas/hora por correo. Rechazo conocido 503, cuenta/desafío permanece. No se garantiza detectar descarte silencioso. La app nunca envía el correo.

## Contrato de API

JSON salvo redirecciones OAuth y PDF. `Authorization: Bearer <token>`; JWT HS256 con sub string (ID positivo int32 de cuenta), email, iat, exp. Duración 1h configurable. Login y exchange devuelven `{ "token": "JWT" }`. Sin cookies de sesión, sin refresh token; cookie temporal solo correlación OAuth. Error común `{ "error": "mensaje", "detalles": [] }` con detalles strings. 401 token inválido; 403 cuenta pendiente en login o acceso/origen denegado según endpoint; 409 conflicto; 429 límites; 502/503 dependencias. No registrar secretos.

### Autenticación (15 endpoints)

| Método | Ruta                                  | Entrada                        | Éxito                          | Errores principales |
| ------- | ------------------------------------- | ------------------------------ | ------------------------------- | ------------------- |
| POST    | /api/auth/registro                    | correo,nombre,password         | 201 mensaje                     | 400,409,429,503     |
| POST    | /api/auth/verificar                   | correo,codigo                  | 200 mensaje                     | 400                 |
| POST    | /api/auth/reenviar-verificacion       | correo                         | 200 mensaje genérico           | 400,429,503         |
| POST    | /api/auth/login                       | correo,password                | 200 token                       | 400,401,403         |
| GET     | /api/auth/google                      | code_challenge en móvil       | 302                             | 400                 |
| GET     | /api/auth/google/callback             | code,state o error             | 302                             | 400                 |
| GET     | /api/auth/facebook                    | code_challenge en móvil       | 302                             | 400                 |
| GET     | /api/auth/facebook/callback           | code,state o error             | 302                             | 400                 |
| POST    | /api/auth/oauth/verificar-correo      | desafio,codigo                 | 200 codigo                      | 400,409             |
| POST    | /api/auth/oauth/reenviar-verificacion | desafio                        | 200 mensaje                     | 400,429,503         |
| POST    | /api/auth/oauth/token                 | codigo,code_verifier en móvil | 200 token                       | 401                 |
| GET     | /api/auth/oauth/resultado             | codigo o desafio               | 200 JSON                        | 400,409,429,502,503 |
| GET     | /api/auth/perfil                      | Authorization Bearer           | 200 id,correo,nombre,verificada | 401,404             |
| GET     | /health                               | —                             | 200                             | —                  |
| GET     | /health/db                            | —                             | 200                             | 503                 |

Bearer únicamente en perfil. Registro pendiente, contraseña mínimo 8 caracteres y máximo 72 bytes UTF-8, bcrypt 12; correo normalizado máximo 150, nombre máximo 120. Código 8 dígitos, 15 min, cinco intentos, HMAC-SHA256, uso único; reenvío invalida anterior. State persistente 10 min, cookie HttpOnly/SameSite=Lax/Secure en producción. Desafío de correo OAuth máximo 1h; código de intercambio SHA-256, 5 min, uso único. Una cuenta por correo; si pendiente se vincula tras acreditar titularidad, anular contraseña y códigos anteriores. Si verificada, conservar contraseña. Conflictos de identidad se rechazan. Perfil no contiene secretos.

### Gestión (21 endpoints)

| Método | Ruta                                           | Entrada                     | Éxito                                       | Errores específicos |
| ------- | ---------------------------------------------- | --------------------------- | -------------------------------------------- | -------------------- |
| GET     | /health                                        | —                          | 200                                          | —                   |
| GET     | /health/db                                     | —                          | 200                                          | 503                  |
| GET     | /api/usuarios                                  | —                          | 200 arreglo                                  | —                   |
| GET     | /api/usuarios/:id                              | ID                          | 200 objeto con telefonos y perfiles_sociales | 400,404              |
| POST    | /api/usuarios                                  | Persona                     | 201                                          | 400                  |
| PUT     | /api/usuarios/:id                              | Persona                     | 200                                          | 400,404              |
| DELETE  | /api/usuarios/:id                              | ID                          | 200 id,estado                                | 400,404              |
| GET     | /api/telefonos                                 | —                          | 200 arreglo                                  | —                   |
| GET     | /api/telefonos/usuario/:usuarioId              | ID                          | 200 arreglo                                  | 400,404              |
| POST    | /api/telefonos                                 | Teléfono + usuario_id      | 201                                          | 400,404,409          |
| PUT     | /api/telefonos/:id                             | Teléfono + activo opcional | 200                                          | 400,404              |
| DELETE  | /api/telefonos/:id                             | ID                          | 200 id                                       | 400,404              |
| GET     | /api/redes-sociales                            | —                          | 200 arreglo                                  | —                   |
| POST    | /api/redes-sociales                            | Red                         | 201                                          | 400,409              |
| PUT     | /api/redes-sociales/:id                        | Red                         | 200                                          | 400,404,409          |
| DELETE  | /api/redes-sociales/:id                        | ID                          | 200 id                                       | 400,404,409          |
| GET     | /api/perfiles-sociales                         | —                          | 200 arreglo                                  | —                   |
| GET     | /api/perfiles-sociales/usuario/:usuarioId      | ID                          | 200 arreglo                                  | 400,404              |
| POST    | /api/perfiles-sociales                         | Perfil + ambos IDs          | 201                                          | 400,404,409          |
| PUT     | /api/perfiles-sociales/:redSocialId/:usuarioId | Perfil                      | 200                                          | 400,404              |
| DELETE  | /api/perfiles-sociales/:redSocialId/:usuarioId | Ambos IDs                   | 200 claves y URL                             | 400,404              |

Todos los /api exigen Bearer; health público. GET `{ "data": ... }`; POST 201 y PUT/DELETE 200 `{ "message": "...", "data": ... }`. Entradas:

| Recurso   | POST                                                                                                                   | PUT                                                 |
| --------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Persona   | primer_nombre, segundo_nombre opcional, primer_apellido, segundo_apellido opcional, fecha_nacimiento, ciudad_domicilio | Mismos campos                                       |
| Teléfono | numero_telefono, tipo_telefono, usuario_id                                                                             | numero_telefono, tipo_telefono, activo opcional 0/1 |
| Red       | nombre, url                                                                                                            | nombre, url                                         |
| Perfil    | red_social_id, usuario_id, url_perfil                                                                                  | url_perfil solamente                                |

IDs positivos int32. Nombres/apellidos 60, ciudad 100, teléfono 30, red 80, URLs HTTP(S) 255. Fecha civil YYYY-MM-DD no futura, edad calculada en Node al escribir y consultar usando America/Bogota. Tipos Celular/Fijo/Trabajo/Otro. Persona borrado lógico, conserva relaciones; listados solo propietarios activos. Teléfonos activos e inactivos de propietarios activos visibles. POST teléfono activo por defecto, PUT conserva activo si omitido. Teléfono/perfil DELETE físico, permitido aun con propietario inactivo por ID conocido; crear/actualizar exige propietario activo. Perfil clave compuesta, duplicado 409; red con cualquier perfil asociado 409. Sin consulta histórica. Transacciones selectivas FOR UPDATE. No modificar edad/estado de persona desde cliente.

### Reportes (3 endpoints)

| Método | Ruta                       | Bearer | Éxito                                                               | Errores                                                                      |
| ------- | -------------------------- | ------ | -------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| GET     | `/health`                | No     | 200 JSON `{status:"ok",service:"personal-reportes",timestamp:...}` | 403 CORS                                                                     |
| GET     | `/health/gestion`        | No     | 200 JSON `{status:"ok",service:"personal-reportes",gestion:"ok"}`  | 502/503 dependencia; 403 CORS                                                |
| GET     | `/api/reportes/personas` | Sí    | 200 PDF adjunto                                                      | 401 token, 403 acceso, 502/503 dependencia, 500 fallo interno de generación |

Sin body ni query. Reportes obtiene tres GET concurrentes de gestión (`/api/usuarios`, `/api/telefonos`, `/api/perfiles-sociales`) reenviando Bearer; timeout compartido 90 s, sin BD. Agrupa por usuario_id y conserva todas las personas activas, incluso sin relaciones. Si falla una consulta, devuelve JSON 502/503, nunca comienza un PDF parcial. El PDF completo se genera en Buffer y se envía con:

```http
Content-Type: application/pdf
Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"
Cache-Control: no-store
```

Título, fecha/hora, correo solicitante, total, nombre, nacimiento, edad, ciudad, teléfonos con estado y perfiles con nombre de red/URL. «Sin registros» para secciones vacías, PDF válido con total cero. A4, tildes/ñ, URLs largas, Página X de Y, sin archivos persistentes. No hay snapshot transaccional entre los tres GET.

## Patrones y tecnologías

| Patrón / responsabilidad    | Aplicación                                                 |
| ---------------------------- | ----------------------------------------------------------- |
| Singleton                    | Cliente Postgres.js compartido por proceso en auth/gestión |
| Repository                   | SQL parametrizado en auth/gestión; HTTP en reportes        |
| Strategy                     | Contraseña y proveedores OAuth en auth                     |
| Adapter                      | Google/Facebook y normalización de DTO de reportes         |
| Controller / Service / Model | Capas HTTP, negocio y validación por clases                |
| Middleware                   | JWT, errores, CORS y seguridad HTTP                         |

Paquete PDF obligatorio: **PDFKit** (`pdfkit`, rango declarado `^0.17.2`), instalado con `npm install pdfkit@^0.17.2` en `srv-reportes`. Declarado en dependencies; no Chromium ni generación manual. Las versiones efectivas son las del lockfile de cada rama.

## Despliegue Render (reproducción)

Los tres Web Services ya están desplegados y probados según confirmación del responsable. Para reproducir: seleccionar repositorio y rama de la tabla, runtime Node, Root Directory raíz, build `npm ci` (lockfile versionado), start `npm start`, health `/health`, escucha 0.0.0.0:$PORT. Configurar entorno de cada servicio, HTTPS y callbacks exactos; reportes apunta a la URL pública de gestión. Verificar `/health/db` de auth/gestión y `/health/gestion` de reportes. Para una BD nueva, ejecutar los scripts de instalación 01–05 de `sql/` antes de desplegar; no ejecutar otra vez la migración auxiliar ni recrear roles/esquemas en la BD existente. Considerar arranque en frío de Render; cliente con timeout suficiente (180 s como referencia para PDF). No publicar secretos.

## Pruebas y mantenimiento

Colección global `postman/backend.postman_collection.json` y entornos Local/Render en entrega de gestión. Variables auth_url, gestion_url, reportes_url según tabla; token capturado de login o exchange. Ejecutar casos OAuth individualmente en navegador. CRUD en entorno aislado con `dg_allow_writes=true` solo para datos de prueba, IDs capturados automáticamente; limpieza conserva persona desactivada. No ejecutar toda la colección indiscriminadamente. `npm test` por rama; reportes `npm run test:unit` y `npm run sample:pdf` para QA local. Pruebas contra Render superadas según comunicación del responsable; no se adjuntaron logs individuales para certificar cobertura específica.

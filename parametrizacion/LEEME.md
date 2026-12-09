# Instalación de la base de datos del backend en Supabase

Esta carpeta reconstruye **las dos áreas de datos propias del proyecto**, no las tablas internas que Supabase administra (auth, storage, etc.). Se basa en las columnas, restricciones, índices y permisos aportados para las ocho tablas originales y en el DDL entregado para `authentication.oauth_transaccion`. Los roles son credenciales PostgreSQL de servicio, no cuentas de la aplicación. La estructura no vincula cuentas con personas. No restaura filas de producción, secretos ni la configuración privada de proveedores.

## Orden de ejecución en un proyecto Supabase nuevo

Abrir SQL Editor como administrador. Ejecutar los archivos **por separado y en este orden**. No ejecutar 01–07 en la base ya desplegada; si el proyecto ya tiene los roles/esquemas, detenerse y usar 00 para inspeccionarlos. No son migraciones repetibles ni una estrategia de actualización en caliente. Cada archivo de instalación tiene su propia transacción.

| Archivo | Función |
|---|---|
| `00_auditoria_catalogo.sql` | Solo lectura: inspeccionar catálogo de una base existente y contrastar el resultado de una instalación. No es requisito para crear un proyecto nuevo. |
| `01_roles_y_esquemas.sql` | Crea `app_auth`, `app_gestion` y los dos esquemas. Requiere dos contraseñas distintas. |
| `02_authentication.sql` | Crea cuatro tablas originales, cuatro secuencias, PK, FK, UNIQUE y CHECK. |
| `03_personal_management.sql` | Crea cuatro tablas, tres secuencias, PK, FK, UNIQUE y CHECK. |
| `04_oauth_transaccion.sql` | Crea la tabla auxiliar e índices OAuth. Es equivalente a `sql/001_oauth_transaccion.sql` de autenticación; ejecutar solo uno de ambos. |
| `05_permisos.sql` | Concede CRUD y USAGE/SELECT de secuencias únicamente al rol propio; retira accesos explícitos a los roles de Data API en estos esquemas. |
| `06_cuentas_prueba.sql` | Opcional: crea cuenta verificada y pendiente con hashes bcrypt propios; solo QA aislado. |
| `07_personas_prueba.sql` | Opcional: crea personas y relaciones ficticias para pruebas CRUD/PDF; solo QA aislado. |
| `08_verificar_instalacion.sql` | Solo lectura: comprueba inventario de nueve tablas, siete secuencias, atributos básicos de roles y permisos efectivos. |

No ejecutar todos los archivos como un único bloque. Si uno falla, revisar el error antes de continuar. No hay `DROP`, `TRUNCATE` ni actualización de datos de producción.

### Credenciales de conexión

Generar dos secretos de forma independiente (por ejemplo ejecutar dos veces `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`). Sustituir los marcadores de 01 en una copia privada; usar contraseñas hex evita problemas de comillas. No guardar la copia modificada en Git ni compartir capturas/historial SQL con los secretos. El SQL Editor puede conservar el texto de consultas: tratarlo como información sensible. Nunca reutilizar el JWT_SECRET como contraseña de BD.

En Supabase, obtener host, puerto y referencia de proyecto desde Connect / Session Pooler. Mantener la forma de usuario correspondiente al pooler (habitualmente `app_auth.<project-ref>` o `app_gestion.<project-ref>`), con la contraseña de cada rol. Ejemplo ilustrativo, no credencial real:

```dotenv
# srv-autenticacion
DATABASE_URL=postgresql://app_auth.<project-ref>:<password-url-encoded>@<pooler-host>:5432/postgres
# srv-gestion (en otro .env)
DATABASE_URL=postgresql://app_gestion.<project-ref>:<password-url-encoded>@<pooler-host>:5432/postgres
```

Usar el nombre de BD real de Connect y SSL require en Postgres.js. No publicar estas URL. Reportes no tiene `DATABASE_URL`. No agregar esquemas propios a los esquemas expuestos de Data API. La instalación utiliza acceso SQL directo por roles y no instala políticas RLS: en las tablas nuevas RLS queda deshabilitada por defecto; el aislamiento se aplica por permisos de esquema/tabla. No se afirma que la configuración de RLS, atributos de roles, propietarios o privilegios por defecto de producción sea idéntica. Se eligen roles de mínimo privilegio y secuencias SERIAL estándar para una instalación nueva; los permisos verificados se reproducen en 05. No se modifican otros esquemas.

### Cuentas y datos de prueba

`06` está deshabilitado hasta cambiar `habilitar_pruebas` a `true` y suministrar dos hashes distintos. Desde `srv-autenticacion`, con dependencias instaladas, ejecutar dos veces:

```bash
node --input-type=module -e "import bcrypt from 'bcrypt'; import {randomBytes} from 'node:crypto'; const p=randomBytes(24).toString('base64url'); console.log('password:',p); console.log('hash:',await bcrypt.hash(p,12));"
```

Guardar cada contraseña en un gestor seguro y copiar su hash en el marcador correspondiente. No existe contraseña universal predeterminada ni se escribe texto plano en la BD. No publicar las contraseñas de QA en Postman, README o Git. La cuenta `verificada@example.invalid` permite login con su contraseña (200 y JWT); `pendiente@example.invalid` debe recibir 403 con contraseña correcta. Estas cuentas se insertan para simular estados; no prueban entrega EmailJS. Para verificar registro, reenvío, códigos y OAuth, usar correo real controlado mediante la API y las credenciales de prueba del proveedor. No se generan códigos/identidades OAuth ficticios en SQL. Los hashes de prueba solo se cargan en el proyecto aislado.

`07` también requiere habilitación explícita. Carga dos personas activas (una sin relaciones), una inactiva, teléfonos de ambos estados y perfiles, incluido un perfil asociado a persona inactiva. Usa nombres/URLs/números ficticios, obtiene IDs con RETURNING y no modifica secuencias manualmente. En una base de pruebas inicialmente vacía, el PDF debe contener dos personas activas, dos teléfonos de la primera (uno inactivo), su perfil y «Sin registros» para la segunda; excluir la tercera y sus relaciones. La edad inicial se calcula solo para cargar fixtures; en ejecución normal sigue calculándose en Node.js (DG-08) con America/Bogota (DG-09).

### Comprobación

1. Ejecutar 08 como administrador; esperar nueve tablas y siete secuencias. Ejecutar 00 y comparar las relaciones, restricciones e índices con el documento maestro. Si SQL Editor muestra solo un resultado, ejecutar las consultas individuales de 00.
2. Probar cada credencial por Session Pooler (conexión real, no solo SQL Editor), incluyendo zona `America/Bogota` para gestión, y `/health/db` de los dos servicios.
3. Obtener JWT con la cuenta verificada de QA o mediante registro/verificación real, consultar perfil, CRUD y PDF. Confirmar que el rol de cada servicio no accede al esquema contrario. Usar colección Postman y entornos aislados; no efectuar escrituras de QA contra producción.

## Alcance de la comprobación de esta entrega

Se contrastaron los nombres, columnas, tipos, nulabilidad, defaults, siete secuencias, PK, FK y acciones referenciales originales con las evidencias compartidas. La tabla OAuth corresponde a la migración entregada, no a una nueva extracción del catálogo de Render/Supabase. Los atributos completos de los roles, propietarios, valores exactos de configuración de secuencias, RLS, triggers y ACL finales de producción no se han verificado nuevamente. `00` permite recuperar esos metadatos sin consultar filas de negocio ni contraseñas. Si se requiere una copia exacta del catálogo actual, compartir esos resultados antes de certificar equivalencia. No se ejecutó ningún SQL contra Supabase ni una instancia PostgreSQL en esta entrega; es una reconstrucción documentada con comprobación estática. Los despliegues y pruebas anteriores del backend permanecen completados según confirmación del responsable.

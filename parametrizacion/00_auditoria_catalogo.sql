-- Solo lectura. Ejecutar en Supabase SQL Editor con rol administrador.
-- No devuelve contraseñas, hashes, correos, tokens ni filas de negocio.
-- 1. Columnas (incluye la tabla auxiliar desplegada).
SELECT table_schema, table_name, ordinal_position, column_name, data_type, udt_name,
       character_maximum_length, is_nullable, column_default, is_identity, identity_generation
FROM information_schema.columns
WHERE table_schema IN ('authentication','personal_management')
ORDER BY table_schema, table_name, ordinal_position;

-- 2. Restricciones completas, incluidas acciones referenciales.
SELECT n.nspname AS esquema, c.relname AS tabla, k.conname AS restriccion,
       k.contype AS tipo, pg_get_constraintdef(k.oid) AS definicion,
       k.convalidated AS validada, k.condeferrable AS diferible
FROM pg_constraint k JOIN pg_class c ON c.oid=k.conrelid
JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname IN ('authentication','personal_management')
ORDER BY 1,2,3;

SELECT schemaname, tablename, indexname, indexdef FROM pg_indexes
WHERE schemaname IN ('authentication','personal_management') ORDER BY 1,2,3;
SELECT schemaname, sequencename, data_type, start_value, min_value, max_value, increment_by, cycle, cache_size
FROM pg_sequences WHERE schemaname IN ('authentication','personal_management') ORDER BY 1,2;

-- 3. Propietarios y RLS (sin leer contenido de tablas).
SELECT n.nspname AS esquema, c.relname AS objeto, c.relkind,
       pg_get_userbyid(c.relowner) AS propietario, c.relrowsecurity AS rls, c.relforcerowsecurity AS force_rls
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname IN ('authentication','personal_management') AND c.relkind IN ('r','p','S') ORDER BY 1,2;
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies WHERE schemaname IN ('authentication','personal_management') ORDER BY 1,2,3;
SELECT n.nspname AS esquema,c.relname AS tabla,t.tgname,pg_get_triggerdef(t.oid) AS definicion
FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname IN ('authentication','personal_management') AND NOT t.tgisinternal ORDER BY 1,2,3;

-- 4. Roles: pg_roles no contiene hashes de contraseña accesibles.
SELECT rolname, rolcanlogin, rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolreplication, rolbypassrls, rolconnlimit
FROM pg_roles WHERE rolname IN ('app_auth','app_gestion') ORDER BY 1;
SELECT member.rolname AS miembro, parent.rolname AS rol_concedido, m.admin_option
FROM pg_auth_members m JOIN pg_roles member ON member.oid=m.member JOIN pg_roles parent ON parent.oid=m.roleid
WHERE member.rolname IN ('app_auth','app_gestion') ORDER BY 1,2;

-- 5. Privilegios efectivos para ambos roles sobre los dos esquemas.
SELECT r.rolname,n.nspname,c.relname,
       has_schema_privilege(r.oid,n.oid,'USAGE') AS uso_esquema,
       has_schema_privilege(r.oid,n.oid,'CREATE') AS crear_esquema,
       has_table_privilege(r.oid,c.oid,'SELECT') AS lectura,
       has_table_privilege(r.oid,c.oid,'INSERT') AS insercion,
       has_table_privilege(r.oid,c.oid,'UPDATE') AS actualizacion,
       has_table_privilege(r.oid,c.oid,'DELETE') AS eliminacion
FROM pg_roles r CROSS JOIN pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE r.rolname IN ('app_auth','app_gestion') AND n.nspname IN ('authentication','personal_management') AND c.relkind IN ('r','p') ORDER BY 1,2,3;
SELECT r.rolname,n.nspname,c.relname,has_sequence_privilege(r.oid,c.oid,'USAGE') AS uso,
       has_sequence_privilege(r.oid,c.oid,'SELECT') AS lectura
FROM pg_roles r CROSS JOIN pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE r.rolname IN ('app_auth','app_gestion') AND n.nspname IN ('authentication','personal_management') AND c.relkind='S' ORDER BY 1,2,3;

-- 6. ACL de los objetos propios y privilegios por defecto aplicables.
SELECT nspname,pg_get_userbyid(nspowner) AS propietario,nspacl FROM pg_namespace
WHERE nspname IN ('authentication','personal_management');
SELECT n.nspname,c.relname,c.relacl FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname IN ('authentication','personal_management') AND c.relkind IN ('r','p','S') ORDER BY 1,2;
SELECT pg_get_userbyid(d.defaclrole) AS propietario,COALESCE(n.nspname,'(global)') AS esquema,d.defaclobjtype,d.defaclacl
FROM pg_default_acl d LEFT JOIN pg_namespace n ON n.oid=d.defaclnamespace
WHERE d.defaclnamespace=0 OR n.nspname IN ('authentication','personal_management') ORDER BY 1,2,3;

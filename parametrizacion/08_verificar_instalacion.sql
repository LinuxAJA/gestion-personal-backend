-- Solo lectura. Ejecutar después de 01–05 (y, opcionalmente, 06–07).
-- Comprueba inventario, secuencias y permisos efectivos; no sustituye el login real.
BEGIN READ ONLY;
DO $verify$
DECLARE
    obj record; rol text; propio text; otro text; privilegio text;
    expected text[] := ARRAY[
        'authentication.cuenta','authentication.identidad_oauth',
        'authentication.codigo_verificacion','authentication.codigo_oauth',
        'authentication.oauth_transaccion','personal_management.usuario',
        'personal_management.telefono','personal_management.red_social','personal_management.perfil_social'
    ];
    t text;
BEGIN
    FOREACH t IN ARRAY expected LOOP
        IF to_regclass(t) IS NULL THEN RAISE EXCEPTION 'Falta %', t; END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid=to_regclass(t) AND relkind='r') THEN
            RAISE EXCEPTION '% no es una tabla ordinaria', t;
        END IF;
        IF t NOT IN ('authentication.oauth_transaccion','personal_management.perfil_social') THEN
            IF pg_get_serial_sequence(t,'id') IS NULL THEN
                RAISE EXCEPTION 'Falta secuencia asociada a %.id', t;
            END IF;
        END IF;
    END LOOP;
    IF (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
        WHERE n.nspname IN ('authentication','personal_management') AND c.relkind='r') <> 9 THEN
        RAISE EXCEPTION 'El inventario no contiene exactamente nueve tablas.';
    END IF;
    IF (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
        WHERE n.nspname IN ('authentication','personal_management') AND c.relkind='S') <> 7 THEN
        RAISE EXCEPTION 'El inventario no contiene exactamente siete secuencias.';
    END IF;
    FOREACH rol IN ARRAY ARRAY['app_auth','app_gestion'] LOOP
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname=rol AND rolcanlogin AND NOT rolsuper
                      AND NOT rolcreatedb AND NOT rolcreaterole AND NOT rolreplication AND NOT rolbypassrls) THEN
            RAISE EXCEPTION 'Rol ausente o con atributos incompatibles: %',rol;
        END IF;
        propio := CASE WHEN rol='app_auth' THEN 'authentication' ELSE 'personal_management' END;
        otro := CASE WHEN rol='app_auth' THEN 'personal_management' ELSE 'authentication' END;
        IF NOT has_schema_privilege(rol,propio,'USAGE') OR has_schema_privilege(rol,propio,'CREATE')
           OR has_schema_privilege(rol,otro,'USAGE') OR has_schema_privilege(rol,otro,'CREATE') THEN
            RAISE EXCEPTION 'Permisos de esquema incorrectos para %',rol;
        END IF;
        FOR obj IN SELECT n.nspname AS esquema,c.oid,c.relname,c.relkind FROM pg_class c
                   JOIN pg_namespace n ON n.oid=c.relnamespace
                   WHERE n.nspname IN ('authentication','personal_management') AND c.relkind IN ('r','S') LOOP
            IF obj.relkind='r' THEN
                FOREACH privilegio IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE'] LOOP
                    IF has_table_privilege(rol,obj.oid,privilegio) IS DISTINCT FROM (obj.esquema=propio) THEN
                        RAISE EXCEPTION 'Permiso % incorrecto: % sobre %.%',privilegio,rol,obj.esquema,obj.relname;
                    END IF;
                END LOOP;
            ELSE
                FOREACH privilegio IN ARRAY ARRAY['USAGE','SELECT'] LOOP
                    IF has_sequence_privilege(rol,obj.oid,privilegio) IS DISTINCT FROM (obj.esquema=propio) THEN
                        RAISE EXCEPTION 'Permiso de secuencia % incorrecto: % sobre %.%',privilegio,rol,obj.esquema,obj.relname;
                    END IF;
                END LOOP;
            END IF;
        END LOOP;
    END LOOP;
    FOREACH rol IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
        IF has_schema_privilege(rol,'authentication','USAGE') OR has_schema_privilege(rol,'personal_management','USAGE') THEN
            RAISE EXCEPTION 'Acceso inesperado a esquema propio desde rol Supabase %',rol;
        END IF;
    END LOOP;
END;
$verify$;
SELECT 'Inventario y permisos comprobados' AS resultado,
       (SELECT count(*) FROM information_schema.tables WHERE table_schema IN ('authentication','personal_management') AND table_type='BASE TABLE') AS tablas,
       (SELECT count(*) FROM pg_sequences WHERE schemaname IN ('authentication','personal_management')) AS secuencias;
COMMIT;
-- Después: ejecutar 00_auditoria_catalogo.sql para contrastar restricciones e índices,
-- conectar por Session Pooler con cada credencial y probar /health/db y las operaciones API.

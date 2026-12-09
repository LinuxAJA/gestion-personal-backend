-- Instalación NUEVA. Ejecutar como administrador del proyecto Supabase.
-- No ejecutar en la base ya desplegada. No concede membresías ni privilegios administrativos.
-- Reemplazar ambos marcadores en una copia privada; nunca versionar contraseñas reales.
BEGIN;
DO $install$
DECLARE
    auth_password text := 'REEMPLAZAR_PASSWORD_APP_AUTH';
    gestion_password text := 'REEMPLAZAR_PASSWORD_APP_GESTION';
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname IN ('app_auth','app_gestion'))
       OR EXISTS (SELECT 1 FROM pg_namespace WHERE nspname IN ('authentication','personal_management')) THEN
        RAISE EXCEPTION 'Instalación detenida: ya existen roles o esquemas del proyecto. Auditar antes de continuar.';
    END IF;
    IF auth_password = 'REEMPLAZAR_PASSWORD_APP_AUTH' OR gestion_password = 'REEMPLAZAR_PASSWORD_APP_GESTION'
       OR length(auth_password)<24 OR length(gestion_password)<24 OR auth_password=gestion_password THEN
        RAISE EXCEPTION 'Configurar dos contraseñas distintas y fuertes (mínimo 24 caracteres).';
    END IF;
    EXECUTE format('CREATE ROLE app_auth LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L',auth_password);
    EXECUTE format('CREATE ROLE app_gestion LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L',gestion_password);
END;
$install$;
CREATE SCHEMA authentication;
CREATE SCHEMA personal_management;
-- Los propietarios son el administrador que instala, no los usuarios de aplicación.
REVOKE ALL ON SCHEMA authentication, personal_management FROM PUBLIC, anon, authenticated, service_role, app_auth, app_gestion;
GRANT USAGE ON SCHEMA authentication TO app_auth;
GRANT USAGE ON SCHEMA personal_management TO app_gestion;
COMMIT;

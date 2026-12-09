-- Permisos explícitos para los dos esquemas propios. No toca public, auth ni storage.
-- Roles anon/authenticated/service_role son los roles habituales de Supabase.
BEGIN;
REVOKE ALL ON SCHEMA authentication, personal_management FROM PUBLIC, anon, authenticated, service_role, app_auth, app_gestion;
REVOKE ALL ON ALL TABLES IN SCHEMA authentication, personal_management FROM PUBLIC, anon, authenticated, service_role, app_auth, app_gestion;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA authentication, personal_management FROM PUBLIC, anon, authenticated, service_role, app_auth, app_gestion;
GRANT USAGE ON SCHEMA authentication TO app_auth;
GRANT USAGE ON SCHEMA personal_management TO app_gestion;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA authentication TO app_auth;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA personal_management TO app_gestion;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA authentication TO app_auth;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA personal_management TO app_gestion;
-- No se exponen estos esquemas en Data API. No se concede CREATE, TRUNCATE ni privilegios por defecto.
COMMIT;

-- OPCIONAL. Solo proyecto Supabase aislado de pruebas. Nunca producción pública.
-- Crear hashes bcrypt cost=12 con el paquete bcrypt de srv-autenticacion.
-- En una copia privada sustituir los dos marcadores por hashes de contraseñas propias.
-- Cambiar habilitar_pruebas a true de forma deliberada. No registrar secretos en Git.
BEGIN;
DO $seed$
DECLARE
    habilitar_pruebas boolean := false;
    hash_verificada text := 'REEMPLAZAR_HASH_BCRYPT_VERIFICADA';
    hash_pendiente text := 'REEMPLAZAR_HASH_BCRYPT_PENDIENTE';
BEGIN
    IF NOT habilitar_pruebas THEN RAISE EXCEPTION 'Seed deshabilitado: habilitar solo en una base aislada de pruebas.'; END IF;
    IF hash_verificada !~ '^\$2[ab]\$12\$[./A-Za-z0-9]{53}$'
       OR hash_pendiente !~ '^\$2[ab]\$12\$[./A-Za-z0-9]{53}$' OR hash_verificada=hash_pendiente THEN
        RAISE EXCEPTION 'Configurar dos hashes bcrypt válidos, coste 12, distintos.';
    END IF;
    IF EXISTS (SELECT 1 FROM authentication.cuenta WHERE correo IN ('verificada@example.invalid','pendiente@example.invalid')) THEN
        RAISE EXCEPTION 'Las cuentas de prueba ya existen; no se sobrescribirán.';
    END IF;
    INSERT INTO authentication.cuenta(correo,nombre,password,verificada) VALUES
        ('verificada@example.invalid','Cuenta de prueba verificada',hash_verificada,true),
        ('pendiente@example.invalid','Cuenta de prueba pendiente',hash_pendiente,false);
END;
$seed$;
-- La primera permite login 200; la segunda, login 403 con contraseña correcta.
-- No se fabrican identidades OAuth, códigos de correo, state ni JWT.
-- example.invalid no recibe correo: usar registro API y una dirección controlada para verificar EmailJS.
COMMIT;

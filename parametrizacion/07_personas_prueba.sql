-- OPCIONAL. Solo entorno aislado de pruebas, no base desplegada con datos reales.
-- Datos ficticios. Los IDs se obtienen de RETURNING, sin ajustar secuencias a mano.
BEGIN;
DO $seed$
DECLARE
    habilitar_pruebas boolean := false;
    p1 integer; p2 integer; p3 integer; r1 integer; r2 integer;
    hoy date := (CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota')::date;
BEGIN
    IF NOT habilitar_pruebas THEN RAISE EXCEPTION 'Seed deshabilitado: habilitar solo en una base aislada de pruebas.'; END IF;
    IF EXISTS (SELECT 1 FROM personal_management.red_social WHERE nombre IN ('QA Red Uno','QA Red Dos'))
       OR EXISTS (SELECT 1 FROM personal_management.usuario WHERE primer_apellido='QA-Ficticio') THEN
        RAISE EXCEPTION 'Existen fixtures QA; no duplicar ni sobrescribir.';
    END IF;
    -- Edad inicial calculada al cargar fixtures; la API la calcula siempre en Node.js.
    INSERT INTO personal_management.usuario(primer_nombre,segundo_nombre,primer_apellido,segundo_apellido,fecha_nacimiento,edad,ciudad_domicilio,estado)
    VALUES ('María','José','QA-Ficticio','Muñoz',DATE '1998-02-03',EXTRACT(YEAR FROM age(hoy,DATE '1998-02-03'))::int,'Medellín',1) RETURNING id INTO p1;
    INSERT INTO personal_management.usuario(primer_nombre,primer_apellido,fecha_nacimiento,edad,ciudad_domicilio,estado)
    VALUES ('Andrés','QA-Ficticio',DATE '2000-01-01',EXTRACT(YEAR FROM age(hoy,DATE '2000-01-01'))::int,'Bogotá',1) RETURNING id INTO p2;
    INSERT INTO personal_management.usuario(primer_nombre,primer_apellido,fecha_nacimiento,edad,ciudad_domicilio,estado)
    VALUES ('Persona inactiva','QA-Ficticio',DATE '1995-06-15',EXTRACT(YEAR FROM age(hoy,DATE '1995-06-15'))::int,'Cali',0) RETURNING id INTO p3;
    INSERT INTO personal_management.red_social(nombre,url) VALUES ('QA Red Uno','https://example.com') RETURNING id INTO r1;
    INSERT INTO personal_management.red_social(nombre,url) VALUES ('QA Red Dos','https://example.org') RETURNING id INTO r2;
    INSERT INTO personal_management.telefono(numero_telefono,tipo_telefono,usuario_id,activo) VALUES
        ('0000000001','Celular',p1,1),('0000000002','Fijo',p1,0),('0000000003','Trabajo',p3,1);
    INSERT INTO personal_management.perfil_social(red_social_id,usuario_id,url_perfil) VALUES
        (r1,p1,'https://example.com/qa-maria'),(r2,p3,'https://example.org/qa-inactiva');
    -- p2 no tiene relaciones; r2 está referenciada por una persona inactiva.
END;
$seed$;
COMMIT;

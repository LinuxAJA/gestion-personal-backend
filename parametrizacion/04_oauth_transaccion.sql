-- Equivalente al script sql/001_oauth_transaccion.sql entregado con srv-autenticacion.
-- Ejecutar UNO de los dos, no ambos. Depende de authentication.codigo_oauth.
BEGIN;
CREATE TABLE authentication.oauth_transaccion (
    id uuid PRIMARY KEY,
    proveedor varchar(20) NOT NULL CHECK (proveedor IN ('google','facebook')),
    state_hash varchar(64) NOT NULL UNIQUE,
    correlacion_hash varchar(64) NOT NULL,
    state_expira_en timestamptz NOT NULL,
    state_consumido_en timestamptz,
    proveedor_usuario_id varchar(255),
    correo varchar(150),
    nombre varchar(120),
    desafio_hash varchar(64) UNIQUE,
    codigo_verificacion_hash varchar(64),
    verificacion_intentos smallint NOT NULL DEFAULT 0 CHECK (verificacion_intentos BETWEEN 0 AND 5),
    verificacion_expira_en timestamptz,
    verificacion_consumida_en timestamptz,
    envios_en timestamptz[] NOT NULL DEFAULT '{}',
    app_code_challenge varchar(43),
    provider_verifier_cifrado text,
    codigo_oauth_id integer UNIQUE REFERENCES authentication.codigo_oauth(id) ON DELETE CASCADE,
    estado varchar(30) NOT NULL CHECK (estado IN ('iniciada','callback_validado','correo_pendiente','correo_acreditado','codigo_emitido','completada','fallida')),
    creada_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizada_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expira_en timestamptz NOT NULL
);
CREATE INDEX oauth_transaccion_correo_idx ON authentication.oauth_transaccion(correo);
CREATE INDEX oauth_transaccion_expira_idx ON authentication.oauth_transaccion(expira_en);
REVOKE ALL ON authentication.oauth_transaccion FROM PUBLIC, app_gestion;
GRANT SELECT, INSERT, UPDATE, DELETE ON authentication.oauth_transaccion TO app_auth;
COMMIT;

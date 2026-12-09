-- Instalación nueva: cuatro tablas originales y sus restricciones verificadas.
BEGIN;
CREATE TABLE authentication.cuenta (
    id serial PRIMARY KEY,
    correo varchar(150) NOT NULL UNIQUE,
    nombre varchar(120) NOT NULL,
    password varchar(255),
    verificada boolean NOT NULL DEFAULT false,
    creada_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizada_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE authentication.identidad_oauth (
    id serial PRIMARY KEY,
    cuenta_id integer NOT NULL,
    proveedor varchar(20) NOT NULL CHECK (proveedor IN ('google','facebook')),
    proveedor_usuario_id varchar(255) NOT NULL,
    vinculada_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_identidad_cuenta FOREIGN KEY (cuenta_id) REFERENCES authentication.cuenta(id) ON DELETE CASCADE,
    CONSTRAINT uq_cuenta_proveedor UNIQUE (cuenta_id, proveedor),
    CONSTRAINT uq_proveedor_usuario UNIQUE (proveedor, proveedor_usuario_id)
);
CREATE TABLE authentication.codigo_verificacion (
    id serial PRIMARY KEY,
    cuenta_id integer NOT NULL,
    codigo_hash varchar(128) NOT NULL,
    intentos smallint NOT NULL DEFAULT 0 CHECK (intentos BETWEEN 0 AND 5),
    usado boolean NOT NULL DEFAULT false,
    invalidado boolean NOT NULL DEFAULT false,
    expira_en timestamptz NOT NULL,
    creado_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_verificacion_cuenta FOREIGN KEY (cuenta_id) REFERENCES authentication.cuenta(id) ON DELETE CASCADE
);
CREATE TABLE authentication.codigo_oauth (
    id serial PRIMARY KEY,
    cuenta_id integer NOT NULL,
    codigo_hash varchar(128) NOT NULL UNIQUE,
    usado boolean NOT NULL DEFAULT false,
    expira_en timestamptz NOT NULL,
    creado_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_codigo_oauth_cuenta FOREIGN KEY (cuenta_id) REFERENCES authentication.cuenta(id) ON DELETE CASCADE
);
COMMIT;

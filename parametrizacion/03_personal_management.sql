-- Instalación nueva: cuatro tablas originales y sus restricciones verificadas.
BEGIN;
CREATE TABLE personal_management.usuario (
    id serial PRIMARY KEY,
    primer_nombre varchar(60) NOT NULL,
    segundo_nombre varchar(60),
    primer_apellido varchar(60) NOT NULL,
    segundo_apellido varchar(60),
    fecha_nacimiento date NOT NULL CHECK (fecha_nacimiento <= CURRENT_DATE),
    edad integer NOT NULL CHECK (edad >= 0),
    ciudad_domicilio varchar(100) NOT NULL,
    estado smallint NOT NULL DEFAULT 1 CHECK (estado IN (0,1))
);
CREATE TABLE personal_management.telefono (
    id serial PRIMARY KEY,
    numero_telefono varchar(30) NOT NULL,
    tipo_telefono varchar(20) NOT NULL CHECK (tipo_telefono IN ('Celular','Fijo','Trabajo','Otro')),
    usuario_id integer NOT NULL,
    activo smallint NOT NULL DEFAULT 1 CHECK (activo IN (0,1)),
    CONSTRAINT fk_telefono_usuario FOREIGN KEY (usuario_id) REFERENCES personal_management.usuario(id) ON UPDATE CASCADE ON DELETE RESTRICT
);
CREATE TABLE personal_management.red_social (
    id serial PRIMARY KEY,
    nombre varchar(80) NOT NULL UNIQUE,
    url varchar(255) NOT NULL
);
CREATE TABLE personal_management.perfil_social (
    red_social_id integer NOT NULL,
    usuario_id integer NOT NULL,
    url_perfil varchar(255) NOT NULL,
    PRIMARY KEY (red_social_id, usuario_id),
    CONSTRAINT fk_perfil_social_red_social FOREIGN KEY (red_social_id) REFERENCES personal_management.red_social(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_perfil_social_usuario FOREIGN KEY (usuario_id) REFERENCES personal_management.usuario(id) ON UPDATE CASCADE ON DELETE RESTRICT
);
COMMIT;

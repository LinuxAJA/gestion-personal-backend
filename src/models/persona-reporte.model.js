import { HttpError } from '../utils/http-error.js';

function invalid() { throw new HttpError(502, 'Gestión devolvió datos incompatibles con el reporte.'); }
function object(value) { if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(); return value; }
function text(value, optional = false) {
  if (optional && (value === null || value === '')) return '';
  if (typeof value !== 'string' || !value.trim()) invalid();
  return value;
}
function id(value) { if (!Number.isInteger(value) || value < 1 || value > 2147483647) invalid(); return value; }
function state(value) { if (value !== 0 && value !== 1) invalid(); return value; }
function birthDate(value) {
  // DATE de PostgreSQL puede llegar como YYYY-MM-DD o ISO serializado a medianoche UTC.
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T00:00:00(?:\.0+)?Z)?$/.test(value)) invalid();
  const date = value.slice(0, 10);
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) invalid();
  return date;
}

export class PersonaReporteModel {
  constructor(row) {
    object(row);
    this.id = id(row.id);
    this.estado = state(row.estado);
    this.nombre = [text(row.primer_nombre), text(row.segundo_nombre, true),
      text(row.primer_apellido), text(row.segundo_apellido, true)].filter(Boolean).join(' ');
    this.fechaNacimiento = birthDate(row.fecha_nacimiento);
    if (!Number.isInteger(row.edad) || row.edad < 0) invalid();
    this.edad = row.edad;
    this.ciudad = text(row.ciudad_domicilio);
    this.telefonos = [];
    this.perfiles = [];
  }
}

export class TelefonoReporteModel {
  constructor(row) {
    object(row);
    this.id = id(row.id);
    this.usuarioId = id(row.usuario_id);
    this.numero = text(row.numero_telefono);
    this.tipo = text(row.tipo_telefono);
    if (!['Celular', 'Fijo', 'Trabajo', 'Otro'].includes(this.tipo)) invalid();
    this.activo = state(row.activo) === 1;
  }
}

export class PerfilReporteModel {
  constructor(row) {
    object(row);
    this.usuarioId = id(row.usuario_id);
    this.redSocialId = id(row.red_social_id);
    this.nombreRed = text(row.red_social_nombre);
    this.url = text(row.url_perfil);
  }
}

export class ReporteModel {
  static consolidar(usuarios, telefonos, perfiles) {
    if (![usuarios, telefonos, perfiles].every(Array.isArray)) invalid();
    const personas = new Map();
    const ids = new Set();
    for (const row of usuarios) {
      const persona = new PersonaReporteModel(row);
      if (ids.has(persona.id)) invalid();
      ids.add(persona.id);
      if (persona.estado === 1) personas.set(persona.id, persona);
    }
    const phoneIds = new Set();
    for (const row of telefonos) {
      const telefono = new TelefonoReporteModel(row);
      if (phoneIds.has(telefono.id)) invalid();
      phoneIds.add(telefono.id);
      personas.get(telefono.usuarioId)?.telefonos.push(telefono);
    }
    const profileIds = new Set();
    for (const row of perfiles) {
      const perfil = new PerfilReporteModel(row);
      const key = `${perfil.usuarioId}:${perfil.redSocialId}`;
      if (profileIds.has(key)) invalid();
      profileIds.add(key);
      personas.get(perfil.usuarioId)?.perfiles.push(perfil);
    }
    return [...personas.values()];
  }
}

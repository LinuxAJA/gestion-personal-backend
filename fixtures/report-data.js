// Datos completamente ficticios; no se conectan a PostgreSQL.
export const usuarios = [
  { id: 3, primer_nombre: 'María', segundo_nombre: 'José', primer_apellido: 'Muñoz', segundo_apellido: 'Peña', fecha_nacimiento: '1998-02-03', edad: 28, ciudad_domicilio: 'Medellín', estado: 1 },
  { id: 2, primer_nombre: 'Andrés', segundo_nombre: null, primer_apellido: 'Castaño', segundo_apellido: '', fecha_nacimiento: '2000-01-01T00:00:00.000Z', edad: 26, ciudad_domicilio: 'Bogotá', estado: 1 },
  { id: 1, primer_nombre: 'Persona', segundo_nombre: null, primer_apellido: 'Inactiva', segundo_apellido: null, fecha_nacimiento: '2000-01-01', edad: 26, ciudad_domicilio: 'Cali', estado: 0 }
];
export const telefonos = [
  { id: 1, usuario_id: 3, numero_telefono: '3000000001', tipo_telefono: 'Celular', activo: 1 },
  { id: 2, usuario_id: 3, numero_telefono: '6000000002', tipo_telefono: 'Fijo', activo: 0 },
  { id: 3, usuario_id: 1, numero_telefono: '3000000003', tipo_telefono: 'Trabajo', activo: 1 }
];
export const perfiles = [
  { red_social_id: 1, usuario_id: 3, red_social_nombre: 'Red de ejemplo', url_perfil: 'https://example.com/' + 'a'.repeat(230) },
  { red_social_id: 2, usuario_id: 1, red_social_nombre: 'Red excluida', url_perfil: 'https://example.com/inactiva' }
];
export function multipage() {
  return [usuarios, [...telefonos, ...Array.from({ length: 90 }, (_, i) => ({
    id: i + 100, usuario_id: 3, numero_telefono: String(3000000100 + i), tipo_telefono: 'Otro', activo: i % 2
  }))], perfiles];
}

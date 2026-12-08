import test from 'node:test';
import assert from 'node:assert/strict';
import { ReporteModel } from '../src/models/persona-reporte.model.js';
import { formatReportDate } from '../src/utils/report-date.js';
import { usuarios, telefonos, perfiles } from '../fixtures/report-data.js';

test('consolida por usuario_id, conserva ambos estados de teléfono y excluye inactivos', () => {
  const rows = ReporteModel.consolidar(usuarios, telefonos, perfiles);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].nombre, 'María José Muñoz Peña');
  assert.deepEqual(rows[0].telefonos.map(t => t.activo), [true, false]);
  assert.equal(rows[0].perfiles[0].nombreRed, 'Red de ejemplo');
  assert.equal(rows[0].perfiles[0].url.length, 250);
  assert.equal(rows[1].nombre, 'Andrés Castaño');
  assert.equal(rows[1].fechaNacimiento, '2000-01-01');
  assert.deepEqual(rows[1].telefonos, []);
  assert.deepEqual(rows[1].perfiles, []);
});
test('lista vacía válida no crea personas ficticias', () => assert.deepEqual(ReporteModel.consolidar([], telefonos, perfiles), []));
test('rechaza estructura, fecha, estado o campos incompatibles', () => {
  for (const row of [{...usuarios[0], edad: '28'}, {...usuarios[0], fecha_nacimiento: '2026-02-30'}, {...usuarios[0], estado: 3}]) {
    assert.throws(() => ReporteModel.consolidar([row], [], []), { status: 502 });
  }
  assert.throws(() => ReporteModel.consolidar(usuarios, null, []), { status: 502 });
  assert.throws(() => ReporteModel.consolidar(usuarios, telefonos, [{...perfiles[0], red_social_nombre: undefined}]), {status:502});
});
test('rechaza duplicados de personas, teléfonos y perfiles', () => {
  assert.throws(() => ReporteModel.consolidar([...usuarios, usuarios[0]], [], []), {status:502});
  assert.throws(() => ReporteModel.consolidar(usuarios, [...telefonos, telefonos[0]], []), {status:502});
  assert.throws(() => ReporteModel.consolidar(usuarios, [], [...perfiles, perfiles[0]]), {status:502});
});
test('fecha de nombre de archivo y fecha impresa usan la misma zona horaria', () => {
  assert.deepEqual(formatReportDate(new Date('2026-12-08T02:30:00Z'), 'America/Bogota'), {
    filenameDate: '2026-12-07', display: '07/12/2026 21:30:00 (America/Bogota)'
  });
});

// Exclusivamente para QA local; el endpoint nunca escribe archivos.
import { mkdir, writeFile } from 'node:fs/promises';
import { ReporteModel } from '../src/models/persona-reporte.model.js';
import { generarPdf } from '../src/services/pdf.service.js';
import { formatReportDate } from '../src/utils/report-date.js';
import { multipage } from '../fixtures/report-data.js';
const output = new URL('../coverage/pdf-samples/',import.meta.url);
await mkdir(output,{recursive:true});
for(const [name,data] of [['multipagina',multipage()],['vacio',[[],[],[]]]]) {
  const pdf=await generarPdf({personas:ReporteModel.consolidar(...data),correo:'prueba@example.com',fecha:formatReportDate(new Date(),'America/Bogota').display});
  await writeFile(new URL(name+'.pdf',output),pdf);
}
console.log('Muestras ficticias en coverage/pdf-samples/; revisar páginas, tildes, URL larga y total.');

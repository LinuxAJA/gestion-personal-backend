import { ReporteModel } from '../models/persona-reporte.model.js';
import { formatReportDate } from '../utils/report-date.js';
import { generarPdf } from './pdf.service.js';

export class ReporteService {
  constructor(repository, timeZone) {
    this.repository = repository;
    this.timeZone = timeZone;
  }

  async personas(authorization, correo) {
    const rows = await this.repository.obtenerDatos(authorization);
    const personas = ReporteModel.consolidar(...rows);
    const date = formatReportDate(new Date(), this.timeZone);
    const pdf = await generarPdf({ personas, correo, fecha: date.display });
    return { pdf, filename: `reporte_personas_${date.filenameDate}.pdf` };
  }
}

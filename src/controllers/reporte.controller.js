export class ReporteController {
  constructor(service) { this.service = service; }
  personas = async (req, res) => {
    const { pdf, filename } = await this.service.personas(req.authorization, req.auth.email);
    // Se envían cabeceras de PDF solo después de generar el Buffer completo.
    res.status(200).set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': String(pdf.length),
      'Cache-Control': 'no-store'
    }).send(pdf);
  };
}

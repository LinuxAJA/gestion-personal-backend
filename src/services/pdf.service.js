import PDFDocument from 'pdfkit';

const COLORS = { ink: '#172437', muted: '#475569', accent: '#174F68', line: '#CBD5E1', panel: '#EFF5F8' };
const MARGIN = 48;

// Cada línea se mide con PDFKit; también se parten tokens largos (p. ej. URLs).
// No se usan cajas de texto con altura fija que puedan truncar contenido.
function wrap(doc, value, width) {
  const lines = [];
  for (const paragraph of String(value).normalize('NFC').replace(/\r\n?/g, '\n').split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/u).filter(Boolean)) {
      const joined = line ? `${line} ${word}` : word;
      if (doc.widthOfString(joined) <= width) { line = joined; continue; }
      if (line) { lines.push(line); line = ''; }
      for (const character of word) {
        if (line && doc.widthOfString(line + character) > width) { lines.push(line); line = ''; }
        line += character;
      }
    }
    lines.push(line);
  }
  return lines;
}

export function generarPdf({ personas, correo, fecha }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
      bufferPages: true, autoFirstPage: false, info: { Title: 'Reporte de personas activas', Creator: 'Gestión de personal' } });
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.once('error', reject);
    doc.once('end', () => resolve(Buffer.concat(chunks)));
    try {
      let y;
      let personaActual = null;
      const width = () => doc.page.width - 2 * MARGIN;
      const bottom = () => doc.page.height - 74;
      function style(size, bold = false, color = COLORS.ink) {
        doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(size).fillColor(color);
      }
      // Los saltos de página se gestionan antes de dibujar cada línea.
      function page(continuation = false) {
        doc.addPage();
        style(9, true, COLORS.accent);
        doc.text('GESTIÓN DE PERSONAL  /  REPORTES', MARGIN, 34, { lineBreak: false });
        doc.moveTo(MARGIN, 51).lineTo(doc.page.width - MARGIN, 51).strokeColor(COLORS.line).stroke();
        y = 64;
        if (continuation && personaActual !== null) {
          style(10, true, COLORS.accent);
          doc.text(`Persona ${personaActual} - continuación`, MARGIN, y, { lineBreak: false });
          y += 22;
        }
      }
      function ensure(height) { if (y + height > bottom()) page(true); }
      function block(value, { size = 10, bold = false, color = COLORS.ink, indent = 0, gap = 3 } = {}) {
        style(size, bold, color);
        const lines = wrap(doc, value, width() - indent - 2);
        const step = Math.ceil(doc.currentLineHeight(true)) + 2;
        for (const line of lines) {
          ensure(step);
          style(size, bold, color); // page() puede cambiar la fuente
          doc.text(line, MARGIN + indent, y, { lineBreak: false });
          y += step;
        }
        y += gap;
      }
      function section(title) {
        ensure(38); // encabezado + al menos una línea de contenido
        block(title, { size: 10, bold: true, color: COLORS.accent, gap: 2 });
      }
      page();
      block('Reporte de personas activas', { size: 23, bold: true, gap: 9 });
      block(`Generado: ${fecha}`, { size: 10, color: COLORS.muted });
      block(`Solicitado por: ${correo}`, { size: 10, color: COLORS.muted });
      block(`Total de personas: ${personas.length}`, { size: 13, bold: true, color: COLORS.accent, gap: 14 });
      if (!personas.length) block('No hay personas activas registradas.', { size: 12 });
      for (const [index, persona] of personas.entries()) {
        personaActual = null;
        ensure(86);
        personaActual = index + 1;
        doc.rect(MARGIN, y, width(), 22).fill(COLORS.panel);
        style(10, true, COLORS.accent);
        doc.text(`PERSONA ${index + 1}`, MARGIN + 8, y + 5, { lineBreak: false });
        y += 30;
        block(persona.nombre, { size: 14, bold: true, gap: 5 });
        const [year, month, day] = persona.fechaNacimiento.split('-');
        block(`Fecha de nacimiento: ${day}/${month}/${year}   |   Edad: ${persona.edad} años`);
        block(`Ciudad: ${persona.ciudad}`, { gap: 8 });
        section('Teléfonos (número | tipo | activo)');
        if (!persona.telefonos.length) block('Sin registros', { indent: 10, color: COLORS.muted });
        for (const tel of persona.telefonos) block(`${tel.numero} | ${tel.tipo} | ${tel.activo ? 'Sí' : 'No'}`, { indent: 10 });
        y += 6;
        section('Perfiles sociales (red | dirección)');
        if (!persona.perfiles.length) block('Sin registros', { indent: 10, color: COLORS.muted });
        for (const perfil of persona.perfiles) block(`${perfil.nombreRed} | ${perfil.url}`, { indent: 10 });
        y += 13;
        personaActual = null;
      }
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        const fy = doc.page.height - 47;
        doc.moveTo(MARGIN, fy - 7).lineTo(doc.page.width - MARGIN, fy - 7).strokeColor(COLORS.line).stroke();
        style(9, false, COLORS.muted);
        const label = `Página ${i - range.start + 1} de ${range.count}`;
        doc.text(label, (doc.page.width - doc.widthOfString(label)) / 2, fy, { lineBreak: false });
      }
      doc.end();
    } catch (error) {
      doc.destroy();
      reject(error);
    }
  });
}

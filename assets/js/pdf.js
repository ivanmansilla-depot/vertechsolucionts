'use strict';

window.PC = window.PC || {};

/* PDF Evertech Solutions — Paleta: azul oscuro + celeste, fiel al documento original. */
PC.pdf = (() => {
  const BLUE    = [26,  58,  92];   // azul oscuro — fondo header / sidebar tabla
  const BLUE2   = [30,  73, 118];   // azul medio — cabecera tarjeta OC
  const SKY     = [91, 163, 208];   // celeste — acentos, textos sobre oscuro
  const SKYLT   = [208, 234, 248];  // celeste muy claro — filas alternas
  const SKYLT2  = [238, 246, 252];  // casi blanco celeste — bloques info
  const LINE    = [184, 217, 240];  // línea borde
  const DARK    = [26,  58,  92];   // texto oscuro principal
  const GRAY    = [80, 110, 140];   // texto secundario
  const MUTED   = [140, 170, 195];  // texto tenue
  const WHITE   = [255, 255, 255];

  const F = 'helvetica';
  const PW = 215.9, PH = 279.4;    // Letter
  const M = 14, RIGHT = PW - M;

  const sp = (doc, t, x, y, cs, opt = {}) => doc.text(t, x, y, { charSpace: cs, ...opt });
  const measure = (doc, t, cs) => doc.getTextWidth(t) + cs * Math.max(0, t.length - 1);
  const rt = (doc, t, xr, y, cs) => doc.text(t, xr - measure(doc, t, cs), y, { charSpace: cs });
  const ct = (doc, t, xc, y, cs) => doc.text(t, xc - measure(doc, t, cs) / 2, y, { charSpace: cs });

  function generar(orden) {
    if (typeof window.jspdf === 'undefined') { PC.toast('No se pudo cargar el generador PDF'); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'letter', compress: true });
    const em = PC.emisor;

    /* ===================== HEADER ===================== */
    doc.setFillColor(...BLUE);
    doc.rect(0, 0, PW, 44, 'F');
    doc.setFillColor(...SKY);
    doc.rect(0, 0, 2, 44, 'F');

    // logo (placa blanca)
    doc.setFillColor(...WHITE);
    doc.roundedRect(M, 8, 68, 28, 2.2, 2.2, 'F');
    if (window.EVERTECH && window.EVERTECH.logo) {
      const lw = 58, lh = lw * (159 / 413);
      doc.addImage(window.EVERTECH.logo, 'PNG', M + 5, 8 + (28 - lh) / 2, lw, lh);
    } else {
      doc.setTextColor(...BLUE); doc.setFont(F, 'bold'); doc.setFontSize(14);
      doc.text('EVERTECH SOLUTIONS', M + 5, 24);
    }

    // título derecha
    doc.setTextColor(...WHITE);
    doc.setFont(F, 'bold'); doc.setFontSize(20);
    rt(doc, 'ORDEN DE COMPRA', RIGHT, 21, 0.5);
    const titleW = measure(doc, 'ORDEN DE COMPRA', 0.5);
    doc.setDrawColor(...SKY); doc.setLineWidth(0.6);
    doc.line(RIGHT - titleW, 25, RIGHT, 25);
    doc.setFont(F, 'normal'); doc.setFontSize(7);
    doc.setTextColor(...SKY);
    rt(doc, 'DOCUMENTO INTERNO DE COMPRA', RIGHT, 30, 1.2);

    // banda celeste inferior
    doc.setFillColor(...SKY);
    doc.rect(0, 44, PW, 1.6, 'F');

    /* ===================== IDENTIDAD DEL EMISOR ===================== */
    let y = 56;
    doc.setTextColor(...BLUE);
    doc.setFont(F, 'bold'); doc.setFontSize(14);
    doc.text(em.razonSocial, M, y);
    doc.setFont(F, 'normal'); doc.setFontSize(7.4);
    doc.setTextColor(...GRAY);
    const giro = doc.splitTextToSize(em.giro, 98);
    doc.text(giro, M, y + 5.2);
    let gy = y + 5.2 + giro.length * 3.5 + 2;
    doc.setFont(F, 'bold'); doc.setFontSize(7.8); doc.setTextColor(...DARK);
    doc.text('RUT ', M, gy);
    doc.setFont(F, 'normal'); doc.setTextColor(...GRAY);
    doc.text(em.rut, M + 8, gy);
    doc.setFont(F, 'bold'); doc.setTextColor(...DARK);
    doc.text('DIRECCIÓN ', M, gy + 4.4);
    doc.setFont(F, 'normal'); doc.setTextColor(...GRAY);
    doc.text(doc.splitTextToSize(em.direccion, 88), M + 18, gy + 4.4);

    // tarjeta N° OC (derecha)
    const cardW = 64, cardX = RIGHT - cardW, cardY = 50;
    // fondo suave
    doc.setFillColor(...SKYLT2);
    doc.roundedRect(cardX, cardY, cardW, 32, 2.2, 2.2, 'F');
    // cabecera azul con label N° OC
    doc.setFillColor(...BLUE);
    doc.roundedRect(cardX, cardY, cardW, 9, 2.2, 2.2, 'F');
    doc.rect(cardX, cardY + 5, cardW, 4, 'F');
    doc.setTextColor(...SKY); doc.setFont(F, 'bold'); doc.setFontSize(6.5);
    ct(doc, 'N° ORDEN DE COMPRA', cardX + cardW / 2, cardY + 4.5, 0.9);
    // número OC grande en zona media de la tarjeta
    doc.setTextColor(...BLUE); doc.setFont(F, 'bold'); doc.setFontSize(24);
    doc.text(String(orden.numeroOC || '—'), cardX + cardW / 2, cardY + 20, { align: 'center' });
    // separador
    doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
    doc.line(cardX + 4, cardY + 23, cardX + cardW - 4, cardY + 23);
    // fecha abajo, sin superponerse
    doc.setFont(F, 'bold'); doc.setFontSize(6.2); doc.setTextColor(...MUTED);
    ct(doc, 'FECHA', cardX + cardW / 2, cardY + 27, 0.6);
    doc.setFont(F, 'normal'); doc.setFontSize(7.6); doc.setTextColor(...DARK);
    ct(doc, PC.fmtDate(orden.fecha), cardX + cardW / 2, cardY + 31, 0);

    y = Math.max(gy + 12, cardY + 38);

    /* ===================== BLOQUE ENVIAR A / CONTACTO ===================== */
    // fondo celeste suave para el bloque de info
    const infoH = 38;
    doc.setFillColor(...SKYLT);
    doc.roundedRect(M, y, RIGHT - M, infoH, 2, 2, 'F');
    doc.setDrawColor(...LINE); doc.setLineWidth(0.4);
    doc.roundedRect(M, y, RIGHT - M, infoH, 2, 2, 'S');

    const colW = (PW - M * 2 - 12) / 2;
    const bx1 = M + 4, bx2 = M + colW + 10;

    // separador vertical
    doc.setDrawColor(...LINE); doc.setLineWidth(0.4);
    doc.line(M + colW + 6, y + 3, M + colW + 6, y + infoH - 3);

    const infoBlock = (x, title, rows) => {
      let yy = y + 6;
      doc.setFont(F, 'bold'); doc.setFontSize(7.5); doc.setTextColor(...BLUE);
      sp(doc, title, x, yy, 1);
      yy += 5.5;
      rows.forEach(([label, val]) => {
        doc.setFont(F, 'normal'); doc.setFontSize(6.4); doc.setTextColor(...MUTED);
        sp(doc, label.toUpperCase(), x, yy, 0.5);
        doc.setFont(F, 'bold'); doc.setFontSize(8.4); doc.setTextColor(...DARK);
        const t = doc.splitTextToSize(val || '—', colW - 4);
        doc.text(t, x, yy + 4);
        yy += 4 + t.length * 4 + 2.8;
      });
      return yy;
    };
    infoBlock(bx1, 'ENVIAR A', [['Dirección de despacho', orden.enviarA]]);
    infoBlock(bx2, 'CONTACTO', [
      ['Nombre', orden.contacto], ['Correo', orden.email], ['Teléfono', orden.telefono],
    ]);
    y = y + infoH + 5;

    /* ===================== TABLA DE PRODUCTOS ===================== */
    const body = (orden.productos || []).map((p) => {
      const desc = (p.descripcion || '');
      const meta = [p.partNumber ? `Part N° ${p.partNumber}` : '', p.sku ? `SKU ${p.sku}` : ''].filter(Boolean).join('   ·   ');
      return [
        PC.fmtNum(p.cantidad),
        meta ? `${desc}\n${meta}` : desc,
        p.marca || '',
        PC.fmtCLP(p.precioUnitario),
        PC.fmtCLP(PC.toNumber(p.cantidad) * PC.toNumber(p.precioUnitario)),
      ];
    });

    doc.autoTable({
      startY: y,
      head: [['Cant.', 'Descripción', 'Marca', 'P. Unitario', 'Total']],
      body,
      margin: { left: M, right: M },
      theme: 'plain',
      styles: { font: F, lineColor: LINE, lineWidth: 0.3, overflow: 'linebreak' },
      headStyles: {
        fillColor: BLUE, textColor: WHITE, fontStyle: 'bold', fontSize: 8,
        cellPadding: { top: 3.6, bottom: 3.6, left: 3.5, right: 3.5 }, halign: 'left',
      },
      bodyStyles: {
        fontSize: 8.4, textColor: GRAY,
        cellPadding: { top: 3.4, bottom: 3.4, left: 3.5, right: 3.5 }, valign: 'middle',
      },
      alternateRowStyles: { fillColor: SKYLT },
      columnStyles: {
        0: { halign: 'center', cellWidth: 16, fontStyle: 'bold', textColor: DARK },
        1: { cellWidth: 'auto' },
        2: { cellWidth: 26 },
        3: { halign: 'right', cellWidth: 32 },
        4: { halign: 'right', cellWidth: 34, fontStyle: 'bold', textColor: DARK },
      },
      didDrawPage: () => footer(doc, orden),
    });

    /* ===================== TOTALES + OBSERVACIONES ===================== */
    let fy = doc.lastAutoTable.finalY;
    doc.setDrawColor(...SKY); doc.setLineWidth(0.6);
    doc.line(M, fy + 1, RIGHT, fy + 1);

    const sumW = 82, sumX = RIGHT - sumW;
    let sy = fy + 10;
    const sumRow = (label, val) => {
      doc.setFont(F, 'normal'); doc.setFontSize(8.6); doc.setTextColor(...GRAY);
      doc.text(label, sumX + 2, sy);
      doc.setFont(F, 'bold'); doc.setTextColor(...DARK);
      doc.text(val, RIGHT - 2, sy, { align: 'right' });
      sy += 6.5;
    };
    sumRow('Subtotal (neto)', PC.fmtCLP(orden.subtotal));
    sumRow('IVA 19%', PC.fmtCLP(orden.iva));
    sy += 2;
    // caja total azul
    doc.setFillColor(...BLUE);
    doc.roundedRect(sumX, sy - 5, sumW, 14, 2, 2, 'F');
    doc.setFillColor(...SKY);
    doc.rect(sumX, sy - 5, 2.2, 14, 'F');
    doc.setFont(F, 'bold'); doc.setFontSize(8); doc.setTextColor(...SKY);
    sp(doc, 'TOTAL NETO', sumX + 6, sy + 0.5, 1);
    doc.setFontSize(6.2); doc.setTextColor(...MUTED);
    doc.text('IVA incluido', sumX + 6, sy + 4.5);
    doc.setFont(F, 'bold'); doc.setFontSize(14); doc.setTextColor(...WHITE);
    doc.text(PC.fmtCLP(orden.total), RIGHT - 3, sy + 2, { align: 'right' });

    // Observaciones
    if (orden.observaciones) {
      doc.setFont(F, 'bold'); doc.setFontSize(7); doc.setTextColor(...BLUE);
      sp(doc, 'OBSERVACIONES', M, fy + 10, 1.2);
      doc.setFont(F, 'normal'); doc.setFontSize(8.2); doc.setTextColor(...GRAY);
      doc.text(doc.splitTextToSize(orden.observaciones, sumX - M - 8), M, fy + 15.5);
    }

    footer(doc, orden);

    const safe = (s) => String(s || '').replace(/[^\w\d-]+/g, '_').slice(0, 28);
    doc.save(`OC-${safe(orden.numeroOC)}-Evertech.pdf`);
  }

  function footer(doc, orden) {
    const em = PC.emisor;
    doc.setFillColor(...BLUE);
    doc.rect(0, PH - 13, PW, 13, 'F');
    doc.setFillColor(...SKY);
    doc.rect(0, PH - 13, PW, 1, 'F');
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.6); doc.setTextColor(...SKY);
    doc.text(`${em.razonSocial}  ·  RUT ${em.rut}  ·  ${em.web}`, M, PH - 7.5);
    doc.setTextColor(180, 210, 230);
    doc.text('Documento interno de compra. No constituye documento tributario.', M, PH - 4);
    doc.setTextColor(...SKY); doc.setFontSize(6.6);
    doc.text(`Generado ${new Date().toLocaleString(PC.config.locale)}`, RIGHT, PH - 5.5, { align: 'right' });
  }

  return { generar };
})();

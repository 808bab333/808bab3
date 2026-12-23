(() => {
  const artistInput = document.getElementById("artistInput");
  const beatInput = document.getElementById("beatInput");
  const typeInput = document.getElementById("typeInput");
  const priceInput = document.getElementById("priceInput");
  const dateInput = document.getElementById("dateInput");
  const licenseForm = document.getElementById("licenseForm");
  const printPdfBtn = document.getElementById("printPdfBtn");
  const pdfStatus = document.getElementById("pdfStatus");

  const today = new Date().toISOString().slice(0, 10);
  dateInput.value = today;

  // Prellenar si llega desde la bandeja de la máquina
  const params = new URLSearchParams(window.location.search);
  if (params.get("beat")) beatInput.value = params.get("beat");
  if (params.get("tipo")) {
    const val = params.get("tipo");
    Array.from(typeInput.options).forEach((o) => {
      if (o.value.toLowerCase() === val.toLowerCase()) typeInput.value = o.value;
    });
  }
  if (params.get("precio")) priceInput.value = params.get("precio");

  function fmtMoney(n) {
    return `$${Number(n || 0).toLocaleString("es-MX")} MXN`;
  }

  function updatePreview() {
    const artist = artistInput.value.trim() || "[Nombre del Artista]";
    const beat = beatInput.value.trim() || "[Nombre del Beat]";
    const type = typeInput.value;
    const price = fmtMoney(priceInput.value);
    const date = dateInput.value || today;

    document.getElementById("prevArtist").textContent = artist;
    document.getElementById("prevBeat").textContent = beat;
    document.getElementById("prevType").textContent = type;
    document.getElementById("prevPrice").textContent = price;
    document.getElementById("prevDate").textContent = date;
    document.getElementById("prevSigArtist").textContent = artist;

    const isExcl = type.toLowerCase().includes("exclusiva");
    document.getElementById("esClause1").innerHTML =
      `Por medio del presente acuerdo, el Productor (<strong>Prod. 808_bab3</strong>) otorga al Artista los derechos correspondientes a la <strong>${escapeHtml(type)}</strong> sobre el beat <strong>"${escapeHtml(beat)}"</strong>${isExcl ? ", retirándolo de venta pública tras el pago total" : ", de carácter no exclusivo"}.`;

    document.getElementById("enClause1").innerHTML =
      `By this agreement, the Producer (<strong>Prod. 808_bab3</strong>) grants the Artist the rights under <strong>${escapeHtml(type)}</strong> for the instrumental <strong>"${escapeHtml(beat)}"</strong>${isExcl ? ", removing the beat from public sale upon full payment" : ", on a non-exclusive basis"}.`;
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // Conversión segura a WinAnsi (Windows-1252) para PDF sin librerías externas
  function toWinAnsiBytes(str) {
    const map = {
      "€": 0x80, "“": 0x93, "”": 0x94, "—": 0x97, "–": 0x96,
      "¡": 0xa1, "¿": 0xbf, "Á": 0xc1, "É": 0xc9, "Í": 0xcd,
      "Ñ": 0xd1, "Ó": 0xd3, "Ú": 0xda, "Ü": 0xdc, "á": 0xe1,
      "é": 0xe9, "í": 0xed, "ñ": 0xf1, "ó": 0xf3, "ú": 0xfa, "ü": 0xfc,
    };
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const code = ch.charCodeAt(0);
      if (code >= 32 && code <= 126) out.push(code);
      else if (map[ch] !== undefined) out.push(map[ch]);
      else if (code >= 160 && code <= 255) out.push(code);
      else if (ch === "\n" || ch === "\r") out.push(code);
      else out.push(63); // '?'
    }
    return new Uint8Array(out);
  }

  function pdfEsc(str) {
    return str.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  }

  function wrapLines(text, maxChars) {
    const words = text.split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      if ((cur + " " + w).trim().length > maxChars) {
        if (cur) lines.push(cur);
        cur = w;
      } else {
        cur = (cur ? cur + " " : "") + w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // Generador PDF 1.4 puro en JavaScript (0 dependencias)
  function buildLicensePdfBytes(data) {
    const ops = [];
    const addText = (font, size, x, y, text) => {
      ops.push(`BT /${font} ${size} Tf ${x} ${y} Td (${pdfEsc(text)}) Tj ET`);
    };
    const addLine = (x1, y1, x2, y2) => {
      ops.push(`0.8 w ${x1} ${y1} m ${x2} ${y2} l S`);
    };

    let y = 742;
    addText("F2", 15, 52, y, "808_bab3 - ACUERDO DE LICENCIA / BEAT LICENSE AGREEMENT");
    y -= 18;
    addText("F2", 10, 52, y, "CREDITO OBLIGATORIO / MANDATORY CREDIT: Prod. 808_bab3");
    y -= 10;
    addLine(52, y, 560, y);

    y -= 24;
    addText("F2", 10, 52, y, `Artista / Artist: ${data.artist}`);
    addText("F2", 10, 320, y, `Beat: ${data.beat}`);
    y -= 18;
    addText("F1", 10, 52, y, `Licencia / License: ${data.type}`);
    addText("F1", 10, 320, y, `Precio / Price: ${data.price}`);
    y -= 18;
    addText("F1", 10, 52, y, `Fecha / Date: ${data.date}`);
    addText("F1", 10, 320, y, "Productor / Producer: Prod. 808_bab3");
    y -= 12;
    addLine(52, y, 560, y);

    const isExcl = data.type.toLowerCase().includes("exclusiva");

    // Español
    y -= 24;
    addText("F2", 11, 52, y, "TERMINOS EN ESPANOL");
    y -= 16;
    const esParagraphs = [
      `1. Objeto y Derechos: El Productor (Prod. 808_bab3) otorga al Artista (${data.artist}) los derechos correspondientes a la ${data.type} sobre el instrumental "${data.beat}" por el monto de ${data.price}.${isExcl ? " Esta licencia es exclusiva: el beat sera retirado de venta publica tras liquidar el pago." : " Esta licencia es no exclusiva y permite la distribucion comercial dentro de los terminos acordados."}`,
      `2. Credito Obligatorio: El Artista se compromete a acreditar al Productor exactamente como "Prod. 808_bab3" en el titulo, descripcion y metadatos de Spotify, Apple Music, YouTube y cualquier otra plataforma.`,
      `3. Regalias y Publishing: El Productor conserva el 50% de los derechos de autoria musical (Publishing) sobre la composicion del instrumental, salvo acuerdo escrito distinto entre ambas partes.`,
      `4. Entrega: El Productor entregara los archivos correspondientes en alta calidad al confirmarse el pago total.`
    ];
    for (const p of esParagraphs) {
      for (const ln of wrapLines(p, 88)) {
        addText("F1", 9.5, 52, y, ln);
        y -= 13;
      }
      y -= 5;
    }

    y -= 6;
    addLine(52, y, 560, y);

    // English
    y -= 22;
    addText("F2", 11, 52, y, "TERMS IN ENGLISH");
    y -= 16;
    const enParagraphs = [
      `1. Grant of Rights: Producer (Prod. 808_bab3) hereby grants Artist (${data.artist}) the rights under ${data.type} to the instrumental "${data.beat}" for the agreed fee of ${data.price}.${isExcl ? " This is an exclusive license: the beat will be removed from public sale upon full payment." : " This is a non-exclusive license for commercial release under the agreed terms."}`,
      `2. Mandatory Credit: Artist must include visible producer credit reading "Prod. 808_bab3" in release titles, descriptions, and streaming metadata across Spotify, Apple Music, YouTube, and all platforms.`,
      `3. Publishing & Royalties: Producer retains 50% of the musical composition publishing rights unless otherwise agreed in writing.`,
      `4. Delivery: Producer will deliver the master audio files upon confirmation of full payment.`
    ];
    for (const p of enParagraphs) {
      for (const ln of wrapLines(p, 88)) {
        addText("F1", 9.5, 52, y, ln);
        y -= 13;
      }
      y -= 5;
    }

    // Firmas
    const sigY = Math.max(72, y - 34);
    addLine(52, sigY, 240, sigY);
    addLine(340, sigY, 540, sigY);
    addText("F2", 9.5, 52, sigY - 14, "Prod. 808_bab3 (Productor / Producer)");
    addText("F2", 9.5, 340, sigY - 14, `${data.artist} (Artista / Artist)`);
    addText("F1", 8.5, 52, sigY - 28, `Fecha / Date: ${data.date}`);

    const streamStr = ops.join("\n");
    const streamBytes = toWinAnsiBytes(streamStr);

    const objs = [];
    objs.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    objs.push("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
    objs.push("3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n");
    objs.push("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n");
    objs.push("5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n");

    const obj6Head = `6 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`;
    const obj6Tail = "\nendstream\nendobj\n";

    const chunks = [];
    const header = toWinAnsiBytes("%PDF-1.4\n");
    chunks.push(header);
    let offset = header.length;
    const offsets = [0];

    for (let i = 0; i < objs.length; i++) {
      offsets.push(offset);
      const b = toWinAnsiBytes(objs[i]);
      chunks.push(b);
      offset += b.length;
    }

    offsets.push(offset);
    const b6h = toWinAnsiBytes(obj6Head);
    const b6t = toWinAnsiBytes(obj6Tail);
    chunks.push(b6h, streamBytes, b6t);
    offset += b6h.length + streamBytes.length + b6t.length;

    const xrefOffset = offset;
    let xref = `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    xref += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
    chunks.push(toWinAnsiBytes(xref));

    const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
    const pdf = new Uint8Array(totalLen);
    let pos = 0;
    for (const c of chunks) {
      pdf.set(c, pos);
      pos += c.length;
    }
    return pdf;
  }

  [artistInput, beatInput, typeInput, priceInput, dateInput].forEach((inp) => {
    inp.addEventListener("input", updatePreview);
    inp.addEventListener("change", updatePreview);
  });

  licenseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    updatePreview();

    const data = {
      artist: artistInput.value.trim(),
      beat: beatInput.value.trim(),
      type: typeInput.value,
      price: fmtMoney(priceInput.value),
      date: dateInput.value,
    };

    const bytes = buildLicensePdfBytes(data);
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const slug = `${data.beat}-${data.artist}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const a = document.createElement("a");
    a.href = url;
    a.download = `licencia-${slug || "808-bab3"}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    pdfStatus.textContent = `PDF descargado: ${a.download}`;
  });

  printPdfBtn.addEventListener("click", () => {
    updatePreview();
    window.print();
  });

  updatePreview();
})();

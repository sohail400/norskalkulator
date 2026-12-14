// "Last ned PDF", "Del" and "Kopier" under a result. Runs in the browser, built into the page's calculator script.
// The PDF is written here directly (one A4 page, standard font), so no PDF library has to be downloaded.

/** One-page PDF as a string of bytes. rows: [label, value][] */
export function buildPdf({ title, rows, note, url }) {
  const clean = (s) => String(s).replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[\u2013\u2014\u2212]/g, '-');
  const esc = (s) => clean(s).replace(/[\\()]/g, '\\$&').replace(/[^\x20-\x7e\xa1-\xff]/g, '?');
  const text = (x, y, size, font, s, color) => `BT /${font} ${size} Tf ${color || '0.08 0.13 0.24'} rg ${x} ${y} Td (${esc(s)}) Tj ET\n`;
  let y = 770;
  let body = text(56, y, 22, 'B', title);
  y -= 22;
  rows.forEach(([label, value]) => {
    y -= 26;
    body += text(56, y, 11, 'R', label) + text(250, y, 11, 'B', value) + `0.9 0.91 0.94 RG 56 ${y - 9} m 539 ${y - 9} l S\n`;
  });
  y -= 40;
  if (note) { body += text(56, y, 9, 'R', note, '0.36 0.4 0.5'); y -= 14; }
  body += text(56, y, 9, 'R', url, '0.36 0.4 0.5');
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</R 5 0 R/B 6 0 R>>>>>>',
    `<</Length ${body.length}>>\nstream\n${body}endstream`,
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>',
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>',
  ];
  let pdf = '%PDF-1.4\n';
  const at = objects.map((o, i) => { const p = pdf.length; pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; });
  const start = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`;
  return pdf;
}

export function resultActions({ title, rows, note, file }) {
  const url = location.origin + location.pathname;
  const status = document.getElementById('nkStatus');
  let timer;
  const say = (s) => { status.textContent = s; clearTimeout(timer); timer = setTimeout(() => { status.textContent = ''; }, 5000); };
  const asText = () => `${title}\n${rows().map(([a, b]) => `${a}: ${b}`).join('\n')}`.replace(/[\u00a0\u202f]/g, ' ');
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select(); const done = document.execCommand('copy'); t.remove();
      if (!done) throw new Error('copy');
    }
  };
  document.getElementById('nkCopy').addEventListener('click', () => copy(`${asText()}\n${url}`).then(() => say('Resultatet er kopiert.'), () => say('Kunne ikke kopiere. Marker teksten og kopier selv.')));
  document.getElementById('nkShare').addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title, text: asText(), url }); say('Resultatet er delt.'); return; } catch (e) { if (e.name === 'AbortError') return say('Delingen ble avbrutt.'); }
    }
    copy(`${asText()}\n${url}`).then(() => say('Resultat og lenke er kopiert. Lim inn der du vil dele.'), () => say('Kunne ikke dele resultatet.'));
  });
  document.getElementById('nkPdf').addEventListener('click', () => {
    const pdf = buildPdf({ title, rows: rows(), note, url });
    const bytes = Uint8Array.from(pdf, (c) => c.charCodeAt(0));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    a.download = file; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    say('PDF-en er lastet ned.');
  });
}

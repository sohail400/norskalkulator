// Reusable "Last ned PDF" helper for calculators (owner rule 2026-12-19: every updated
// calculator gets Beregn, Nullstill and Last ned PDF buttons). No library, no network:
// builds a one-page A4 PDF (Helvetica, WinAnsi, so æøå work) and downloads it.
// Copy this function into the calculator's own <script> (calculators are inline code)
// and call nkPdf('fil.pdf', [{ t: 'Tittel', b: 1, s: 18 }, { t: 'Linje' }, { gap: 8 }]).
function nkPdf(fileName, rows) {
  var map = { '\u2013': 150, '\u2014': 151, '\u2019': 146, '\u201c': 147, '\u201d': 148, '\u2022': 149, '\u20ac': 128 };
  function enc(t) {
    var o = '';
    for (var i = 0; i < t.length; i++) {
      var c = t.charCodeAt(i), ch = t.charAt(i);
      if (map[ch]) c = map[ch];
      else if (c > 255) c = 63;
      ch = String.fromCharCode(c);
      o += (ch === '(' || ch === ')' || ch === '\\') ? '\\' + ch : ch;
    }
    return o;
  }
  function wrap(t, size) {
    var max = Math.floor(480 / (size * 0.5)), out = [], line = '';
    String(t).split(' ').forEach(function (w) {
      if ((line + ' ' + w).trim().length > max) { out.push(line); line = w; } else line = (line + ' ' + w).trim();
    });
    out.push(line);
    return out;
  }
  var y = 800, body = 'BT\n';
  rows.forEach(function (r) {
    if (r.gap) { y -= r.gap; return; }
    var size = r.s || 11;
    wrap(r.t, size).forEach(function (l) {
      body += '/' + (r.b ? 'F2' : 'F1') + ' ' + size + ' Tf 1 0 0 1 56 ' + y + ' Tm (' + enc(l) + ') Tj\n';
      y -= size * 1.45;
    });
  });
  body += 'ET';
  var objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    '<< /Length ' + body.length + ' >>\nstream\n' + body + '\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'
  ];
  var pdf = '%PDF-1.4\n', offs = [];
  objs.forEach(function (o, i) { offs.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  var x = pdf.length;
  pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
  offs.forEach(function (o) { pdf += ('000000000' + o).slice(-10) + ' 00000 n \n'; });
  pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF';
  var bytes = new Uint8Array(pdf.length);
  for (var k = 0; k < pdf.length; k++) bytes[k] = pdf.charCodeAt(k) & 255;
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

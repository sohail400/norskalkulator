// Page code for /trappekalkulator/. Runs in one closure after lib/trapp.js (KRAV, TYPER, beregn, foreslaa,
// farrestTrinn, alternativer, OPPTRINN_MAKS) and lib/result-actions.js (resultActions).
var $p = function (id) { return document.getElementById(id); };
var mm = function (v) { return (Math.round(v * 10) / 10).toLocaleString('nb-NO', { maximumFractionDigits: 1 }).replace(/\s/g, ' ') + ' mm'; };
var mm0 = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' '); };
var grad = function (v) { return v.toFixed(1).replace('.', ',') + '°'; };
var num = function (id) { var v = parseFloat($p(id).value); return isNaN(v) ? 0 : v; };
var antall = 15;
var siste = null;

var TEKST = {
  formel: function (r) { return 'Trappeformel ' + mm(r.sum) + (r.sjekk[0].ok ? ' er innenfor 620 ± 20 mm' : ' er utenfor 620 ± 20 mm'); },
  inntrinn: function (r) { return 'Inntrinn ' + mm(r.i) + (r.sjekk[1].ok ? ' oppfyller minstekravet på 250 mm' : ' er under minstekravet på 250 mm'); },
  repos: function (r) { return r.sjekk[2].ok ? (r.repos ? 'Repos mellom løpene' : 'Høyden er 3,3 m eller lavere, repos kreves ikke') : 'Over 3,3 m i ett løp: trappen må ha repos'; },
  bredde: function (r) { return 'Bredde ' + mm0(r.bredde) + ' mm' + (r.sjekk[3].ok ? ' oppfyller kravet på ' : ' er under kravet på ') + mm0(r.krav.bredde) + ' mm'; },
};

function input() {
  return {
    hoyde: num('tpHoyde'), antall: antall, type: $p('tpType').value, modus: $p('tpModus').value,
    inntrinn: num('tpInntrinn'), lengde: $p('tpType').value === 'rett' ? num('tpLengde') : 0,
    bredde: num('tpBredde') || 900, forRepos: num('tpForRepos'), bruk: $p('tpBruk').value,
  };
}

function hint(inp) {
  var f = foreslaa(inp.hoyde, { lengde: inp.lengde, flush: inp.modus === 'flush' });
  if (f === null) return 'Ingen antall trinn gir både trappeformel 620 ± 20 mm og inntrinn på minst 250 mm på denne lengden.';
  return 'Forslag: ' + f + ' opptrinn på ' + mm(inp.hoyde / f) + (inp.lengde > 0 ? ' (passer lengden)' : ' (færrest trinn som følger trappeformelen)');
}

function calc() {
  var inp = input();
  var err = $p('tpError');
  var lu = inp.type !== 'rett';
  $p('tpLengdeGroup').hidden = lu;
  $p('tpReposGroup').hidden = !lu;
  var msg = '';
  if (!(inp.hoyde >= 300 && inp.hoyde <= 6000)) msg = 'Skriv inn en etasjehøyde mellom 300 og 6 000 mm.';
  else if (!(inp.bredde >= 300 && inp.bredde <= 3000)) msg = 'Skriv inn en bredde mellom 300 og 3 000 mm.';
  else if (lu && antall < 3) msg = 'En trapp med repos trenger minst 3 opptrinn.';
  err.hidden = !msg;
  err.textContent = msg;
  if (msg) return;

  var r = beregn(inp);
  siste = r;
  $p('tpAntall').textContent = String(r.n);
  $p('tpHint').textContent = hint(inp);
  $p('tpMain').textContent = r.n + ' opptrinn';
  $p('tpSub').textContent = 'Opptrinn ' + mm(r.o) + ', inntrinn ' + mm(r.i);
  $p('tpO').textContent = mm(r.o);
  $p('tpI').textContent = mm(r.i);
  $p('tpSum').textContent = mm(r.sum);
  $p('tpT').textContent = String(r.tTot);
  $p('tpLengdeLabel').textContent = lu ? 'Lengde på løpene' : 'Trappelengde';
  $p('tpL').textContent = mm0(r.lengde) + ' mm';
  $p('tpVinkel').textContent = grad(r.vinkel);
  $p('tpVange').textContent = mm0(r.vange) + ' mm';
  document.querySelectorAll('.tp-lu').forEach(function (e) { e.hidden = !lu; });
  if (lu) {
    $p('tpFordeling').textContent = r.n1 + ' + ' + r.n2 + ' opptrinn';
    $p('tpRepos').textContent = mm0(r.repos.dybde) + ' × ' + mm0(r.repos.bredde) + ' mm';
    $p('tpFot').textContent = mm0(r.fotavtrykk[0]) + ' × ' + mm0(r.fotavtrykk[1]) + ' mm';
  }
  $p('tpChecks').innerHTML = r.sjekk.map(function (s) {
    return '<li class="' + (s.ok ? 'tp-ok' : 'tp-fail') + '"><span aria-hidden="true">' + (s.ok ? '✓' : '✗') + '</span> <span class="tp-sr">' + (s.ok ? 'Oppfylt: ' : 'Ikke oppfylt: ') + '</span>' + TEKST[s.id](r) + '</li>';
  }).join('');

  var fra = Math.max(lu ? 3 : 2, r.n - 1);
  $p('tpAlt').innerHTML = alternativer(inp, fra, 4).map(function (a) {
    return '<tr' + (a.n === r.n ? ' class="tp-current"' : '') + '><th scope="row">' + a.n + (a.n === r.n ? ' (valgt)' : '') + '</th><td>' + mm(a.o).replace(' mm', '') + '</td><td>' + mm(a.i).replace(' mm', '') + '</td><td>' + mm(a.sum).replace(' mm', '') + '</td><td>' + mm0(a.lengde) + '</td><td>' + grad(a.vinkel) + '</td><td>' + (a.ok ? 'Ja' : 'Nei') + '</td></tr>';
  }).join('');
  drawSide(r);
  $p('tpPlan').hidden = !lu;
  if (lu) drawPlan(r);
}

function setAntall(v) { antall = Math.max(2, Math.min(60, Math.round(v))); calc(); }

function drawSide(g) {
  var W = 560, PL = 78, PR = 24, PT = 30, PB = 58, FONT = 'Arial,sans-serif';
  var stub = Math.max(g.i * 0.5, 150);
  var lu = g.type !== 'rett';
  var flights = lu ? [g.n1, g.n2] : [g.n1];
  var pts = [[0, 0]], starts = [], x = 0, y = 0;
  for (var f = 0; f < flights.length; f++) {
    var last = f === flights.length - 1;
    starts.push({ x: x, y: y });
    for (var s = 1; s <= flights[f]; s++) {
      y += g.o; pts.push([x, y]);
      if (s < flights[f] || (last && g.modus === 'flush')) { x += g.i; pts.push([x, y]); }
    }
    if (!last) { x += g.bredde; pts.push([x, y]); }
  }
  var xEnd = x, xmin = -stub, xmax = xEnd + stub, spanX = xmax - xmin;
  var sc = Math.min((W - PL - PR) / spanX, 260 / g.hoyde);
  var offX = PL + ((W - PL - PR) - spanX * sc) / 2;
  var base = PT + g.hoyde * sc, Hs = base + PB;
  var px = function (v) { return offX + (v - xmin) * sc; };
  var py = function (v) { return base - v * sc; };
  var p1 = function (v) { return v.toFixed(1); };
  var d = 'M' + p1(px(xmin)) + ' ' + p1(py(0));
  pts.forEach(function (p) { d += ' L' + p1(px(p[0])) + ' ' + p1(py(p[1])); });
  d += ' L' + p1(px(xmax)) + ' ' + p1(py(g.hoyde));
  var fillD = d + ' L' + p1(px(xmax)) + ' ' + p1(base + 14) + ' L' + p1(px(xmin)) + ' ' + p1(base + 14) + ' Z';
  var svg = '<svg viewBox="0 0 ' + W + ' ' + p1(Hs) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trappen sett fra siden: ' + g.n + ' opptrinn på ' + mm(g.o) + ', inntrinn ' + mm(g.i) + '">';
  svg += '<path d="' + fillD + '" fill="#eef3ff"/>';
  svg += '<path d="' + d + '" fill="none" stroke="#14213d" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
  if (flights[0] >= 2) {
    var ax = 0, ay = g.o, bx = (flights[0] - 1) * g.i, by = flights[0] * g.o;
    svg += '<line x1="' + p1(px(ax)) + '" y1="' + p1(py(ay)) + '" x2="' + p1(px(bx)) + '" y2="' + p1(py(by)) + '" stroke="#b42318" stroke-width="1.3" stroke-dasharray="5 4"/>';
    var mx = (px(ax) + px(bx)) / 2, my = (py(ay) + py(by)) / 2, th = Math.atan2(py(ay) - py(by), px(bx) - px(ax));
    svg += '<text x="' + p1(mx - 16 * Math.sin(th)) + '" y="' + p1(my - 16 * Math.cos(th)) + '" text-anchor="end" font-size="13" font-weight="700" fill="#b42318" font-family="' + FONT + '">' + grad(g.vinkel) + '</text>';
  }
  if (lu) svg += '<text x="' + p1((px(g.L1) + px(g.L1 + g.bredde)) / 2) + '" y="' + p1(py(g.n1 * g.o) - 7) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#14213d" font-family="' + FONT + '">Repos</text>';
  var xd = offX - 16;
  svg += '<line x1="' + p1(xd) + '" y1="' + p1(py(0)) + '" x2="' + p1(xd) + '" y2="' + p1(py(g.hoyde)) + '" stroke="#14213d" stroke-width="1.5"/>';
  svg += '<line x1="' + p1(xd) + '" y1="' + p1(py(g.hoyde)) + '" x2="' + p1(px(xEnd)) + '" y2="' + p1(py(g.hoyde)) + '" stroke="#14213d" stroke-dasharray="4 4" opacity="0.4"/>';
  var hx = xd - 9, hy = (py(0) + py(g.hoyde)) / 2;
  svg += '<text transform="rotate(-90 ' + p1(hx) + ' ' + p1(hy) + ')" x="' + p1(hx) + '" y="' + p1(hy) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#14213d" font-family="' + FONT + '">Høyde ' + mm0(g.hoyde) + ' mm</text>';
  var yd = base + 30;
  svg += '<line x1="' + p1(px(0)) + '" y1="' + p1(yd) + '" x2="' + p1(px(xEnd)) + '" y2="' + p1(yd) + '" stroke="#14213d" stroke-width="1.5"/>';
  svg += '<text x="' + p1((px(0) + px(xEnd)) / 2) + '" y="' + p1(yd + 18) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#14213d" font-family="' + FONT + '">' + (lu ? 'Løp ' + mm0(g.L1) + ' + repos ' + mm0(g.bredde) + ' + løp ' + mm0(g.L2) + ' mm' : 'Trappelengde ' + mm0(g.lengde) + ' mm') + '</text>';
  $p('tpSide').innerHTML = svg + '</svg><p class="tp-caption">Sett fra siden. Den stiplede linjen viser stigningsvinkelen.</p>';
}

function drawPlan(g) {
  var b = g.bredde, X = g.fotavtrykk[0], Y = g.fotavtrykk[1];
  var minx = g.type === 'u' ? Math.min(0, g.L1 - g.L2) : 0;
  var W = 560, PAD = 28, PB = 44, FONT = 'Arial,sans-serif';
  var sc = Math.min((W - PAD * 2) / X, 230 / Y);
  var offX = PAD + ((W - PAD * 2) - X * sc) / 2, base = PAD + Y * sc;
  var px = function (v) { return offX + (v - minx) * sc; };
  var py = function (v) { return base - v * sc; };
  var p1 = function (v) { return v.toFixed(1); };
  var rect = function (x0, y0, x1, y1, fill) { return '<rect x="' + p1(px(x0)) + '" y="' + p1(py(y1)) + '" width="' + p1((x1 - x0) * sc) + '" height="' + p1((y1 - y0) * sc) + '" fill="' + fill + '" stroke="#14213d" stroke-width="1.5"/>'; };
  var ln = function (x0, y0, x1, y1) { return '<line x1="' + p1(px(x0)) + '" y1="' + p1(py(y0)) + '" x2="' + p1(px(x1)) + '" y2="' + p1(py(y1)) + '" stroke="#5b6580" stroke-width="1"/>'; };
  var out = '', j;
  if (g.t1 > 0) { out += rect(0, 0, g.L1, b, '#eef3ff'); for (j = 1; j < g.t1; j++) out += ln(j * g.i, 0, j * g.i, b); }
  if (g.type === 'l') {
    if (g.t2 > 0) { out += rect(g.L1, b, g.L1 + b, b + g.L2, '#eef3ff'); for (j = 1; j < g.t2; j++) out += ln(g.L1, b + j * g.i, g.L1 + b, b + j * g.i); }
    out += rect(g.L1, 0, g.L1 + b, b, '#d6e2ff');
  } else {
    if (g.t2 > 0) { out += rect(g.L1 - g.L2, b, g.L1, 2 * b, '#eef3ff'); for (j = 1; j < g.t2; j++) out += ln(g.L1 - j * g.i, b, g.L1 - j * g.i, 2 * b); }
    out += rect(g.L1, 0, g.L1 + b, 2 * b, '#d6e2ff');
  }
  out += '<text x="' + p1(px(g.L1 + b / 2)) + '" y="' + p1(py(g.type === 'l' ? b / 2 : b) + 4) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#14213d" font-family="' + FONT + '">Repos</text>';
  out += '<text x="' + p1(px(0)) + '" y="' + p1(base + 16) + '" font-size="13" font-weight="700" fill="#b42318" font-family="' + FONT + '">Start</text>';
  out += '<text x="' + (W / 2) + '" y="' + p1(base + 36) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#14213d" font-family="' + FONT + '">Fotavtrykk ' + mm0(X) + ' × ' + mm0(Y) + ' mm</text>';
  $p('tpPlan').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + p1(base + PB) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + TYPER[g.type] + ' sett ovenfra, fotavtrykk ' + mm0(X) + ' × ' + mm0(Y) + ' mm">' + out + '</svg><p class="tp-caption">Sett ovenfra.</p>';
}

['tpHoyde', 'tpLengde', 'tpInntrinn', 'tpBredde', 'tpForRepos'].forEach(function (id) { $p(id).addEventListener('input', calc); });
['tpType', 'tpModus', 'tpBruk'].forEach(function (id) { $p(id).addEventListener('change', calc); });
$p('tpMinus').addEventListener('click', function () { setAntall(antall - 1); });
$p('tpPluss').addEventListener('click', function () { setAntall(antall + 1); });
$p('tpForeslaa').addEventListener('click', function () {
  var inp = input();
  var f = foreslaa(inp.hoyde, { lengde: inp.lengde, flush: inp.modus === 'flush' });
  if (f !== null) setAntall(f);
});

resultActions({
  title: 'Trappekalkulator',
  rows: function () {
    var r = siste;
    var rows = [
      ['Trappetype', TYPER[r.type]],
      ['Etasjehøyde', mm0(r.hoyde) + ' mm'],
      ['Antall opptrinn', String(r.n)],
      ['Opptrinn', mm(r.o)],
      ['Inntrinn', mm(r.i)],
      ['Trappeformel (2o + i)', mm(r.sum)],
      ['Antall inntrinn', String(r.tTot)],
      [r.type === 'rett' ? 'Trappelengde' : 'Lengde på løpene', mm0(r.lengde) + ' mm'],
      ['Stigningsvinkel', grad(r.vinkel)],
      ['Vangelengde (ca.)', mm0(r.vange) + ' mm'],
    ];
    if (r.repos) rows.push(['Repos', mm0(r.repos.dybde) + ' x ' + mm0(r.repos.bredde) + ' mm'], ['Fotavtrykk', mm0(r.fotavtrykk[0]) + ' x ' + mm0(r.fotavtrykk[1]) + ' mm']);
    rows.push(['TEK17-sjekk', r.ok ? 'Alle krav oppfylt' : 'Ikke alle krav oppfylt']);
    return rows;
  },
  note: 'Krav fra DiBKs veiledning til TEK17 § 12-14. Resultatet er veiledende.',
  file: 'trappekalkulator.pdf',
});

antall = farrestTrinn(num('tpHoyde'));
calc();

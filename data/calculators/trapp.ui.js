// Page code for /trappekalkulator/. Runs in one closure after lib/trapp.js (KRAV, TYPER, beregn, foreslaa,
// farrestTrinn) and lib/result-actions.js (resultActions). Inputs are in cm (inntrinn in mm); lib/trapp.js works in mm.
var $p = function (id) { return document.getElementById(id); };
var dec = function (v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('nb-NO', { maximumFractionDigits: d }).replace(/\s/g, ' '); };
var mm = function (v) { return dec(v, 1) + ' mm'; };
var met = function (v) { return dec(v / 1000, 2) + ' m'; };
var grad = function (v) { return v.toFixed(1).replace('.', ',') + '°'; };
var num = function (id) { var v = parseFloat(String($p(id).value).replace(',', '.')); return isNaN(v) ? 0 : v; };
var antall = 15;
var auto = true; // follow the suggestion until the user picks a number himself
var siste = null;

function type() { return document.querySelector('input[name="tpType"]:checked').value; }
function plass() { return $p('tpPlass').getAttribute('aria-checked') === 'true'; }
function input() {
  return {
    hoyde: num('tpHoyde') * 10, antall: antall, type: type(), modus: $p('tpModus').value,
    inntrinn: num('tpInntrinn'), lengde: type() === 'rett' && plass() ? num('tpLengde') * 10 : 0,
    bredde: num('tpBredde') * 10 || 900, forRepos: num('tpForRepos'), bruk: $p('tpBruk').value,
  };
}
function forslag(inp) { return foreslaa(inp.hoyde, { lengde: inp.lengde, flush: inp.modus === 'flush' }); }

var KRAVTEKST = {
  formel: function (r) { return ['2 × opptrinn + inntrinn', mm(r.sum) + ' (600–640)']; },
  inntrinn: function (r) { return ['Inntrinn i ganglinjen', mm(r.i) + ' (minst 250)']; },
  repos: function (r) { return ['Repos', r.repos ? 'Har repos' : r.sjekk[2].ok ? 'Ikke krav' : 'Kreves over 3,3 m']; },
  bredde: function (r) { return ['Fri bredde', dec(r.bredde / 10, 1) + ' cm (minst ' + dec(r.krav.bredde / 10, 0) + ')']; },
};
var FEIL = { formel: 'trappeformelen er utenfor 600–640 mm', inntrinn: 'inntrinnet er under 250 mm', repos: 'trappen trenger repos', bredde: 'trappen er for smal' };

function calc() {
  var inp = input();
  var lu = inp.type !== 'rett';
  $p('tpLengdeGroup').hidden = !plass() || lu;
  $p('tpReposGroup').hidden = !lu;
  var rv = Math.min(400, Math.max(50, Math.round(inp.hoyde / 10)));
  $p('tpRange').value = String(rv);
  $p('tpRange').style.setProperty('--tp-fill', ((rv - 50) / 3.5) + '%');
  var msg = '';
  if (!(inp.hoyde >= 300 && inp.hoyde <= 6000)) msg = 'Skriv inn en etasjehøyde mellom 30 og 600 cm.';
  else if (!(inp.bredde >= 300 && inp.bredde <= 3000)) msg = 'Skriv inn en bredde mellom 30 og 300 cm.';
  else if (plass() && !lu && !(inp.lengde >= 500)) msg = 'Skriv inn lengden du har plass til, i cm.';
  $p('tpError').hidden = !msg;
  $p('tpError').textContent = msg;
  $p('tpResult').classList.toggle('tp-dim', !!msg);
  if (msg) return;

  var f = forslag(inp);
  if (auto && f !== null) antall = f;
  if (lu && antall < 3) antall = 3;
  inp.antall = antall;
  var r = beregn(inp);
  siste = r;
  var erForslag = f !== null && r.n === f;

  $p('tpAntall').textContent = String(r.n);
  $p('tpForeslaa').hidden = erForslag || f === null;
  $p('tpHint').textContent = f === null
    ? 'Ingen antall trinn passer på denne lengden. Prøv en L-trapp eller U-trapp, eller mer plass.'
    : erForslag ? (inp.lengde > 0 ? 'Forslaget passer lengden du har.' : 'Forslaget er færrest trinn som oppfyller kravene. Flere trinn gir en slakere trapp.')
    : 'Forslaget er ' + f + ' opptrinn.';
  $p('tpMainLabel').textContent = erForslag ? (inp.lengde > 0 ? 'Passer lengden du har' : 'Færrest trinn som oppfyller kravene') : 'Ditt valg';
  $p('tpMain').textContent = r.n + ' opptrinn';
  $p('tpSub').textContent = 'Opptrinn ' + mm(r.o) + ' og inntrinn ' + mm(r.i);
  $p('tpT').textContent = String(r.tTot);
  $p('tpLengdeLabel').textContent = lu ? 'Lengde løp' : 'Trappelengde';
  $p('tpL').textContent = met(r.lengde);
  $p('tpVinkel').textContent = grad(r.vinkel);
  $p('tpFormula').innerHTML = 'Utregning: <strong>2 × ' + dec(r.o, 1) + ' + ' + dec(r.i, 1) + ' = ' + dec(r.sum, 1) + ' mm</strong>';

  var feil = r.sjekk.filter(function (s) { return !s.ok; });
  var v = $p('tpVerdict');
  v.className = 'tp-verdict ' + (r.ok ? 'tp-ok' : 'tp-fail');
  v.innerHTML = r.ok
    ? '<span aria-hidden="true">✓</span><span><strong>Oppfyller kravene</strong> i TEK17\u00a0§\u00a012\u201114</span>'
    : '<span aria-hidden="true">!</span><span><strong>Oppfyller ikke kravene:</strong> ' + feil.map(function (s) { return FEIL[s.id]; }).join(', ') + '</span>';
  $p('tpChecks').innerHTML = r.sjekk.map(function (s) {
    var t = KRAVTEKST[s.id](r);
    return '<tr class="' + (s.ok ? 'tp-ok' : 'tp-fail') + '"><th scope="row">' + t[0] + '</th><td>' + t[1] + ' <span class="tp-mark" aria-hidden="true">' + (s.ok ? '✓' : '✗') + '</span><span class="tp-sr">' + (s.ok ? 'oppfylt' : 'ikke oppfylt') + '</span></td></tr>';
  }).join('');
  $p('tpVange').textContent = met(r.vange);
  document.querySelectorAll('.tp-lu').forEach(function (e) { e.hidden = !lu; });
  if (lu) {
    $p('tpFordeling').textContent = r.n1 + ' + ' + r.n2 + ' opptrinn';
    $p('tpRepos').textContent = dec(r.repos.dybde / 10, 0) + ' × ' + dec(r.repos.bredde / 10, 0) + ' cm';
    $p('tpFot').textContent = met(r.fotavtrykk[0]) + ' × ' + met(r.fotavtrykk[1]);
  }

  var fra = Math.max(lu ? 3 : 2, (f === null ? r.n : Math.min(f, r.n)) - 1);
  var rows = '';
  for (var n = fra; n < fra + 5; n++) {
    var a = beregn(Object.assign({}, inp, { antall: n }));
    var bad = a.sjekk.filter(function (s) { return !s.ok; })[0];
    var valgt = n === r.n;
    rows += '<tr' + (valgt ? ' class="tp-current"' : '') + '><th scope="row">' + n + '<span class="tp-m"> opptrinn</span></th><td data-l="Høyde">' + dec(a.o, 1) + '<span class="tp-m">\u00a0mm</span></td><td data-l="Inntrinn">' + dec(a.i, 1) + '<span class="tp-m">\u00a0mm</span></td><td data-l="Formel">' + dec(a.sum, 1) + '</td><td data-l="Lengde">' + met(a.lengde) + '</td><td class="tp-status ' + (a.ok ? 'tp-good' : 'tp-bad') + '">' + (a.ok ? 'Oppfyller kravene' : bad.id === 'inntrinn' ? 'Inntrinn under 250 mm' : bad.id === 'formel' ? 'Formel utenfor 600–640' : bad.id === 'repos' ? 'Trenger repos' : 'For smal') + '</td><td>' + (valgt ? '<span class="tp-chosen">Valgt</span>' : '<button type="button" data-n="' + n + '" aria-label="Velg ' + n + ' opptrinn">Velg</button>') + '</td></tr>';
  }
  $p('tpAlt').innerHTML = rows;
  drawSide(r);
  $p('tpPlan').hidden = !lu;
  if (lu) drawPlan(r);
}

function velg(n) { antall = Math.max(2, Math.min(60, Math.round(n))); auto = false; calc(); }

function drawSide(g) {
  var W = 560, PL = 70, PR = 20, PT = 24, PB = 50, FONT = 'Arial,sans-serif';
  var stub = Math.max(g.i * 0.5, 150);
  var lu = g.type !== 'rett';
  var flights = lu ? [g.n1, g.n2] : [g.n1];
  var pts = [[0, 0]], x = 0, y = 0;
  for (var f = 0; f < flights.length; f++) {
    var last = f === flights.length - 1;
    for (var s = 1; s <= flights[f]; s++) {
      y += g.o; pts.push([x, y]);
      if (s < flights[f] || (last && g.modus === 'flush')) { x += g.i; pts.push([x, y]); }
    }
    if (!last) { x += g.bredde; pts.push([x, y]); }
  }
  var xEnd = x, xmin = -stub, xmax = xEnd + stub, spanX = xmax - xmin;
  var sc = Math.min((W - PL - PR) / spanX, 240 / g.hoyde);
  var offX = PL + ((W - PL - PR) - spanX * sc) / 2;
  var base = PT + g.hoyde * sc, Hs = base + PB;
  var px = function (v) { return offX + (v - xmin) * sc; };
  var py = function (v) { return base - v * sc; };
  var p1 = function (v) { return v.toFixed(1); };
  var d = 'M' + p1(px(xmin)) + ' ' + p1(py(0));
  pts.forEach(function (p) { d += ' L' + p1(px(p[0])) + ' ' + p1(py(p[1])); });
  d += ' L' + p1(px(xmax)) + ' ' + p1(py(g.hoyde));
  var fillD = d + ' L' + p1(px(xmax)) + ' ' + p1(base + 12) + ' L' + p1(px(xmin)) + ' ' + p1(base + 12) + ' Z';
  var svg = '<svg viewBox="0 0 ' + W + ' ' + p1(Hs) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trappen sett fra siden: ' + g.n + ' opptrinn på ' + mm(g.o) + ', inntrinn ' + mm(g.i) + ', stigning ' + grad(g.vinkel) + '">';
  svg += '<path d="' + fillD + '" fill="#eef3ff"/>';
  svg += '<path d="' + d + '" fill="none" stroke="#14213d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  if (flights[0] >= 2) {
    var ax = 0, ay = g.o, bx = (flights[0] - 1) * g.i, by = flights[0] * g.o;
    svg += '<line x1="' + p1(px(ax)) + '" y1="' + p1(py(ay)) + '" x2="' + p1(px(bx)) + '" y2="' + p1(py(by)) + '" stroke="#1e5eff" stroke-width="1.5" stroke-dasharray="6 5"/>';
    var mx = (px(ax) + px(bx)) / 2, my = (py(ay) + py(by)) / 2, th = Math.atan2(py(ay) - py(by), px(bx) - px(ax));
    svg += '<text x="' + p1(mx - 18 * Math.sin(th)) + '" y="' + p1(my - 18 * Math.cos(th)) + '" text-anchor="end" font-size="17" font-weight="700" fill="#1e5eff" font-family="' + FONT + '">' + grad(g.vinkel) + '</text>';
  }
  if (lu) svg += '<text x="' + p1((px(g.L1) + px(g.L1 + g.bredde)) / 2) + '" y="' + p1(py(g.n1 * g.o) - 8) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#14213d" font-family="' + FONT + '">Repos</text>';
  var xd = offX - 14;
  svg += '<line x1="' + p1(xd) + '" y1="' + p1(py(0)) + '" x2="' + p1(xd) + '" y2="' + p1(py(g.hoyde)) + '" stroke="#14213d" stroke-width="1.5"/>';
  svg += '<line x1="' + p1(xd) + '" y1="' + p1(py(g.hoyde)) + '" x2="' + p1(px(xEnd)) + '" y2="' + p1(py(g.hoyde)) + '" stroke="#14213d" stroke-dasharray="4 4" opacity="0.35"/>';
  var hx = xd - 10, hy = (py(0) + py(g.hoyde)) / 2;
  svg += '<text transform="rotate(-90 ' + p1(hx) + ' ' + p1(hy) + ')" x="' + p1(hx) + '" y="' + p1(hy) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#14213d" font-family="' + FONT + '">' + met(g.hoyde) + '</text>';
  var yd = base + 26;
  svg += '<line x1="' + p1(px(0)) + '" y1="' + p1(yd) + '" x2="' + p1(px(xEnd)) + '" y2="' + p1(yd) + '" stroke="#14213d" stroke-width="1.5"/>';
  svg += '<text x="' + p1((px(0) + px(xEnd)) / 2) + '" y="' + p1(yd + 20) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#14213d" font-family="' + FONT + '">' + (lu ? met(g.L1) + ' + repos + ' + met(g.L2) : met(g.lengde)) + '</text>';
  $p('tpSide').innerHTML = svg + '</svg>';
}

function drawPlan(g) {
  var b = g.bredde, X = g.fotavtrykk[0], Y = g.fotavtrykk[1];
  var minx = g.type === 'u' ? Math.min(0, g.L1 - g.L2) : 0;
  var W = 560, PAD = 24, PB = 40, FONT = 'Arial,sans-serif';
  var sc = Math.min((W - PAD * 2) / X, 220 / Y);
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
  out += '<text x="' + p1(px(g.L1 + b / 2)) + '" y="' + p1(py(g.type === 'l' ? b / 2 : b) + 5) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#14213d" font-family="' + FONT + '">Repos</text>';
  out += '<text x="' + p1(px(0)) + '" y="' + p1(base + 18) + '" font-size="15" font-weight="700" fill="#1e5eff" font-family="' + FONT + '">Start</text>';
  out += '<text x="' + (W / 2) + '" y="' + p1(base + 36) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#14213d" font-family="' + FONT + '">Sett ovenfra: ' + met(X) + ' × ' + met(Y) + '</text>';
  $p('tpPlan').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + p1(base + PB) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + TYPER[g.type] + ' sett ovenfra, fotavtrykk ' + met(X) + ' × ' + met(Y) + '">' + out + '</svg>';
}

$p('tpHoyde').addEventListener('input', function () { auto = true; calc(); });
$p('tpRange').addEventListener('input', function () { $p('tpHoyde').value = $p('tpRange').value; auto = true; calc(); });
$p('tpLengde').addEventListener('input', function () { auto = true; calc(); });
['tpInntrinn', 'tpBredde', 'tpForRepos'].forEach(function (id) { $p(id).addEventListener('input', calc); });
['tpModus', 'tpBruk'].forEach(function (id) { $p(id).addEventListener('change', calc); });
document.querySelectorAll('input[name="tpType"]').forEach(function (e) { e.addEventListener('change', calc); });
$p('tpPlass').addEventListener('click', function () { this.setAttribute('aria-checked', String(!plass())); auto = true; calc(); if (plass() && type() === 'rett') $p('tpLengde').focus(); });
$p('tpMinus').addEventListener('click', function () { velg(antall - 1); });
$p('tpPluss').addEventListener('click', function () { velg(antall + 1); });
$p('tpForeslaa').addEventListener('click', function () { auto = true; calc(); });
$p('tpAlt').addEventListener('click', function (e) { var b = e.target.closest('button[data-n]'); if (b) { velg(Number(b.getAttribute('data-n'))); $p('tpMain').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });

resultActions({
  title: 'Trappekalkulator',
  rows: function () {
    var r = siste;
    var rows = [
      ['Trappetype', TYPER[r.type]],
      ['Etasjehøyde', met(r.hoyde)],
      ['Antall opptrinn', String(r.n)],
      ['Opptrinn', mm(r.o)],
      ['Inntrinn', mm(r.i) + ' (' + r.tTot + ' stk.)'],
      ['Trappeformel', '2 x ' + dec(r.o, 1) + ' + ' + dec(r.i, 1) + ' = ' + mm(r.sum)],
      [r.type === 'rett' ? 'Trappelengde' : 'Lengde løp', met(r.lengde)],
      ['Stigning', grad(r.vinkel)],
      ['Vangelengde (ca.)', met(r.vange)],
    ];
    if (r.repos) rows.push(['Repos', dec(r.repos.dybde / 10, 0) + ' x ' + dec(r.repos.bredde / 10, 0) + ' cm'], ['Fotavtrykk', met(r.fotavtrykk[0]) + ' x ' + met(r.fotavtrykk[1])]);
    rows.push(['TEK17 § 12-14', r.ok ? 'Oppfyller kravene' : 'Oppfyller ikke kravene']);
    return rows;
  },
  note: 'Krav fra DiBKs veiledning til TEK17 § 12-14. Resultatet er veiledende.',
  file: 'trappekalkulator.pdf',
});

calc();

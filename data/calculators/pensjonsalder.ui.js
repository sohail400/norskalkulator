// Page code for /pensjonsalder-kalkulator/. Runs in one closure after lib/pensjonsalder.js (beregn, MND, dato, ...)
// and lib/result-actions.js (resultActions).
var $p = function (id) { return document.getElementById(id); };
var nd = new Date();
var IDAG = { d: nd.getDate(), m: nd.getMonth(), y: nd.getFullYear() };
var siste = null;

var opt = function (list) { return list.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join(''); };
var dager = []; for (var i = 1; i <= 31; i++) dager.push([String(i), String(i)]);
var aar = []; for (var y = IDAG.y - 16; y >= 1940; y--) aar.push([String(y), String(y)]);
$p('paDag').innerHTML = opt(dager);
$p('paMnd').innerHTML = opt(MND.map(function (n, i) { return [String(i), n]; }));
$p('paAar').innerHTML = opt(aar);

var tid = function (t) {
  if (!t) return 'nådd';
  if (!t.aar && !t.mnd) return 'under 1 måned';
  var s = [];
  if (t.aar) s.push(t.aar + ' år');
  if (t.mnd) s.push(t.mnd + (t.mnd === 1 ? ' måned' : ' måneder'));
  return s.join(' og ');
};

function calc() {
  var f = { d: Number($p('paDag').value), m: Number($p('paMnd').value), y: Number($p('paAar').value) };
  var maks = new Date(Date.UTC(f.y, f.m + 1, 0)).getUTCDate();
  if (f.d > maks) { f.d = maks; $p('paDag').value = String(maks); }
  var r = beregn(f, IDAG);
  var rows = [
    ['Alder i dag', tid(r.alder).replace('nådd', '0 år')],
    ['Fyller 62 år', dato(r.fyller62)],
    ['Tidligste uttak (med høy nok opptjening)', maaned(r.uttak62)],
    ['Tid til tidligste uttak', tid(r.til62)],
    ['Fyller 67 år', dato(r.fyller67)],
    ['Alderspensjon for alle fra', maaned(r.uttak67)],
    ['Tid til 67-årsuttak', tid(r.til67)],
    ['Arbeidsgiver kan avslutte arbeidsforholdet (72 år)', dato(r.fyller72)],
    ['Tjener opp pensjon til og med året', String(r.fyller75.y) + ' (75 år)'],
  ];
  siste = { rows: [['Fødselsdato', dato(f)]].concat(rows) };
  $p('paMain').textContent = maaned(r.uttak67);
  $p('paRows').innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
  $p('paSub').textContent = r.til62
    ? 'Tidligst fra ' + maaned(r.uttak62) + ' hvis opptjeningen din er høy nok, og senest fra ' + maaned(r.uttak67) + ' har du rett til alderspensjon.'
    : (r.til67 ? 'Du kan allerede ta ut pensjon hvis opptjeningen din er høy nok. Fra ' + maaned(r.uttak67) + ' har alle rett til alderspensjon.' : 'Du har nådd 67 år og har rett til alderspensjon fra folketrygden.');
  var note = '';
  if (r.forslag) note = 'Forslag, ikke vedtatt: Regjeringen foreslår at 1967-kullet må jobbe 3 måneder lenger. Da blir tidligste uttak ' + maaned(r.forslag.uttakNedre) + ', og første måned ved normert pensjonsalder blir ' + maaned(r.forslag.uttakNormert) + '. Høringsfristen er ' + FORSLAG.horingsfrist + '.';
  else if (r.forslagSenere) note = 'Forslag, ikke vedtatt: Regjeringen foreslår høyere pensjonsalder for alle født i 1967 eller senere, med ca. 1–2 måneder mer for hvert årskull etter 1967. Tallene for ditt årskull er ikke fastsatt, så kalkulatoren viser dagens regler.';
  $p('paNote').textContent = note;
}

function nullstill() {
  $p('paDag').value = '1'; $p('paMnd').value = '0'; $p('paAar').value = String(IDAG.y - 60);
  calc();
}

$p('paBeregn').addEventListener('click', function () { calc(); $p('paResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$p('paNullstill').addEventListener('click', function () { nullstill(); $p('paDag').focus(); });
document.querySelector('.pa-calc .nk-calc-inputs').addEventListener('change', calc);

resultActions({
  title: 'Pensjonsalder kalkulator',
  rows: function () { return siste ? siste.rows : [['Resultat', 'Velg fødselsdato']]; },
  note: 'Dagens regler: alderspensjon tidligst fra 62 år med høy nok opptjening (folketrygdloven § 20-2), og fra 67 år for alle. Utbetaling fra måneden etter (§ 22-12). Om du kan gå av før 67, viser Din pensjon på nav.no.',
  file: 'pensjonsalder.pdf',
});

nullstill();

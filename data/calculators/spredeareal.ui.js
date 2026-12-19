// Page code for /spredeareal-kalkulator/. Runs in one closure after lib/spredeareal.js (DYR, OMRADER, PERIODER, BEITE,
// TERSKEL, grense, melkekuP, beregn) and lib/result-actions.js (resultActions).
var $s = function (id) { return document.getElementById(id); };
var dec = function (v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/\s/g, ' '); };
var daa = function (v) { return dec(v, 1) + ' daa'; };
var kg = function (v) { return dec(v, 1) + ' kg P'; };
var num = function (id) { var v = parseFloat(String($s(id).value).replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; };
var siste = null;

function input() {
  var dyr = {};
  document.querySelectorAll('[data-dyr]').forEach(function (e) { dyr[e.getAttribute('data-dyr')] = num(e.id); });
  return { dyr: dyr, avdratt: num('saAvdratt'), annen: num('saAnnen'), levert: num('saLevert'), areal: num('saAreal'), beite: num('saBeite'), periode: $s('saPeriode').value, omrade: $s('saOmrade').value };
}

function calc() {
  var inp = input();
  var r = beregn(inp);
  siste = { inp: inp, r: r };
  var tom = r.fosfor <= 0;
  $s('saResult').classList.toggle('sa-dim', tom);
  var g = dec(r.grense, 1).replace('.', ',') + ' kg P/daa';
  $s('saGrense').textContent = g;
  $s('saHusdyr').textContent = kg(r.husdyr);
  $s('saFosfor').textContent = kg(r.fosfor);
  $s('saKap').textContent = inp.areal || inp.beite ? kg(r.kapasitet) : '–';
  $s('saPerDaa').textContent = r.perDaa === null ? '–' : dec(r.perDaa, 2) + ' kg P';
  var per = PERIODER.map(function (p) { return p.id; }).indexOf(inp.periode);
  $s('saPerioder').innerHTML = r.perioder.map(function (p, i) {
    return '<tr' + (i === per ? ' class="sa-now"' : '') + '><th scope="row">' + p.navn + '</th><td>' + dec(p.grense, 1) + ' kg</td><td>' + (tom ? '–' : daa(p.behov)) + '</td></tr>';
  }).join('');
  if (tom) {
    $s('saMain').textContent = '–';
    $s('saSub').textContent = 'Legg inn antall dyr for å se hvor mye areal du trenger.';
    $s('saVerdict').textContent = '';
    $s('saVerdict').className = 'sa-verdict';
    return r;
  }
  $s('saMain').textContent = daa(r.behovMedBeite);
  $s('saSub').textContent = 'fulldyrket jord med ' + g + (r.beiteKap > 0 && r.behovMedBeite < r.behov ? ', når ' + kg(Math.min(r.fosfor, r.beiteKap)) + ' spres på innmarksbeite' : '') + '.';
  var v = '';
  var bad = false;
  if (inp.areal || inp.beite) {
    if (r.ok) v = r.behovMedBeite <= 0 ? 'Innmarksbeitet ditt er stort nok til all gjødselen.' : 'Arealet ditt er stort nok. Du har ' + daa(r.ledig) + ' fulldyrket jord til overs.';
    else { v = 'Du mangler ' + daa(r.mangler) + ' fulldyrket spredeareal, eller må levere bort ' + kg(r.fosfor - r.kapasitet) + '.'; bad = true; }
  }
  if (r.underTerskel) v += (v ? ' ' : '') + 'Under ' + TERSKEL + ' kg P i året gjelder ikke fosforgrensene i § 20, men du skal fortsatt gjødsle etter behov.';
  $s('saVerdict').textContent = v;
  $s('saVerdict').className = 'sa-verdict' + (bad ? ' sa-bad' : '');
  return r;
}

function nullstill() {
  document.querySelectorAll('.sa-calc input').forEach(function (e) { e.value = ''; });
  $s('saOmrade').value = 'andre';
  $s('saPeriode').value = PERIODER[0].id;
  calc();
  $s('sa_melkeku').focus();
}

document.querySelectorAll('.sa-calc input').forEach(function (e) { e.addEventListener('input', calc); });
['saOmrade', 'saPeriode'].forEach(function (id) { $s(id).addEventListener('change', calc); });
$s('saBeregn').addEventListener('click', function () { calc(); $s('saResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$s('saNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Spredeareal kalkulator',
  rows: function () {
    var inp = siste.inp, r = siste.r;
    var rows = [['Fylke', OMRADER[inp.omrade]], ['År', PERIODER.filter(function (p) { return p.id === inp.periode; })[0].navn]];
    r.linjer.forEach(function (l) { rows.push([l.navn, dec(l.antall, 0) + ' x ' + dec(l.perDyr, l.perDyr < 1 ? 4 : 2) + ' = ' + kg(l.kg)]); });
    if (inp.annen) rows.push(['Fosfor fra annen gjødsel', kg(inp.annen)]);
    if (inp.levert) rows.push(['Fosfor levert til andre', kg(inp.levert)]);
    rows.push(['Fosfor totalt', kg(r.fosfor)], ['Fosforgrense', dec(r.grense, 1) + ' kg P/daa'], ['Nødvendig spredeareal', daa(r.behovMedBeite) + ' fulldyrket']);
    if (inp.beite) rows.push(['Godkjent innmarksbeite', daa(inp.beite) + ' (' + BEITE + ' kg P/daa)']);
    if (inp.areal || inp.beite) rows.push(['Ditt fulldyrkede areal', daa(inp.areal)], ['Status', r.ok ? 'Nok areal' : 'Mangler ' + daa(r.mangler)]);
    return rows;
  },
  note: 'Normtall og grenser fra gjødselbrukforskriften (FOR-2025-01-29-115) § 20 og vedlegg 1. Resultatet er veiledende.',
  file: 'spredeareal.pdf',
});

calc();

var $ = function (id) { return document.getElementById('nkb-' + id); };
var D = NK_DATA, TYPE = { '00': 'Alle boligtyper', '01': 'Eneboliger', '02': 'Småhus', '03': 'Blokkleiligheter' };
var tall = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0'); };
var kr = function (v) { return tall(v) + '\u00a0kr'; };
var pst = function (v) { return (v >= 0 ? '+' : '−') + Math.abs(v).toLocaleString('nb-NO', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '\u00a0%'; };
var siste = null;

$('region').innerHTML = D.regions.map(function (r) { return '<option value="' + r[0] + '">' + r[1] + '</option>'; }).join('');
var aar = '';
for (var y = D.first; y <= D.last; y++) aar += '<option value="' + y + '">' + y + '</option>';
$('fra').innerHTML = aar; $('til').innerHTML = aar;

function beregn() {
  var verdi = Number($('verdi').value.replace(/[^\d]/g, '')), fra = Number($('fra').value), til = Number($('til').value);
  var serie = D.index[$('region').value][$('type').value];
  var a = serie[fra - D.first], b = serie[til - D.first];
  var feil = !(verdi > 0) ? 'Skriv inn en boligverdi.' : fra > til ? 'Fra år kan ikke være etter til år.' : !a || !b ? 'SSB har ikke tall for dette valget.' : '';
  $('feil').textContent = feil;
  if (feil) { siste = null; $('main').textContent = '–'; $('rader').innerHTML = ''; return; }
  var justert = $('kpi').checked;
  var nominell = verdi * b / a;
  var vist = justert ? nominell * D.kpi[fra - D.first] / D.kpi[til - D.first] : nominell;
  $('label').textContent = justert ? 'Verdi i ' + til + ', målt i ' + fra + '-kroner' : 'Verdi i ' + til;
  $('main').textContent = kr(vist);
  var rader = [['Endring' + (justert ? ' justert for inflasjon' : ''), pst((vist / verdi - 1) * 100)], ['Endring i kroner', kr(vist - verdi)],
    ['Prisindeks ' + fra, String(a).replace('.', ',')], ['Prisindeks ' + til, String(b).replace('.', ',')]];
  $('rader').innerHTML = rader.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('');
  siste = [['Region', $('region').selectedOptions[0].textContent], ['Boligtype', TYPE[$('type').value]], ['Verdi i ' + fra, kr(verdi)], [$('label').textContent, kr(vist)]].concat(rader);
}

function nullstill() {
  $('verdi').value = tall(3000000); $('region').value = 'TOTAL'; $('type').value = '00';
  $('fra').value = '2015'; $('til').value = String(D.last); $('kpi').checked = false; beregn();
}

$('verdi').addEventListener('input', function () { var v = this.value.replace(/[^\d]/g, ''); this.value = v ? tall(Number(v)) : ''; beregn(); });
['region', 'type', 'fra', 'til', 'kpi'].forEach(function (id) { $(id).addEventListener('change', beregn); });
$('beregn').addEventListener('click', function () { beregn(); $('ut').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$('nullstill').addEventListener('click', nullstill);
$('pdf').addEventListener('click', function () {
  if (!siste) return;
  nkPdf('boligpris.pdf', [{ t: 'Boligpriskalkulator', b: 1, s: 18 }, { gap: 10 }]
    .concat(siste.map(function (r) { return { t: r[0] + ': ' + r[1].replace(/\u00a0/g, ' ').replace(/−/g, '-') }; }))
    .concat([{ gap: 10 }, { t: 'Kilde: SSB tabell 07221 og 08184. norskalkulator.com/boligpriskalkulator/', s: 9 }]));
});
nullstill();

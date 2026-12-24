var $ = function (id) { return document.getElementById('nkb-' + id); };
var D = NK_DATA, TYPE = ['Enebolig', 'Småhus', 'Blokkleilighet'];
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var siste = null;
var navn = function (a, b) { return D.omr[a][0].localeCompare(D.omr[b][0], 'nb'); };
var koder = Object.keys(D.omr);
$('fylke').innerHTML = koder.filter(function (k) { return k.length === 2; }).sort(navn).map(function (k) { return '<option value="' + k + '">' + D.omr[k][0] + '</option>'; }).join('');

function kommuner() {
  var f = $('fylke').value;
  $('kommune').innerHTML = '<option value="">Hele fylket</option>' + koder.filter(function (k) { return k.length === 4 && k.slice(0, 2) === f; }).sort(navn)
    .map(function (k) { return '<option value="' + k + '">' + D.omr[k][0] + '</option>'; }).join('');
}

function beregn() {
  var f = $('fylke').value, k = $('kommune').value, t = Number($('type').value);
  var areal = Number($('areal').value.replace(/\s/g, '').replace(',', '.'));
  var j = $('just').value.replace(/[\s%+]/g, '').replace('−', '-').replace(',', '.');
  var just = j === '' ? 0 : Number(j);
  var egen = k && D.omr[k][t + 1];
  var kode = egen ? k : f, pris = D.omr[kode][t + 1];
  var feil = !(areal >= 10 && areal <= 1000) ? 'Skriv inn et areal mellom 10 og 1000 m².' : !(just >= -50 && just <= 50) ? 'Justeringen må være mellom -50 og 50 prosent.' : !pris ? 'SSB har ikke tall for denne boligtypen her.' : '';
  $('feil').textContent = feil;
  if (feil) { siste = null; $('main').textContent = '–'; $('rader').innerHTML = ''; $('note').textContent = ''; return; }
  var grunn = pris * areal, verdi = grunn * (1 + just / 100);
  $('main').textContent = kr(verdi);
  var rader = [['Kvadratmeterpris ' + D.aar, kr(pris) + '/m²'], ['Område', D.omr[kode][0]], ['Areal', String(areal).replace('.', ',') + ' m²']];
  if (just) rader.push(['Pris × areal', kr(grunn)], ['Din justering', String(just).replace('.', ',') + ' %']);
  $('rader').innerHTML = rader.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('');
  $('note').textContent = k && !egen ? 'SSB har ikke pris for denne boligtypen i ' + D.omr[k][0] + '. Fylkestallet er brukt.' : '';
  siste = [['Boligtype', TYPE[t]]].concat(rader, [['Anslått boligverdi', kr(verdi)]]);
}

function nullstill() {
  $('fylke').value = '03'; kommuner(); $('kommune').value = '0301'; $('type').value = '2'; $('areal').value = '65'; $('just').value = ''; beregn();
}

$('fylke').addEventListener('change', function () { kommuner(); beregn(); });
['kommune', 'type'].forEach(function (id) { $(id).addEventListener('change', beregn); });
['areal', 'just'].forEach(function (id) { $(id).addEventListener('input', beregn); });
$('beregn').addEventListener('click', function () { beregn(); $('ut').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$('nullstill').addEventListener('click', nullstill);
$('pdf').addEventListener('click', function () {
  if (!siste) return;
  nkPdf('boligverdi.pdf', [{ t: 'Boligverdi: anslag', b: 1, s: 18 }, { gap: 10 }]
    .concat(siste.map(function (r) { return { t: r[0] + ': ' + r[1].replace(/\u00a0/g, ' ') }; }))
    .concat([{ gap: 10 }, { t: 'Anslag ut fra SSB tabell 14545. Ikke en takst.', s: 9 }, { t: 'norskalkulator.com/hva-er-min-bolig-verdt-kalkulator/', s: 9 }]));
});
nullstill();

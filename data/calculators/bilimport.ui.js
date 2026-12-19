// Page code for /bilimport-kalkulator/. Runs in one closure after NK_DATA (exchange-rate snapshot data/valuta.json, from
// scripts/make-valuta.mjs), lib/bilimport.js (SATSER, beregn, ...) and lib/result-actions.js (resultActions).
var $b = function (id) { return document.getElementById(id); };
var nf = function (v, d) { return Number(v).toLocaleString('nb-NO', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).replace(/\s/g, ' '); };
var kr = function (v) { return nf(Math.round(v)) + ' kr'; };
var num = function (id) { var v = parseFloat(String($b(id).value).replace(/\s/g, '').replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; };
var datoTxt = function (iso) { var p = String(iso).split('-'); return Number(p[2]) + '.' + Number(p[1]) + '.' + p[0]; };
var iDag = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
var alderTxt = function (m) { if (m === null) return ''; var a = Math.floor(m / 12), r = m % 12; return (a ? a + ' år' : '') + (a && r ? ' og ' : '') + (r || !a ? r + (r === 1 ? ' måned' : ' måneder') : ''); };
var siste = null;
var sett = function (id, belop, forklaring) { var el = $b(id); el.textContent = belop; if (forklaring) { var x = document.createElement('span'); x.className = 'bi-x'; x.textContent = forklaring; el.appendChild(x); } };

function nbKurs(k) { return k === 'NOK' ? 1 : (NK_DATA.kurser[k] ? NK_DATA.kurser[k].kurs : 0); }
function settKurs() {
  var k = $b('biValuta').value, v = nbKurs(k);
  $b('biKurs').value = k === 'NOK' ? '1' : String(v).replace('.', ',');
  visKurs();
}
function visKurs() {
  var k = $b('biValuta').value, v = num('biKurs');
  $b('biKursTxt').textContent = k === 'NOK' ? 'Kjøpesummen er i norske kroner.' : '1 ' + k + ' = ' + v.toLocaleString('nb-NO', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + ' kr' + (v === nbKurs(k) ? ' (Norges Bank ' + datoTxt(NK_DATA.dato) + ')' : ' (din kurs)');
}

function calc() {
  var el = document.querySelector('input[name="biDrivstoff"]:checked').value === 'el';
  $b('biCo2Felt').hidden = el; $b('biCo2Help').hidden = el;
  var inn = { pris: num('biPris') * num('biKurs'), frakt: num('biFrakt'), drivstoff: el ? 'el' : 'fossil', egenvekt: num('biVekt'), co2: num('biCo2'), metode: $b('biMetode').value, forste: $b('biForste').value, reg: $b('biReg').value || iDag(), andre: num('biAndre') };
  var r = beregn(inn);
  siste = { inn: inn, r: r, valuta: $b('biValuta').value, belop: num('biPris') };
  $b('biMain').textContent = kr(r.total);
  $b('biSub').textContent = 'Avgifter ' + kr(r.avgifter) + ' med satsene for ' + r.aar + (r.alderMnd !== null ? '. Bilen er ' + alderTxt(r.alderMnd) + ' gammel og får ' + r.fradragPst + ' % bruksfradrag.' : '.');
  $b('biPrisNok').textContent = kr(inn.pris);
  $b('biFraktNok').textContent = kr(inn.frakt);
  $b('biMva').textContent = kr(r.mva) + (r.el ? ' (av ' + kr(r.mvaGrunnlag) + ')' : '');
  $b('biEng').textContent = kr(r.engangsavgift);
  $b('biVrak').textContent = kr(r.vrakpant);
  $b('biAndreNok').textContent = kr(r.andre);
  $b('biAvg').textContent = kr(r.avgifter);
  sett('biDVekt', kr(r.vekt), nf(Math.max(0, inn.egenvekt - 500)) + ' kg × ' + nf(r.satser.vekt, 2) + ' kr');
  if (r.el) sett('biDFossil', 'Ikke for elbil'); else sett('biDFossil', kr(r.fossilVekt), nf(Math.max(0, inn.egenvekt - 1200)) + ' kg × ' + nf(r.satser.fossilVekt) + ' kr');
  if (r.el) sett('biDCo2', 'Ikke for elbil'); else sett('biDCo2', kr(r.co2Del), nf(r.co2, r.co2 % 1 ? 1 : 0) + ' g/km, ' + r.co2Regel);
  $b('biDBrutto').textContent = kr(r.brutto);
  sett('biDFradrag', '−' + kr(r.fradrag), r.fradragPst + ' % av ' + kr(r.brutto));
  var note = [];
  var regAar = Number((inn.reg || '').slice(0, 4));
  if (regAar && regAar !== r.aar) note.push('Satsene for ' + regAar + ' er ikke vedtatt ennå, så kalkulatoren bruker satsene for ' + r.aar + '.');
  if (r.el) note.push('Elbil: merverdiavgift bare av det som er over ' + kr(r.satser.elGrense) + ' (kjøpesum, frakt og forsikring). Elbiler betaler bare vektdelen av engangsavgiften.');
  if (!r.el && inn.metode === 'ukjent') note.push('Uten CO₂-verdi regner Skatteetaten utslippet som egenvekt delt på 10: ' + nf(r.co2, 1) + ' g/km.');
  if (inn.forste && inn.reg && inn.forste >= inn.reg) note.push('Første registrering må være før registreringen i Norge for å gi bruksfradrag.');
  $b('biNote').textContent = note.join(' ');
}

function nullstill() {
  $b('biPris').value = '15000'; $b('biValuta').value = 'EUR'; $b('biFrakt').value = '8000';
  document.querySelector('input[name="biDrivstoff"][value="fossil"]').checked = true;
  $b('biVekt').value = '1300'; $b('biCo2').value = '130'; $b('biMetode').value = 'wltp';
  $b('biForste').value = '2021-06-15'; $b('biReg').value = iDag(); $b('biAndre').value = '';
  $b('biMer').open = false;
  settKurs(); calc();
  $b('biPris').focus();
}

$b('biReg').value = iDag();
settKurs();
['biPris', 'biFrakt', 'biVekt', 'biCo2', 'biAndre', 'biForste', 'biReg'].forEach(function (id) { $b(id).addEventListener('input', calc); });
$b('biKurs').addEventListener('input', function () { visKurs(); calc(); });
$b('biValuta').addEventListener('change', function () { settKurs(); calc(); });
$b('biMetode').addEventListener('change', calc);
document.querySelectorAll('input[name="biDrivstoff"]').forEach(function (r) { r.addEventListener('change', calc); });
$b('biBeregn').addEventListener('click', function () { calc(); $b('biResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$b('biNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Bilimport kalkulator',
  rows: function () {
    var s = siste, r = s.r, i = s.inn;
    var rows = [['Kjøpesum', (s.valuta === 'NOK' ? '' : nf(s.belop) + ' ' + s.valuta + ' = ') + kr(i.pris)], ['Frakt og forsikring', kr(i.frakt)],
      ['Drivstoff', r.el ? 'Elbil' : 'Bensin, diesel eller hybrid'], ['Egenvekt', nf(i.egenvekt) + ' kg']];
    if (!r.el) rows.push(['CO2 brukt i beregningen', nf(r.co2, r.co2 % 1 ? 1 : 0) + ' g/km (' + r.co2Regel + ')']);
    rows.push(['Bruksfradrag', r.fradragPst + ' %' + (r.alderMnd !== null ? ' (' + alderTxt(r.alderMnd) + ')' : '')],
      ['Merverdiavgift', kr(r.mva)], ['Engangsavgift', kr(r.engangsavgift)], ['Vrakpantavgift', kr(r.vrakpant)]);
    if (r.andre) rows.push(['Andre kostnader', kr(r.andre)]);
    rows.push(['Avgifter til sammen', kr(r.avgifter)], ['Totalt', kr(r.total)], ['Satser', String(r.aar)]);
    return rows;
  },
  note: 'Anslag. Kilder: Stortingets vedtak om engangsavgift, Tolletaten og Skatteetaten. Skatteetaten fastsetter avgiften.',
  file: 'bilimport.pdf',
});

calc();

// Page code for /protein-kalkulator/. Runs in one closure after lib/protein.js (AKTIVITET, TILLEGG, beregn, ...) and
// lib/result-actions.js (resultActions).
var $p = function (id) { return document.getElementById(id); };
var nf = function (v, d) { return Number(v).toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: d === undefined ? 0 : d }).replace(/\s/g, '\u00a0'); };
var num = function (id) { var v = parseFloat(String($p(id).value).replace(/\s/g, '').replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; };
var kjonn = function () { return document.querySelector('input[name="pkKjonn"]:checked').value; };
var gram = function (min, max) { return max === null || Math.round(max) === Math.round(min) ? nf(Math.round(min)) + '\u00a0g' : nf(Math.round(min)) + '–' + nf(Math.round(max)) + '\u00a0g'; };
var gkg = function (min, max) { return max === null ? 'minst ' + nf(min, 2) + '\u00a0g' : max === min ? nf(min, 2) + '\u00a0g' : nf(min, 2) + '–' + nf(max, 2) + '\u00a0g'; };
var siste = null;

function calc() {
  var k = kjonn();
  $p('pkTilstandFelt').hidden = k !== 'kvinne';
  var inn = { vekt: num('pkVekt'), alder: Math.round(num('pkAlder')) || 1, kjonn: k, aktivitet: $p('pkAktivitet').value, tilstand: k === 'kvinne' ? $p('pkTilstand').value : 'nei', maltider: num('pkMaltider'), kcal: num('pkKcal') };
  var r = beregn(inn);
  siste = { inn: inn, r: r };
  $p('pkMain').textContent = (r.max === null ? 'Minst ' : '') + gram(r.min, r.max);
  $p('pkSub').textContent = 'For ' + nf(inn.vekt, 1) + ' kg kroppsvekt: ' + gkg(r.gkgMin, r.gkgMax) + ' protein per kg per dag' + (r.tillegg ? ', pluss ' + r.tillegg + ' g' : '') + '.';
  $p('pkGkg').textContent = gkg(r.gkgMin, r.gkgMax);
  $p('pkGrunnlag').textContent = r.grunnlag + ' (' + r.kilde + ')';
  $p('pkTillegg').textContent = r.tillegg ? '+' + r.tillegg + '\u00a0g per dag' : 'Ingen';
  $p('pkMaltid').textContent = gram(r.perMaltid[0], r.max === null ? null : r.perMaltid[1]) + ' (' + r.maltider + ' måltider)';
  $p('pkE').textContent = r.e ? gram(r.e.min, r.e.max) + ' av ' + nf(inn.kcal) + '\u00a0kcal' : 'Legg inn kalorier';
  var note = [];
  if (inn.alder < 18) note.push('For barn og unge er anbefalingen per kilo litt annerledes enn for voksne' + (r.kilde === 'Olympiatoppen' ? '. 2,0 g/kg er Olympiatoppens tall for unge utøvere i vekst.' : '.'));
  if (inn.alder >= ELDRE.fra && r.grunnlag === 'Eldre over 70 år') note.push('NNR2023 anbefaler 1,2–1,5 g per kg for eldre for å bevare muskler og fysisk funksjon.');
  if (r.e && r.e.min > r.min && r.max !== null && r.e.min > r.max) note.push('Med så mange kalorier gir 10 % av energien mer protein enn behovet per kilo.');
  $p('pkNote').textContent = note.join(' ');
}

function nullstill() {
  $p('pkVekt').value = '70'; $p('pkAlder').value = '35';
  document.querySelector('input[name="pkKjonn"][value="kvinne"]').checked = true;
  $p('pkAktivitet').value = 'mosjon'; $p('pkTilstand').value = 'nei'; $p('pkMaltider').value = '4'; $p('pkKcal').value = '';
  $p('pkMer').open = false;
  calc();
  $p('pkVekt').focus();
}

['pkVekt', 'pkAlder', 'pkKcal'].forEach(function (id) { $p(id).addEventListener('input', calc); });
['pkAktivitet', 'pkTilstand', 'pkMaltider'].forEach(function (id) { $p(id).addEventListener('change', calc); });
document.querySelectorAll('input[name="pkKjonn"]').forEach(function (r) { r.addEventListener('change', calc); });
$p('pkBeregn').addEventListener('click', function () { calc(); $p('pkResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$p('pkNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Protein kalkulator',
  rows: function () {
    var s = siste, r = s.r, i = s.inn;
    var rows = [['Vekt', nf(i.vekt, 1) + ' kg'], ['Alder', i.alder + ' år'], ['Kjønn', i.kjonn === 'mann' ? 'Mann' : 'Kvinne'], ['Trening', AKTIVITET[i.aktivitet].navn]];
    if (r.tillegg) rows.push(['Gravid/ammer', TILLEGG[i.tilstand].navn + ' (+' + r.tillegg + ' g)']);
    rows.push(['Protein per dag', (r.max === null ? 'minst ' : '') + gram(r.min, r.max)], ['Per kg kroppsvekt', gkg(r.gkgMin, r.gkgMax)],
      ['Grunnlag', r.grunnlag + ' (' + r.kilde + ')'], ['Per måltid', gram(r.perMaltid[0], r.max === null ? null : r.perMaltid[1]) + ' (' + r.maltider + ' måltider)']);
    if (r.e) rows.push(['10-20 % av ' + nf(i.kcal) + ' kcal', gram(r.e.min, r.e.max)]);
    return rows;
  },
  note: 'Kilder: Nordiske næringsstoffanbefalinger 2023 (NNR2023) og Olympiatoppen.',
  file: 'protein.pdf',
});

calc();

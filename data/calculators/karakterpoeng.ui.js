// Page code for /karakterpoeng-kalkulator/. Runs in one closure after lib/karakterpoeng.js (REALFAG, SPRAK, REGLER,
// snitt, beregn, ...) and lib/result-actions.js (resultActions).
var $k = function (id) { return document.getElementById(id); };
var nf = function (v, d) { return Number(v).toLocaleString('nb-NO', { minimumFractionDigits: d === undefined ? 0 : d, maximumFractionDigits: d === undefined ? 2 : d }).replace(/\s/g, '\u00a0'); };
var tall = function (id) { var v = parseFloat(String($k(id).value).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
var radio = function (n) { return document.querySelector('input[name="' + n + '"]:checked').value; };
var STD = { kpK6: '3', kpK5: '10', kpK4: '8', kpK3: '2', kpK2: '0', kpSnitt: '4,61', kpFodt: '2008' };
var siste = null;

$k('kpFag').innerHTML = REALFAG.map(function (f) {
  return '<label class="kp-check" data-fag="' + f[0] + '"><input type="checkbox" value="' + f[0] + '"> <span>' + f[1] + ' <span class="kp-p"></span></span></label>';
}).join('');
['kpSprak1', 'kpSprak2'].forEach(function (id) {
  $k(id).innerHTML = Object.keys(SPRAK).map(function (k) { return '<option value="' + k + '">' + SPRAK[k].navn + (SPRAK[k].p ? ' (' + nf(SPRAK[k].p) + ' p)' : '') + '</option>'; }).join('');
});

function lesInn() {
  var aar = Number(radio('kpAar')), modus = radio('kpModus');
  var s = modus === 'snitt' ? { snitt: Math.round(Math.min(6, Math.max(0, tall('kpSnitt'))) * 100) / 100, n: 0 } : snitt({ 6: tall('kpK6'), 5: tall('kpK5'), 4: tall('kpK4'), 3: tall('kpK3'), 2: tall('kpK2') });
  var fag = Array.prototype.map.call(document.querySelectorAll('#kpFag input:checked'), function (c) { return c.value; });
  return { aar: aar, modus: modus, n: s.n, snitt: s.snitt, fag: fag, sprak1: $k('kpSprak1').value, sprak2: $k('kpSprak2').value, kjonn: Number($k('kpKjonn').value),
    fodt: Math.round(tall('kpFodt')) || null, forstegang: $k('kpForstegang').checked, militaer: $k('kpMilitaer').checked, folkehogskole: $k('kpFolke').checked,
    utdanning: $k('kpUtd').value, samisk: $k('kpSamisk').checked };
}

function calc() {
  var inn = lesInn(), R = REGLER[inn.aar];
  $k('kpAntallFelt').hidden = inn.modus !== 'antall';
  $k('kpSnittFelt').hidden = inn.modus !== 'snitt';
  $k('kpSprakFelt').hidden = !R.sprak;
  $k('kpFolkeFelt').hidden = !R.utdanning;
  $k('kpUtdFelt').hidden = !R.utdanning;
  $k('kpKjonnFelt').hidden = !R.kjonn;
  $k('kpSamiskFelt').hidden = !R.samisk;
  $k('kpRSamiskRad').hidden = !R.samisk;
  REALFAG.forEach(function (f) {
    var el = document.querySelector('[data-fag="' + f[0] + '"]');
    el.hidden = f[3] === 'nat' && !R.naturbruk;
    el.querySelector('.kp-p').textContent = '(' + nf(f[2] * R.faktor) + ' p)';
  });
  $k('kpRealfagHjelp').textContent = R.sprak
    ? 'Maks 4 realfag- og språkpoeng til sammen, og maks 1,5 for samme fag eller fag som overlapper (for eksempel S1 + S2 + R2) og for samme språk.'
    : 'Fra 2028 halveres realfagspoengene (maks 2 til sammen), og språkpoeng og naturbruk fjernes. Taket for overlappende fag er her halvert til 0,75.';

  var r = beregn(inn);
  siste = { inn: inn, r: r };
  var p = function (v) { return nf(v); };
  var feil = inn.modus === 'antall' && !inn.n;
  $k('kpFgv').textContent = feil ? '–' : r.fgv ? p(r.skolepoeng) : 'Ikke aktuell';
  $k('kpFgvCelle').classList.toggle('kp-av', !r.fgv);
  $k('kpOrd').textContent = feil ? '–' : p(r.konkurransepoeng);
  $k('kpSub').textContent = feil ? 'Skriv inn minst én karakter.'
    : r.fgv ? 'Du konkurrerer i begge kvotene. I kvoten for førstegangsvitnemål teller bare skolepoeng; i ordinær kvote teller konkurransepoeng.'
    : 'Du konkurrerer i ordinær kvote med konkurransepoeng' + (inn.fodt && r.alderAar > R.fgvAlder ? ' (over ' + R.fgvAlder + ' år i ' + R.aar + ').' : '.');
  $k('kpRSnitt').textContent = inn.snitt ? nf(inn.snitt, 2) + (inn.n ? ' (' + inn.n + ' karakterer)' : '') : '–';
  $k('kpRKar').textContent = p(r.karakterpoeng);
  $k('kpRReal').textContent = p(r.realfagSprak) + (r.realfagAvkortet ? ' (maks ' + R.realfagMaks + ')' : '');
  $k('kpRKjonn').textContent = R.kjonn ? p(r.kjonn) : 'Fjernet';
  $k('kpRSamisk').textContent = p(r.samisk);
  $k('kpRSkole').textContent = p(r.skolepoeng);
  $k('kpRAlder').textContent = R.alder ? p(r.alder) + (r.alderAar !== null ? ' (' + r.alderAar + ' år i ' + R.aar + ')' : '') : 'Fjernet';
  $k('kpRTillegg').textContent = p(r.tilleggspoeng) + (r.tilleggAvkortet ? ' (maks ' + R.tilleggMaks + ')' : '');
  $k('kpRKonk').textContent = p(r.konkurransepoeng);
  $k('kpRealfagSum').textContent = r.realfagSprak ? '· ' + p(r.realfagSprak) + ' p' : '';
  var tl = r.tilleggspoeng + r.kjonn + r.samisk;
  $k('kpTilleggSum').textContent = tl ? '· ' + p(tl) + ' p' : '';

  var note = [];
  if (inn.modus === 'snitt' && tall('kpSnitt') > 6) note.push('Snittet kan ikke være høyere enn 6.');
  if (!inn.forstegang) note.push('Uten førstegangsvitnemål (for eksempel hvis du har forbedret karakterer eller tatt fag etter vg3) konkurrerer du bare i ordinær kvote, der forbedrede karakterer erstatter de gamle.');
  if (inn.aar === 2028) note.push('Fra 2028 fjernes alders-, språk- og kjønnspoeng og poeng for folkehøgskole og utdanning. Kvoten for førstegangsvitnemål gjelder til og med 23 år og får 65 % av plassene.');
  $k('kpNote').textContent = note.join(' ');
}

function nullstill() {
  Object.keys(STD).forEach(function (id) { $k(id).value = STD[id]; });
  document.querySelector('input[name="kpAar"][value="2027"]').checked = true;
  document.querySelector('input[name="kpModus"][value="antall"]').checked = true;
  document.querySelectorAll('.kp-calc input[type="checkbox"]').forEach(function (c) { c.checked = false; });
  $k('kpForstegang').checked = true;
  $k('kpSprak1').value = 'ingen'; $k('kpSprak2').value = 'ingen'; $k('kpKjonn').value = '0'; $k('kpUtd').value = 'ingen';
  $k('kpRealfagBoks').open = false; $k('kpTilleggBoks').open = false;
  calc();
  $k('kpK6').focus();
}

document.querySelector('.kp-calc').addEventListener('input', function (e) { if (e.target.closest('.nk-calc-inputs')) calc(); });
document.querySelector('.kp-calc').addEventListener('change', function (e) { if (e.target.closest('.nk-calc-inputs')) calc(); });
$k('kpBeregn').addEventListener('click', function () { calc(); $k('kpResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$k('kpNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Karakterpoeng kalkulator',
  rows: function () {
    var i = siste.inn, r = siste.r, p = function (v) { return nf(v); };
    var navn = {}; REALFAG.forEach(function (f) { navn[f[0]] = f[1]; });
    var rows = [['Opptak', String(i.aar)], ['Karaktersnitt', nf(i.snitt, 2) + (i.n ? ' (' + i.n + ' karakterer)' : '')]];
    if (i.fag.length) rows.push(['Realfag', i.fag.map(function (f) { return navn[f]; }).join(', ')]);
    rows.push(['Karakterpoeng', p(r.karakterpoeng)], ['Realfag- og språkpoeng', p(r.realfagSprak)]);
    if (r.kjonn) rows.push(['Kjønnspoeng', p(r.kjonn)]);
    if (r.samisk) rows.push(['Samisk førstespråk', p(r.samisk)]);
    rows.push(['Skolepoeng', p(r.skolepoeng)], ['Alderspoeng', p(r.alder)], ['Tilleggspoeng', p(r.tilleggspoeng)], ['Konkurransepoeng', p(r.konkurransepoeng)],
      ['Førstegangsvitnemål', r.fgv ? p(r.skolepoeng) : 'Ikke aktuell'], ['Ordinær kvote', p(r.konkurransepoeng)]);
    return rows;
  },
  note: 'Kilder: Opptaksforskriften (FOR-2025-09-11-1850), forskrift om opptak til høgare utdanning (FOR-2017-01-06-13) og Samordna opptak. Endelig poengsum får du fra Samordna opptak.',
  file: 'karakterpoeng.pdf',
});

calc();

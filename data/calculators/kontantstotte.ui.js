// Page code for /kontantstotte-kalkulator/. Runs in one closure after lib/kontantstotte.js (FULL, TRINN, beregn, ...)
// and lib/result-actions.js (resultActions).
var $k = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
var idag = new Date();
var AAR_NA = idag.getFullYear();
var navn = function (m) { return MND[m % 12] + ' ' + Math.floor(m / 12); };
var siste = null;

var opt = function (list, val) { return list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === val ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); };
var mndOpt = MND.map(function (n, i) { return [String(i), n]; });
var aarListe = function (fra, til) { var l = []; for (var y = fra; y <= til; y++) l.push([String(y), String(y)]); return l; };
$k('ksFodtMnd').innerHTML = opt(mndOpt);
$k('ksFodtAar').innerHTML = opt(aarListe(AAR_NA - 3, AAR_NA + 1));
$k('ksStartMnd').innerHTML = opt(mndOpt);
$k('ksStartAar').innerHTML = opt(aarListe(AAR_NA - 1, AAR_NA + 3));
$k('ksTimer').innerHTML = opt(TRINN.map(function (t) { return [t.id, t.navn + (t.andel ? ' (' + t.andel + ' %)' : ' (ingen støtte)')]; }));

var mndVerdi = function (m, a) { return Number($k(a).value) * 12 + Number($k(m).value); };

function vis(rows) {
  $k('ksRows').innerHTML = rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('');
}

function calc() {
  var startJa = $k('ksStartJa').checked;
  $k('ksStartFelt').hidden = !startJa;
  var fodt = mndVerdi('ksFodtMnd', 'ksFodtAar');
  var inn = { fodt: fodt, timer: $k('ksTimer').value, delt: $k('ksDelt').checked, start: startJa ? mndVerdi('ksStartMnd', 'ksStartAar') : null };
  var r = beregn(inn);
  var rows = [
    ['Andel av full støtte', r.andel + ' %' + (inn.delt ? ', delt 50/50' : '')],
    ['Per måned', kr(r.perMnd)],
  ];
  if (r.antall) {
    rows.push(['Første måned', navn(r.forste)]);
    rows.push(['Siste måned', navn(r.siste)]);
  }
  rows.push(['Antall måneder', String(r.antall)]);
  rows.push(['Kontantstøtte i alt', kr(r.total)]);
  siste = { rows: [['Barnet er født', navn(fodt)], ['Barnehage per uke', trinn(inn.timer).navn]].concat(rows) };
  $k('ksMain').textContent = kr(r.antall ? r.perMnd : 0);
  vis(rows);
  var note = [];
  if (r.andel === 0) {
    $k('ksSub').textContent = 'Med 33 timer eller mer i uken gis det ikke kontantstøtte.';
  } else if (!r.antall) {
    $k('ksSub').textContent = 'Barnet begynner i barnehage før det fyller 13 måneder, så det blir ingen kontantstøtte.';
  } else {
    $k('ksSub').textContent = 'Fra ' + navn(r.forste) + ' til ' + navn(r.siste) + ': ' + r.antall + (r.antall === 1 ? ' måned' : ' måneder') + ', ' + kr(r.total) + ' i alt.';
    if (r.antall < MAKS_MND && startJa) note.push('Støtten stopper måneden før barnet begynner på fulltid i barnehagen.');
    note.push('Du kan søke fra måneden barnet fyller ett år (' + navn(fodt + 12) + '). Nav etterbetaler for høyst 3 måneder før måneden du søker.');
  }
  $k('ksNote').textContent = note.join(' ');
}

function nullstill() {
  var f = AAR_NA * 12 + idag.getMonth() - 12; // a child born a year ago
  $k('ksFodtMnd').value = String(((f % 12) + 12) % 12); $k('ksFodtAar').value = String(Math.floor(f / 12));
  $k('ksTimer').value = 'ingen';
  $k('ksStartJa').checked = false; $k('ksDelt').checked = false;
  var s = (AAR_NA + (idag.getMonth() >= 7 ? 1 : 0)) * 12 + 7; // next August
  $k('ksStartMnd').value = '7'; $k('ksStartAar').value = String(Math.floor(s / 12));
  calc();
}

document.querySelector('.ks-calc .nk-calc-inputs').addEventListener('change', calc);
$k('ksBeregn').addEventListener('click', function () { calc(); $k('ksResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$k('ksNullstill').addEventListener('click', function () { nullstill(); $k('ksFodtMnd').focus(); });

resultActions({
  title: 'Kontantstøtte kalkulator',
  rows: function () { return siste ? siste.rows : [['Resultat', 'Velg fødselsmåned']]; },
  note: 'Sats fra Nav: ' + FULL.toLocaleString('nb-NO') + ' kr per måned per barn (fra ' + SATS_FRA + '). Kontantstøtte gis fra måneden barnet fyller 13 måneder til og med måneden det fyller 19 måneder.',
  file: 'kontantstotte.pdf',
});

nullstill();

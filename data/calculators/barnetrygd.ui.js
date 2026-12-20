// Page code for /barnetrygd-kalkulator/. Runs in one closure after lib/barnetrygd.js (SATS, beregn, ...) and
// lib/result-actions.js (resultActions).
var $b = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
var idag = new Date();
var NAA = idag.getFullYear() * 12 + idag.getMonth();
var MAKS = 10;
var STD = [[idag.getFullYear() - 6, 2], [idag.getFullYear() - 2, 7]];
var siste = null, nr = 0;

function rad(aar, m, delt) {
  nr += 1;
  var id = 'btB' + nr;
  var aarOpt = '';
  for (var y = idag.getFullYear(); y >= idag.getFullYear() - 18; y--) aarOpt += '<option value="' + y + '"' + (y === aar ? ' selected' : '') + '>' + y + '</option>';
  var mndOpt = MND.map(function (n, i) { return '<option value="' + i + '"' + (i === m ? ' selected' : '') + '>' + n + '</option>'; }).join('');
  var d = document.createElement('div');
  d.className = 'bt-rad';
  d.innerHTML = '<span class="bt-nr"></span>' +
    '<select class="bt-mnd" aria-label="Fødselsmåned" id="' + id + 'm">' + mndOpt + '</select>' +
    '<select class="bt-aar" aria-label="Fødselsår" id="' + id + 'a">' + aarOpt + '</select>' +
    '<label class="bt-delt"><input type="checkbox"' + (delt ? ' checked' : '') + '> delt bosted</label>' +
    '<button type="button" class="bt-fjern" aria-label="Fjern barn">×</button>';
  $b('btBarnListe').appendChild(d);
}

function nummerer() {
  var rader = $b('btBarnListe').querySelectorAll('.bt-rad');
  rader.forEach(function (r, i) { r.querySelector('.bt-nr').textContent = 'Barn ' + (i + 1); r.querySelector('.bt-fjern').hidden = rader.length === 1; });
  $b('btLeggTil').hidden = rader.length >= MAKS;
}

function lesBarn() {
  return Array.prototype.map.call($b('btBarnListe').querySelectorAll('.bt-rad'), function (r) {
    return { aar: Number(r.querySelector('.bt-aar').value), mnd: Number(r.querySelector('.bt-mnd').value), delt: r.querySelector('.bt-delt input').checked };
  });
}

function calc() {
  nummerer();
  var alene = $b('btAlene').checked;
  $b('btSmabarnFelt').hidden = !alene;
  var inn = { barn: lesBarn(), naa: NAA, finnmark: $b('btFinnmark').checked, alene: alene, smabarnOk: $b('btSmabarn').checked };
  var r = beregn(inn);
  siste = { inn: inn, r: r };
  $b('btMain').textContent = kr(r.perMnd);
  $b('btSub').textContent = r.antallAktive
    ? 'For ' + r.antallAktive + (r.antallAktive === 1 ? ' barn' : ' barn') + ' i ' + MND[idag.getMonth()] + ' ' + idag.getFullYear() + '. Ordinær sats: ' + kr(SATS.ordinar) + ' per barn per måned.'
    : 'Ingen av barna får barnetrygd denne måneden.';
  $b('btROrd').textContent = kr(r.ordinar);
  $b('btRFin').textContent = inn.finnmark ? kr(r.finnmark) : 'Ikke aktuelt';
  $b('btRUtv').textContent = alene ? kr(r.utvidet) + (r.utvidetDelt ? ' (delt)' : '') : 'Ikke aktuelt';
  $b('btRSma').textContent = alene && inn.smabarnOk ? (r.smaabarn ? kr(r.smabarnstillegg) : 'Ingen barn under 3 år') : 'Ikke aktuelt';
  $b('btRAar').textContent = kr(r.perAar);
  $b('btRTot').textContent = kr(r.totaltOrdinar);
  $b('btPerBarn').innerHTML = '<p class="bt-perbarn-tittel">Per barn</p><ul>' + r.barn.map(function (b, i) {
    var t = 'Barn ' + (i + 1) + ': ';
    if (b.aar * 12 + b.mnd >= NAA) t += 'barnetrygd fra måneden etter fødselen';
    else if (!b.aktiv) t += 'har fylt 18, ingen barnetrygd';
    else t += b.alder + ' år, ' + kr(b.perMnd) + ' per måned, ' + b.igjen + ' måneder igjen (' + kr(b.totalt) + ')';
    return '<li>' + t + '</li>';
  }).join('') + '</ul>';
  var note = [];
  if (alene && r.utvidetDelt) note.push('Utvidet barnetrygd halveres når alle barna har delt fast bosted.');
  if (alene) note.push('Du kan bare få én utvidet barnetrygd, uansett hvor mange barn du bor sammen med. Den må du søke om.');
  $b('btNote').textContent = note.join(' ');
}

function nullstill() {
  $b('btBarnListe').innerHTML = '';
  STD.forEach(function (s) { rad(s[0], s[1], false); });
  $b('btAlene').checked = false; $b('btSmabarn').checked = false; $b('btFinnmark').checked = false;
  calc();
}

$b('btLeggTil').addEventListener('click', function () { rad(idag.getFullYear(), idag.getMonth() > 0 ? idag.getMonth() - 1 : 0, false); calc(); var s = $b('btBarnListe').querySelectorAll('.bt-mnd'); s[s.length - 1].focus(); });
$b('btBarnListe').addEventListener('click', function (e) { var f = e.target.closest('.bt-fjern'); if (f) { f.closest('.bt-rad').remove(); calc(); $b('btLeggTil').focus(); } });
document.querySelector('.bt-calc .nk-calc-inputs').addEventListener('change', calc);
$b('btBeregn').addEventListener('click', function () { calc(); $b('btResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$b('btNullstill').addEventListener('click', function () { nullstill(); $b('btBarnListe').querySelector('select').focus(); });

resultActions({
  title: 'Barnetrygd kalkulator',
  rows: function () {
    var i = siste.inn, r = siste.r;
    var rows = r.barn.map(function (b, n) { return ['Barn ' + (n + 1), MND[b.mnd] + ' ' + b.aar + (b.delt ? ', delt' : '') + (b.aktiv ? ': ' + kr(b.perMnd) + '/mnd' : '')]; });
    rows.push(['Ordinær barnetrygd', kr(r.ordinar)]);
    if (i.finnmark) rows.push(['Finnmark- og Svalbardtillegg', kr(r.finnmark)]);
    if (i.alene) rows.push(['Utvidet barnetrygd', kr(r.utvidet)]);
    if (r.smabarnstillegg) rows.push(['Småbarnstillegg', kr(r.smabarnstillegg)]);
    rows.push(['Per måned', kr(r.perMnd)], ['Per år', kr(r.perAar)], ['Igjen til barna er 18 år', kr(r.totaltOrdinar)]);
    return rows;
  },
  note: 'Satser fra Nav, gjeldende fra 1. februar 2026. Barnetrygd er skattefri. Nav avgjør hva du får utbetalt.',
  file: 'barnetrygd.pdf',
});

nullstill();

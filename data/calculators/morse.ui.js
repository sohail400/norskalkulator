// Page code for /morsekode/. Runs in one closure after lib/morse.js (tilMorse, fraMorse, signaler) and
// lib/result-actions.js (resultActions).
var $m = function (id) { return document.getElementById(id); };
var siste = null, lyd = null, ventet = null;

function stopp() {
  if (lyd) { lyd.close(); lyd = null; }
  clearTimeout(ventet);
  $m('mkSpill').textContent = 'Spill av lyd';
}

function calc() {
  stopp();
  var til = $m('mkRetning').value === 'til', inn = $m('mkInn').value;
  var r = til ? tilMorse(inn) : fraMorse(inn);
  var ut = til ? r.kode : r.tekst;
  $m('mkLabel').textContent = til ? 'Morsekode' : 'Tekst';
  $m('mkInnLabel').textContent = til ? 'Skriv tekst' : 'Skriv morsekode (. og -, mellomrom mellom tegn, / mellom ord)';
  $m('mkUt').textContent = ut || '–';
  $m('mkNote').textContent = r.ukjent.length ? (til ? 'Disse tegnene har ingen morsekode og er utelatt: ' : 'Ukjente koder (vist som ?): ') + r.ukjent.join(' ') : '';
  siste = ut ? { tekst: til ? inn.trim().replace(/\s+/g, ' ') : ut, kode: til ? ut : inn.trim().replace(/\s+/g, ' ') } : null;
}

function spill() {
  if (lyd) return stopp();
  if (!siste) return;
  var Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) { $m('mkNote').textContent = 'Nettleseren støtter ikke lyd.'; return; }
  var enhet = Number($m('mkFart').value) / 1000;
  var kode = $m('mkRetning').value === 'til' ? $m('mkUt').textContent : tilMorse(siste.tekst).kode;
  var s = signaler(kode);
  lyd = new Ctx();
  var osc = lyd.createOscillator(), vol = lyd.createGain(), start = lyd.currentTime + 0.05;
  osc.frequency.value = 600;
  vol.gain.setValueAtTime(0, lyd.currentTime);
  s.toner.forEach(function (x) {
    var a = start + x[0] * enhet, b = a + x[1] * enhet;
    vol.gain.setValueAtTime(0, a); vol.gain.linearRampToValueAtTime(0.25, a + 0.005);
    vol.gain.setValueAtTime(0.25, b - 0.005); vol.gain.linearRampToValueAtTime(0, b);
  });
  osc.connect(vol); vol.connect(lyd.destination); osc.start(); osc.stop(start + s.lengde * enhet);
  $m('mkSpill').textContent = 'Stopp lyd';
  ventet = setTimeout(stopp, (s.lengde * enhet + 0.2) * 1000);
}

// PDF rows are one line each: cut long texts into lines
function linjer(navn, s) {
  var ut = [], rest = s;
  while (rest && ut.length < 10) {
    var i = rest.length > 42 ? rest.lastIndexOf(' ', 42) : rest.length;
    if (i < 1) i = 42;
    ut.push([ut.length ? '' : navn, rest.slice(0, i)]);
    rest = rest.slice(i).trim();
  }
  if (rest) ut.push(['', '... (kuttet)']);
  return ut;
}

function nullstill() { $m('mkRetning').value = 'til'; $m('mkInn').value = 'SOS'; calc(); }

$m('mkRetning').addEventListener('change', function () {
  if (siste) $m('mkInn').value = $m('mkRetning').value === 'til' ? siste.tekst : siste.kode;
  calc();
});
$m('mkInn').addEventListener('input', calc);
$m('mkBeregn').addEventListener('click', function () { calc(); $m('mkResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$m('mkNullstill').addEventListener('click', function () { nullstill(); $m('mkInn').value = ''; calc(); $m('mkInn').focus(); });
$m('mkSpill').addEventListener('click', spill);

resultActions({
  title: 'Morsekode oversetter',
  rows: function () { return siste ? linjer('Tekst', siste.tekst).concat(linjer('Morsekode', siste.kode)) : [['Resultat', 'Skriv inn en tekst']]; },
  note: 'Internasjonal morsekode (ITU-R M.1677-1) med norske tegn.',
  file: 'morsekode.pdf',
});

nullstill();

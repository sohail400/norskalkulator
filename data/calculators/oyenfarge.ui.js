// Page code for /oyenfarge-kalkulator/. Runs in one closure after lib/oyenfarge.js (FARGER, NAVN, farge, prior,
// betinget, barn, fargefordeling, beregn) and lib/result-actions.js (resultActions).
var $o = function (id) { return document.getElementById(id); };
var BESTE = ['ofMorMor', 'ofMorFar', 'ofFarMor', 'ofFarFar'];
var VALG = [['ukjent', 'Vet ikke'], ['brun', 'Brune'], ['gronn', 'Grønne'], ['bla', 'Blå']];
var prosent = function (v) { var p = v * 100; return (p > 0 && p < 0.1 ? '< 0,1' : p > 99.9 && p < 100 ? '> 99,9' : (Math.round(p * 10) / 10).toLocaleString('nb-NO')) + '\u00a0%'; };
var radio = function (n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : 'brun'; };
var siste = null;

BESTE.forEach(function (id) { $o(id).innerHTML = VALG.map(function (v) { return '<option value="' + v[0] + '">' + v[1] + '</option>'; }).join(''); });

function calc() {
  var inp = { mor: radio('ofMor'), far: radio('ofFar'), morMor: $o('ofMorMor').value, morFar: $o('ofMorFar').value, farMor: $o('ofFarMor').value, farFar: $o('ofFarFar').value };
  var r = beregn(inp);
  siste = { inp: inp, r: r };
  $o('ofMain').textContent = NAVN[r.mest] + ' øyne';
  $o('ofSub').textContent = (inp.mor === inp.far ? 'Begge foreldrene har ' + NAVN[inp.mor].toLowerCase() + ' øyne: ' : 'Mor med ' + NAVN[inp.mor].toLowerCase() + ' og far med ' + NAVN[inp.far].toLowerCase() + ' øyne: ') + prosent(r.p[r.mest]) + ' sjanse for ' + NAVN[r.mest].toLowerCase() + ' øyne.';
  [['brun', 'Brun'], ['gronn', 'Gronn'], ['bla', 'Bla']].forEach(function (x) {
    $o('of' + x[1]).textContent = prosent(r.p[x[0]]);
    $o('of' + x[1] + 'Bar').style.width = (r.p[x[0]] * 100).toFixed(1) + '%';
  });
  var note = '';
  if (r.umulig.length) note = 'Øyenfargen til ' + r.umulig.join(' og ') + ' passer ikke med besteforeldrenes øyenfarge i modellen, så de besteforeldrene er ikke tatt med. Slikt kan skje i virkeligheten, fordi flere gener er med.';
  else if (r.p.bla > 0.999) note = 'I modellen får to foreldre med blå øyne alltid barn med blå øyne. I virkeligheten kan de en sjelden gang få barn med grønne eller brune øyne, fordi flere gener er med.';
  $o('ofNote').textContent = note;
  return r;
}

function nullstill() {
  document.querySelector('input[name="ofMor"][value="brun"]').checked = true;
  document.querySelector('input[name="ofFar"][value="bla"]').checked = true;
  BESTE.forEach(function (id) { $o(id).value = 'ukjent'; });
  $o('ofMer').open = false;
  calc();
  document.querySelector('input[name="ofMor"]:checked').focus();
}

document.querySelectorAll('input[name="ofMor"], input[name="ofFar"]').forEach(function (e) { e.addEventListener('change', calc); });
BESTE.forEach(function (id) { $o(id).addEventListener('change', calc); });
$o('ofBeregn').addEventListener('click', function () { calc(); $o('ofResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$o('ofNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Øyenfarge kalkulator',
  rows: function () {
    var inp = siste.inp, r = siste.r;
    var rows = [['Mors øyenfarge', NAVN[inp.mor]], ['Fars øyenfarge', NAVN[inp.far]]];
    var navnB = { morMor: 'Mors mor', morFar: 'Mors far', farMor: 'Fars mor', farFar: 'Fars far' };
    Object.keys(navnB).forEach(function (k) { if (inp[k] !== 'ukjent') rows.push([navnB[k], NAVN[inp[k]]]); });
    return rows.concat([['Brune øyne', prosent(r.p.brun)], ['Grønne øyne', prosent(r.p.gronn)], ['Blå øyne', prosent(r.p.bla)], ['Mest sannsynlig', NAVN[r.mest] + ' øyne']]);
  },
  note: 'To-gen-modellen for øyenfarge. Et anslag, ikke en garanti: øyenfarge styres av mange gener.',
  file: 'oyenfarge.pdf',
});

calc();

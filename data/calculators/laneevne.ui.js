// Page code for /laneevne-kalkulator/. Runs in one closure after lib/laneevne.js (beregn, REGLER, SIFO, ...) and
// lib/result-actions.js (resultActions).
var $e = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var pst = function (v) { return (Math.round(v * 100) / 100).toLocaleString('nb-NO') + '\u00a0%'; };
var tall = function (s) { var t = String(s).replace(/[\s\u00a0kr%]/g, '').replace(',', '.'); if (t === '') return 0; var v = parseFloat(t); return isFinite(v) && /^-?\d*\.?\d+$/.test(t) ? v : NaN; };
var STD = { sokere: '1', i1: '650 000', i2: '550 000', ek: '300 000', b0: '0', b6: '0', b13: '0', bil: 'ingen', gjeld: '0', gjeldMnd: '0', bo: '0', rente: '5', aar: '30' };
var GRENSE = { gjeld: ['leRowGjeld', 'Grense: ' + REGLER.gjeldsgrad + ' × inntekt'], egenkapital: ['leRowEk', 'Grense: ' + (100 - REGLER.belaning) + ' % egenkapital'], betjening: ['leRowBet', 'Grense: betjeningsevne'] };
var siste = null;

['leB0', 'leB6', 'leB13'].forEach(function (id) { $e(id).innerHTML = [0, 1, 2, 3, 4].map(function (n) { return '<option value="' + n + '">' + n + '</option>'; }).join(''); });
var valgt = function (name) { return document.querySelector('input[name="' + name + '"]:checked').value; };

function tom(msg) {
  siste = null;
  $e('leMain').textContent = '–';
  $e('leSub').textContent = msg;
  ['leGGjeld', 'leGEk', 'leGBet', 'leNetto', 'leLiv', 'leRom', 'leTermin', 'leStress'].forEach(function (id) { $e(id).textContent = '–'; });
  Object.keys(GRENSE).forEach(function (k) { $e(GRENSE[k][0]).classList.remove('le-bind'); });
  $e('leNote').textContent = '';
}

function calc() {
  var to = valgt('leSokere') === '2';
  $e('leInntekt2Wrap').hidden = !to;
  $e('leInntekt1Label').textContent = to ? 'Brutto årsinntekt, søker 1 (kr)' : 'Brutto årsinntekt (kr)';
  var inn = {
    inntekter: to ? [tall($e('leInntekt1').value), tall($e('leInntekt2').value)] : [tall($e('leInntekt1').value)],
    egenkapital: tall($e('leEk').value), annenGjeld: tall($e('leGjeld').value), annenGjeldMnd: tall($e('leGjeldMnd').value),
    boutgifter: tall($e('leBo').value), barn: { b0: Number($e('leB0').value), b6: Number($e('leB6').value), b13: Number($e('leB13').value) },
    bil: valgt('leBil'), rente: tall($e('leRente').value), aar: Number($e('leAar').value),
  };
  var tallOk = [inn.egenkapital, inn.annenGjeld, inn.annenGjeldMnd, inn.boutgifter, inn.rente].concat(inn.inntekter).every(function (v) { return v >= 0; });
  if (!tallOk || !inn.inntekter.some(function (v) { return v > 0; })) return tom('Skriv inn inntekt og de andre beløpene som tall.');
  if (inn.rente > 30) return tom('Skriv renten i prosent, for eksempel 5.');
  var r = beregn(inn);
  siste = { inn: inn, r: r };
  $e('leMain').textContent = kr(r.lan);
  $e('leSub').textContent = r.lan > 0
    ? 'Med ' + kr(inn.egenkapital) + ' i egenkapital kan du kjøpe bolig for opptil ' + kr(r.boligpris) + ' (før omkostninger).'
    : 'Med disse tallene er det ikke rom for boliglån.';
  $e('leGGjeld').textContent = kr(r.grenser.gjeld);
  $e('leGEk').textContent = kr(r.grenser.egenkapital);
  $e('leGBet').textContent = kr(r.grenser.betjening);
  Object.keys(GRENSE).forEach(function (k) {
    var row = $e(GRENSE[k][0]);
    row.classList.toggle('le-bind', k === r.begrenses);
    row.querySelector('th').textContent = GRENSE[k][1] + (k === r.begrenses ? ' (avgjør)' : '');
  });
  $e('leNetto').textContent = kr(r.nettoMnd);
  $e('leLiv').textContent = kr(r.liv.total);
  $e('leRom').textContent = kr(Math.max(r.rom, 0));
  $e('leTerminLabel').textContent = 'Terminbeløp med ' + pst(inn.rente) + ' rente';
  $e('leTermin').textContent = r.lan > 0 ? kr(r.terminMnd) : '–';
  $e('leStressLabel').textContent = 'Terminbeløp i stresstesten (' + pst(r.stressRente) + ')';
  $e('leStress').textContent = r.lan > 0 ? kr(r.terminStress) : '–';
  var note = [];
  if (r.begrenses === 'egenkapital') note.push('Det er egenkapitalen som setter grensen. Med mer egenkapital kan du låne mer, opptil ' + kr(Math.min(r.grenser.gjeld, r.grenser.betjening)) + '.');
  if (r.begrenses === 'gjeld') note.push('Det er gjeldsgraden som setter grensen: samlet gjeld kan være høyst ' + REGLER.gjeldsgrad + ' ganger brutto årsinntekt.');
  if (r.begrenses === 'betjening') note.push('Det er betjeningsevnen som setter grensen: etter skatt, livsopphold og andre utgifter må du tåle ' + pst(r.stressRente) + ' rente.');
  note.push('Livsopphold er SIFOs referansebudsjett for ' + r.liv.personer + (r.liv.personer === 1 ? ' person' : ' personer') + (inn.bil === 'ingen' ? ' uten bil' : inn.bil === 'el' ? ' med elbil' : ' med bensinbil') + '.');
  $e('leNote').textContent = note.join(' ');
}

function nullstill() {
  document.querySelector('input[name="leSokere"][value="' + STD.sokere + '"]').checked = true;
  document.querySelector('input[name="leBil"][value="' + STD.bil + '"]').checked = true;
  $e('leInntekt1').value = STD.i1; $e('leInntekt2').value = STD.i2; $e('leEk').value = STD.ek;
  $e('leB0').value = STD.b0; $e('leB6').value = STD.b6; $e('leB13').value = STD.b13;
  $e('leGjeld').value = STD.gjeld; $e('leGjeldMnd').value = STD.gjeldMnd; $e('leBo').value = STD.bo;
  $e('leRente').value = STD.rente; $e('leAar').value = STD.aar;
  calc();
}

var inputs = document.querySelector('.le-calc .nk-calc-inputs');
inputs.addEventListener('input', function (e) { if (e.target.type === 'text') calc(); });
inputs.addEventListener('change', function () { calc(); });
$e('leBeregn').addEventListener('click', function () { calc(); $e('leResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$e('leNullstill').addEventListener('click', function () { nullstill(); $e('leInntekt1').focus(); });

resultActions({
  title: 'Låneevne kalkulator',
  rows: function () {
    if (!siste) return [['Resultat', 'Skriv inn inntekt og egenkapital']];
    var i = siste.inn, r = siste.r, b = i.barn;
    return [
      ['Brutto årsinntekt', kr(r.inntekt) + (i.inntekter.length > 1 ? ' (to søkere)' : '')],
      ['Egenkapital', kr(i.egenkapital)],
      ['Barn', (b.b0 + b.b6 + b.b13) + ''],
      ['Annen gjeld', kr(i.annenGjeld)],
      ['Du kan låne omtrent', kr(r.lan)],
      ['Boligpris opptil', kr(r.boligpris)],
      ['Grense 5 × inntekt', kr(r.grenser.gjeld)],
      ['Grense egenkapital', kr(r.grenser.egenkapital)],
      ['Grense betjeningsevne', kr(r.grenser.betjening)],
      ['Livsopphold (SIFO) per måned', kr(r.liv.total)],
      ['Terminbeløp (' + pst(i.rente) + ', ' + i.aar + ' år)', kr(r.terminMnd)],
      ['Terminbeløp i stresstesten (' + pst(r.stressRente) + ')', kr(r.terminStress)],
    ];
  },
  note: 'Anslag etter utlånsforskriften og SIFOs referansebudsjett ' + SIFO.aar + '. Banken gjør sin egen vurdering.',
  file: 'laneevne.pdf',
});

nullstill();

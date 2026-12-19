// Page code for /betong-kalkulator/. Runs in one closure after lib/betong.js (FORMER, beregn, ...) and
// lib/result-actions.js (resultActions).
var $t = function (id) { return document.getElementById(id); };
var nf = function (v, d) { return Number(v).toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: d === undefined ? 0 : d }).replace(/\s/g, '\u00a0'); };
var num = function (id) { var v = parseFloat(String($t(id).value).replace(/\s/g, '').replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; };
var siste = null;
var OPPSETT = {
  plate: { a: 'Lengde (m)', b: 'Bredde (m)', c: 'Tykkelse (cm)', v: ['4', '3', '10'], hjelp: 'For eksempel en plate på mark, et garasjegulv eller en terrasse.' },
  fundament: { a: 'Lengde (m)', b: 'Bredde (cm)', c: 'Høyde (cm)', v: ['10', '30', '20'], hjelp: 'Total lengde på fundamentet, for eksempel rundt en bod eller under en mur.' },
  rund: { a: 'Diameter (cm)', b: '', c: 'Høyde (cm)', v: ['20', '', '100'], hjelp: 'For eksempel pilarer til terrasse eller platting støpt i forskalingsrør.' },
  firkant: { a: 'Bredde (cm)', b: 'Lengde (cm)', c: 'Høyde (cm)', v: ['40', '40', '40'], hjelp: 'Et firkantet fundament, for eksempel under en søyle eller stolpe.' },
};
var form = function () { return document.querySelector('input[name="btForm"]:checked').value; };

function oppsett(fyllInn) {
  var f = form(), o = OPPSETT[f];
  $t('btALabel').textContent = o.a; $t('btBLabel').textContent = o.b || 'Bredde'; $t('btCLabel').textContent = o.c;
  $t('btBFelt').hidden = f === 'rund';
  $t('btHelp').textContent = o.hjelp;
  if (fyllInn) { $t('btA').value = o.v[0]; $t('btB').value = o.v[1]; $t('btC').value = o.v[2]; $t('btAntall').value = f === 'rund' || f === 'firkant' ? '6' : '1'; }
}

function mal() {
  var f = form(), a = num('btA'), b = num('btB'), c = num('btC');
  if (f === 'rund') return { diameter: a, hoyde: c };
  return { lengde: f === 'firkant' ? b : a, bredde: f === 'firkant' ? a : b, hoyde: c };
}

function calc() {
  var f = form();
  var inn = { form: f, mal: mal(), antall: num('btAntall'), svinn: num('btSvinn'), literPerSekk: num('btLiter') || LITER_PER_SEKK, prisSekk: num('btPris') };
  var r = beregn(inn);
  siste = { inn: inn, r: r };
  $t('btMain').textContent = r.m3.toLocaleString('nb-NO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m³';
  $t('btSub').textContent = r.sekker ? 'Det er ' + nf(r.sekker) + ' sekker tørrbetong à 25 kg (' + nf(r.kg) + ' kg).' : 'Fyll inn målene.';
  $t('btM3').textContent = nf(r.m3, 3) + ' m³ (' + nf(r.liter) + ' liter)';
  $t('btNetto').textContent = nf(r.netto, 3) + ' m³';
  $t('btSekker').textContent = nf(r.sekker) + ' stk';
  $t('btKg').textContent = nf(r.kg) + ' kg';
  $t('btStor').textContent = nf(r.storsekker) + ' stk';
  $t('btVann').textContent = r.sekker ? 'ca. ' + nf(r.vann[0]) + '–' + nf(r.vann[1]) + ' liter' : '–';
  $t('btKost').textContent = r.pris ? nf(Math.round(r.pris)) + ' kr' : 'Legg inn pris per sekk';
}

function nullstill() {
  document.querySelector('input[name="btForm"][value="plate"]').checked = true;
  oppsett(true);
  $t('btSvinn').value = '5'; $t('btLiter').value = '12,5'; $t('btPris').value = '';
  $t('btMer').open = false;
  calc();
  $t('btA').focus();
}

oppsett(false);
['btA', 'btB', 'btC', 'btAntall', 'btSvinn', 'btLiter', 'btPris'].forEach(function (id) { $t(id).addEventListener('input', calc); });
document.querySelectorAll('input[name="btForm"]').forEach(function (r) { r.addEventListener('change', function () { oppsett(true); calc(); }); });
$t('btBeregn').addEventListener('click', function () { calc(); $t('btResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$t('btNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Betong kalkulator',
  rows: function () {
    var s = siste, r = s.r, i = s.inn, o = OPPSETT[i.form];
    var malTxt = i.form === 'rund' ? 'Ø ' + nf(i.mal.diameter, 1) + ' cm × ' + nf(i.mal.hoyde, 1) + ' cm' : [num('btA'), num('btB'), num('btC')].map(function (v, k) { return nf(v, 2) + ' ' + [o.a, o.b, o.c][k].replace(/^.*\((.*)\)$/, '$1'); }).join(' × ');
    var rows = [['Støp', FORMER[i.form].navn], ['Mål', malTxt], ['Antall', nf(i.antall)], ['Svinn', nf(i.svinn, 1) + ' %'],
      ['Betong', nf(r.m3, 3) + ' m³ (' + nf(r.liter) + ' liter)'], ['Sekker à 25 kg', nf(r.sekker) + ' stk (' + nf(r.kg) + ' kg)'],
      ['Liter per sekk', nf(i.literPerSekk, 1)], ['Vann', 'ca. ' + nf(r.vann[0]) + '–' + nf(r.vann[1]) + ' liter']];
    if (r.pris) rows.push(['Pris for sekkene', nf(Math.round(r.pris)) + ' kr']);
    return rows;
  },
  note: 'Antall sekker er rundet opp. Følg anvisningen på sekken.',
  file: 'betong.pdf',
});

calc();

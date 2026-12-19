// Page code for /yrkesskade-erstatning-kalkulator/. Runs in one closure after lib/yrkesskade.js (G_HISTORIKK, G, gJanuar,
// SATSER, alderInntekt, alderMen, inntektFaktor, menFaktor, utgiftFaktor, beregn) and lib/result-actions.js.
var $y = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ') + ' kr'; };
var dec = function (v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('nb-NO', { maximumFractionDigits: d }).replace(/\s/g, ' '); };
var num = function (id) { var v = parseFloat(String($y(id).value).replace(/\s/g, '').replace(',', '.')); return isNaN(v) || v < 0 ? null : v; };
var siste = null;

function input(satser) {
  var men = $y('ysMen').value;
  var alder = num('ysAlder');
  return {
    satser: satser || $y('ysSatser').value, g: num('ysG') || G, inntekt: num('ysInntekt') || 0, inntektsaar: Number($y('ysAar').value),
    ufore: num('ysUfore') || 0, invaliditet: men === 'over' ? 100 : Number(men), over100: men === 'over',
    alder: alder === null ? 45 : alder, alderSkade: num('ysAlderSkade'), utgifter: num('ysUtgifter') || 0,
  };
}

function calc() {
  var inp = input();
  var r = beregn(inp);
  var na = beregn(input('na'));
  var ny = beregn(input('ny'));
  siste = { inp: inp, r: r };
  var tom = r.sum <= 0;
  $y('ysResult').classList.toggle('ys-dim', tom);
  $y('ysInntektHelp').textContent = 'Bruk inntekten året før skaden ble konstatert, eller et senere år med høyere inntekt. G 1. januar ' + inp.inntektsaar + ': ' + kr(r.gJan) + '.';
  $y('ysMain').textContent = tom ? '–' : kr(r.sum);
  $y('ysSub').textContent = tom ? 'Legg inn uføregrad og inntekt, eller medisinsk invaliditet.' : r.satser + ', G = ' + kr(r.g) + '.';
  $y('ysInntektTap').textContent = kr(r.inntektTap);
  $y('ysMenSum').textContent = kr(r.men);
  $y('ysUtgSum').textContent = kr(r.utgifter);
  $y('ysSum').textContent = kr(r.sum);
  var d = [];
  if (r.inntektTap > 0) d.push('Inntekt ' + dec(r.inntektG, 2) + ' G gir ' + dec(r.grunnG, 1) + ' G i grunnerstatning × ' + dec(r.alderInntekt, 1) + ' % for alder × ' + dec(r.ufore, 0) + ' % uførhet.');
  if (r.men > 0) d.push('Ménerstatning gruppe ' + r.menGruppe + ': ' + dec(r.menG, 2) + ' G × ' + dec(r.alderMen, 0) + ' % for alder.');
  if (r.utgifter > 0) d.push('Utgifter × ' + r.utgiftFaktor + '.');
  if (inp.invaliditet > 0 && inp.invaliditet < 15) d.push('Under 15 % medisinsk invaliditet gir ingen ménerstatning.');
  $y('ysDetail').textContent = d.join(' ');
  var rad = function (navn, a, b) { return '<tr><th scope="row">' + navn + '</th><td>' + (tom ? '–' : kr(a)) + '</td><td>' + (tom ? '–' : kr(b)) + '</td></tr>'; };
  $y('ysCompare').innerHTML = rad('Inntektstap', na.inntektTap, ny.inntektTap) + rad('Mén', na.men, ny.men) + rad('Utgifter', na.utgifter, ny.utgifter) + rad('Sum', na.sum, ny.sum);
  return r;
}

function nullstill() {
  document.querySelectorAll('.ys-calc input').forEach(function (e) { e.value = ''; });
  $y('ysSatser').value = 'na';
  $y('ysAar').value = '2025';
  $y('ysMen').value = '0';
  calc();
  $y('ysAlder').focus();
}

document.querySelectorAll('.ys-calc input').forEach(function (e) { e.addEventListener('input', calc); });
['ysSatser', 'ysAar', 'ysMen'].forEach(function (id) { $y(id).addEventListener('change', calc); });
$y('ysBeregn').addEventListener('click', function () { calc(); $y('ysResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$y('ysNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Yrkesskadeerstatning',
  rows: function () {
    var inp = siste.inp, r = siste.r;
    var rows = [['Satser', r.satser], ['G ved oppgjøret', kr(r.g)], ['Alder ved oppgjøret', dec(inp.alder, 0) + ' år']];
    if (r.inntektTap > 0) rows.push(['Pensjonsgivende inntekt', kr(inp.inntekt) + ' (' + inp.inntektsaar + ', ' + dec(r.inntektG, 2) + ' G)'], ['Ervervsmessig uføregrad', dec(r.ufore, 0) + ' %'], ['Grunnerstatning', dec(r.grunnG, 1) + ' G x ' + dec(r.alderInntekt, 1) + ' % for alder'], ['Tap av framtidig inntekt', kr(r.inntektTap)]);
    if (r.men > 0) rows.push(['Medisinsk invaliditet', 'Gruppe ' + r.menGruppe + ': ' + dec(r.menG, 2) + ' G x ' + dec(r.alderMen, 0) + ' %'], ['Ménerstatning', kr(r.men)]);
    if (r.utgifter > 0) rows.push(['Framtidige utgifter', kr(inp.utgifter) + ' x ' + r.utgiftFaktor + ' = ' + kr(r.utgifter)]);
    rows.push(['Sum standardisert erstatning', kr(r.sum)]);
    return rows;
  },
  note: 'Etter forskrift om standardisert erstatning etter lov om yrkesskadeforsikring (FOR-1990-12-21-1027). Veiledende.',
  file: 'yrkesskadeerstatning.pdf',
});

calc();

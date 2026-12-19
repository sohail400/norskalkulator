// Page code for /midjemal-kalkulator/. Runs in one closure after lib/midjemal.js (GRENSER, NIVAER, RATIO, niva,
// ratioNiva, beregn) and lib/result-actions.js (resultActions).
var $m = function (id) { return document.getElementById(id); };
var dec = function (v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/\s/g, ' '); };
var TOMME = 2.54;
var enhet = function () { var e = document.querySelector('input[name="mmEnhet"]:checked'); return e ? e.value : 'cm'; };
// v in cm, shown in the chosen unit
var cm = function (v) { return enhet() === 'in' ? dec(v / TOMME, 1) + ' tommer' : dec(v, 1) + ' cm'; };
var grenseTxt = function (v) { return enhet() === 'in' ? 'over ' + dec(v / TOMME, 1) + ' tommer (' + v + ' cm)' : 'over ' + v + ' cm'; };
var grenseKort = function (v) { return enhet() === 'in' ? dec(v / TOMME, 1) + ' tommer' : v + ' cm'; };
var num = function (id) { var v = parseFloat(String($m(id).value).replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; };
// input value in cm (tommer converted, rounded to 1 mm so 31,5 tommer is not read as just over 80 cm)
var numCm = function (id) {
  var e = $m(id);
  if (e.dataset.cm && e.value === e.dataset.vis) return parseFloat(e.dataset.cm); // unchanged since the unit switch: exact value
  var v = num(id);
  if (enhet() !== 'in') return v;
  return id === 'mmMidje' ? Math.round(v * TOMME * 10) / 10 : v * TOMME;
};
var kjonn = function () { var e = document.querySelector('input[name="mmKjonn"]:checked'); return e ? e.value : 'kvinne'; };
var siste = null;

function plass(m, g) {
  // three equal parts: (okt-20)–okt, okt–hoy, hoy–(hoy+20)
  var p;
  if (m <= g.okt) p = Math.max(0, (m - (g.okt - 20)) / 20) / 3;
  else if (m <= g.hoy) p = 1 / 3 + (m - g.okt) / (g.hoy - g.okt) / 3;
  else p = 2 / 3 + Math.min(1, (m - g.hoy) / 20) / 3;
  return Math.max(0, Math.min(1, p)) * 100;
}

function calc() {
  var inp = { kjonn: kjonn(), enhet: enhet(), midje: numCm('mmMidje'), hoyde: numCm('mmHoyde') };
  var r = beregn(inp);
  siste = { inp: inp, r: r };
  var g = r.grenser;
  var tom = r.midje <= 0;
  $m('mmResult').classList.toggle('mm-dim', tom);
  $m('mmOkt').textContent = grenseTxt(g.okt);
  $m('mmHoy').textContent = grenseTxt(g.hoy);
  $m('mmHalv').textContent = r.maksHalv ? cm(r.maksHalv) : '–';
  $m('mmRatio').textContent = r.ratio === null ? '–' : dec(r.ratio, 2) + ' (' + r.ratioNiva.navn.toLowerCase() + ')';
  var mark = $m('mmMark');
  if (tom) {
    $m('mmMain').textContent = '–';
    $m('mmSub').textContent = 'Legg inn midjemålet ditt for å se hva det betyr.';
    $m('mmVerdict').textContent = '';
    $m('mmVerdict').className = 'mm-verdict';
    mark.style.display = 'none';
    return r;
  }
  $m('mmMain').textContent = cm(r.midje);
  $m('mmSub').textContent = r.niva.navn + ' for ' + (inp.kjonn === 'mann' ? 'menn' : 'kvinner') + '.';
  var v = r.niva.tekst + ' ';
  if (r.niva.id === 'lav') v += r.tilOkt < 0.05 ? 'Du er akkurat på grensen på ' + grenseKort(g.okt) + '.' : 'Du er ' + cm(r.tilOkt) + ' under grensen på ' + grenseKort(g.okt) + '.';
  else if (r.niva.id === 'okt') v += 'Du er ' + cm(-r.tilOkt) + ' over ' + grenseKort(g.okt) + ' og ' + (r.tilHoy < 0.05 ? 'akkurat på grensen for bukfedme.' : cm(r.tilHoy) + ' under grensen for bukfedme.');
  else v += 'Du er ' + cm(-r.tilHoy) + ' over grensen på ' + grenseKort(g.hoy) + '. Snakk gjerne med fastlegen om hva det betyr for deg.';
  if (r.ratio !== null) v += ' Midje-høyde-ratioen din er ' + dec(r.ratio, 2) + (r.ratio < 0.5 ? ', under 0,5.' : '.');
  $m('mmVerdict').textContent = v;
  $m('mmVerdict').className = 'mm-verdict' + (r.niva.id === 'lav' ? '' : ' mm-' + r.niva.id);
  mark.style.display = 'block';
  mark.style.left = plass(r.midje, g) + '%';
  return r;
}

function nullstill() {
  ['mmMidje', 'mmHoyde'].forEach(function (id) { $m(id).value = ''; delete $m(id).dataset.cm; });
  document.querySelector('input[name="mmKjonn"][value="kvinne"]').checked = true;
  document.querySelector('input[name="mmEnhet"][value="cm"]').checked = true;
  merk();
  calc();
  $m('mmMidje').focus();
}

['mmMidje', 'mmHoyde'].forEach(function (id) { $m(id).addEventListener('input', calc); });
document.querySelectorAll('input[name="mmKjonn"]').forEach(function (e) { e.addEventListener('change', calc); });

// cm / tommer: labels, placeholders and the numbers already typed follow the unit
var forrige = 'cm';
function merk() {
  var t = enhet() === 'in';
  $m('mmMidjeLbl').textContent = t ? 'Midjemål, tommer' : 'Midjemål, cm';
  $m('mmHoydeLbl').textContent = t ? 'Høyde, tommer (valgfritt)' : 'Høyde, cm (valgfritt)';
  $m('mmMidje').placeholder = t ? 'f.eks. 33,5' : 'f.eks. 85';
  $m('mmHoyde').placeholder = t ? 'f.eks. 67' : 'f.eks. 170';
  $m('mmMidje').step = t ? '0.1' : '0.5';
  $m('mmHoyde').step = t ? '0.1' : '1';
  forrige = enhet();
}
document.querySelectorAll('input[name="mmEnhet"]').forEach(function (e) {
  e.addEventListener('change', function () {
    var ny = enhet();
    if (ny !== forrige) ['mmMidje', 'mmHoyde'].forEach(function (id) {
      var e = $m(id);
      var gammel = document.querySelector('input[name="mmEnhet"][value="' + forrige + '"]');
      gammel.checked = true; var c = numCm(id);
      document.querySelector('input[name="mmEnhet"][value="' + ny + '"]').checked = true;
      if (c > 0) { e.value = String(Math.round((ny === 'in' ? c / TOMME : c) * 10) / 10); e.dataset.cm = String(c); e.dataset.vis = e.value; }
    });
    merk();
    calc();
  });
});
$m('mmBeregn').addEventListener('click', function () { calc(); $m('mmResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$m('mmNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Midjemål kalkulator',
  rows: function () {
    var inp = siste.inp, r = siste.r;
    var rows = [['Kjønn', inp.kjonn === 'mann' ? 'Mann' : 'Kvinne'], ['Midjemål', cm(r.midje)], ['Resultat', r.niva.navn],
      ['Grense for økt risiko', grenseTxt(r.grenser.okt)], ['Grense for bukfedme', grenseTxt(r.grenser.hoy)]];
    if (r.hoyde) rows.push(['Høyde', cm(r.hoyde)]);
    if (r.ratio !== null) rows.push(['Midje-høyde-ratio', dec(r.ratio, 2) + ' (' + r.ratioNiva.navn.toLowerCase() + ')'], ['Halvparten av høyden', cm(r.maksHalv)]);
    return rows;
  },
  note: 'Grenser: Helsedirektoratet, NHI og NICE NG246. Gjelder voksne. Resultatet er veiledende.',
  file: 'midjemal.pdf',
});

calc();

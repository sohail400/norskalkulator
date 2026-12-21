// Page code for /pleiepenger-kalkulator/. Runs in one closure after lib/pleiepenger.js (G, TAK, beregn, hverdager, ...)
// and lib/result-actions.js (resultActions).
var $p = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var tall = function (s) { var t = String(s).replace(/[\s\u00a0kr%]/g, '').replace(',', '.'); if (t === '') return 0; return /^\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
var dato = function (s) { var p = s.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; };
var siste = null;
var type = function () { return document.querySelector('input[name="ppType"]:checked').value; };

function vis(rows) {
  $p('ppRows').innerHTML = rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('');
}

function tom(msg) {
  siste = null;
  $p('ppMain').textContent = '–'; $p('ppSub').textContent = msg; $p('ppNote').textContent = ''; vis([]);
}

function calc() {
  var inntekt = tall($p('ppInntekt').value), grad = tall($p('ppGrad').value);
  if (!(inntekt > 0) || !(grad >= 0) || grad > 100) return tom('Skriv inn inntekt og prosent som tall (prosent fra 20 til 100).');
  var fra = $p('ppFra').value, til = $p('ppTil').value;
  var dager = fra && til ? hverdager(fra, til) : 0;
  var slutt = type() === 'sluttfase';
  var r = beregn({ inntekt: inntekt, grad: grad, dager: dager, sluttfase: slutt, arbeidstaker: $p('ppArbeidstaker').checked });
  if (r.underMinste) return tom('Inntekten må være minst halvparten av grunnbeløpet (' + kr(G / 2) + ') for å gi rett til pleiepenger.');
  if (r.forLavGrad) return tom('Du må være borte minst 20 % av arbeidstiden for å få pleiepenger.');
  var rows = [
    ['Beregningsgrunnlag' + (r.overTak ? ' (maks 6 G)' : ''), kr(r.grunnlag)],
    ['Pleiepenger per dag (' + grad.toLocaleString('nb-NO') + ' %)', kr(r.dagsats)],
    ['Per uke (5 dager)', kr(r.perUke)],
    ['Per måned (snitt)', kr(r.perMnd)],
  ];
  if (fra && til) {
    rows.push(['Periode', dato(fra) + '–' + dato(til)]);
    rows.push(['Dager med pleiepenger (man–fre)', String(r.dager)]);
    rows.push(['Pleiepenger for perioden', kr(r.periode)]);
    if ($p('ppArbeidstaker').checked) rows.push(['Feriepenger (utbetales året etter)', kr(r.feriepenger)]);
  }
  siste = { rows: [['Gjelder', slutt ? 'Livets sluttfase' : 'Sykt barn'], ['Årsinntekt', kr(inntekt)]].concat(rows) };
  vis(rows);
  if (fra && til && r.dager > 0) {
    $p('ppMain').textContent = kr(r.periode);
    $p('ppSub').textContent = kr(r.dagsats) + ' per dag i ' + r.dager + ' dager. Det tilsvarer ' + kr(r.perMnd) + ' i måneden.';
  } else {
    $p('ppMain').textContent = kr(r.perMnd);
    $p('ppSub').textContent = 'Per måned i snitt, eller ' + kr(r.dagsats) + ' per dag. Velg datoer for å se hele perioden.';
  }
  var note = [];
  if (fra && til && !(r.dager > 0)) note.push('Til-datoen må være etter fra-datoen.');
  if (r.overTak) note.push('Inntekt over 6 G (' + kr(TAK) + ') regnes ikke med.');
  if (r.kuttet) note.push('I livets sluttfase gis det pleiepenger i høyst 60 dager per pasient, til sammen for alle som deler på pleien.');
  if ($p('ppArbeidstaker').checked && r.dager > 60) note.push('Feriepenger gis bare for de første 12 ukene i et opptjeningsår.');
  $p('ppNote').textContent = note.join(' ');
}

function nullstill() {
  document.querySelector('input[name="ppType"][value="barn"]').checked = true;
  $p('ppInntekt').value = '600 000'; $p('ppGrad').value = '100'; $p('ppArbeidstaker').checked = true;
  var d = new Date(); var man = new Date(d.getFullYear(), d.getMonth(), d.getDate() + ((8 - d.getDay()) % 7 || 7)); // next Monday
  var fre = new Date(man.getFullYear(), man.getMonth(), man.getDate() + 25); // Friday four weeks later
  $p('ppFra').value = iso(man); $p('ppTil').value = iso(fre);
  calc();
}

var inputs = document.querySelector('.pp-calc .nk-calc-inputs');
inputs.addEventListener('input', function (e) { if (e.target.type === 'text') calc(); });
inputs.addEventListener('change', calc);
$p('ppBeregn').addEventListener('click', function () { calc(); $p('ppResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$p('ppNullstill').addEventListener('click', function () { nullstill(); $p('ppInntekt').focus(); });

resultActions({
  title: 'Pleiepenger kalkulator',
  rows: function () { return siste ? siste.rows : [['Resultat', 'Skriv inn inntekt']]; },
  note: 'Regler fra folketrygdloven kapittel 9 og Nav. 6 G = ' + TAK.toLocaleString('nb-NO') + ' kr (G fra ' + G_FRA + '). Beløpene er før skatt.',
  file: 'pleiepenger.pdf',
});

nullstill();

// Page code for /sfo-pris-kalkulator/. Runs in one closure after lib/sfo.js (beregn, EKSEMPEL, ...) and
// lib/result-actions.js (resultActions).
var $s = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var tall = function (s) { var t = String(s).replace(/[\s\u00a0.%]/g, '').replace(',', '.'); var v = Number(t); return t !== '' && isFinite(v) && v >= 0 ? v : NaN; };
var siste = null;

function trinnFelt() {
  var n = Number($s('sfBarn').value), box = $s('sfTrinn');
  var valgt = Array.prototype.map.call(box.querySelectorAll('select'), function (x) { return x.value; });
  var h = '';
  for (var i = 0; i < n; i++) h += '<div class="input-group"><label for="sfT' + i + '">Barn ' + (i + 1) + ' går på</label><select id="sfT' + i + '"><option value="13">1.–3. trinn</option><option value="4"' + (valgt[i] === '4' ? ' selected' : '') + '>4. trinn</option></select></div>';
  box.innerHTML = h;
}

function calc() {
  var full = tall($s('sfFull').value), pris13 = tall($s('sfPris13').value), inntekt = tall($s('sfInntekt').value);
  if (!(full >= 0) || !(pris13 >= 0) || pris13 > full) {
    siste = null;
    $s('sfMain').textContent = '–'; $s('sfRows').innerHTML = ''; $s('sfNote').textContent = '';
    $s('sfSub').textContent = pris13 > full ? 'Prisen for 1.–3. trinn kan ikke være høyere enn prisen uten gratistimer.' : 'Skriv inn begge prisene.';
    return;
  }
  var mnd = Number($s('sfMnd').value);
  var barn = Array.prototype.map.call($s('sfTrinn').querySelectorAll('select'), function (x) { return { trinn: x.value }; });
  var r = beregn({ full: full, pris13: pris13, barn: barn, inntekt: inntekt >= 0 ? inntekt : -1, mnd: mnd, soesken: tall($s('sfSoesken').value) || 0, kost: tall($s('sfKost').value) || 0 });
  var rows = r.rader.map(function (x) {
    return ['Barn ' + x.nr + ' (' + (x.trinn === '4' ? '4.' : '1.–3.') + ' trinn' + (x.rabatt ? ', ' + x.rabatt + ' % rabatt' : '') + ')', kr(x.pris)];
  });
  if (r.kostMnd) rows.push(['Matpenger', kr(r.kostMnd)]);
  rows.push(['Per år (' + mnd + ' måneder)', kr(r.aar)]);
  $s('sfMain').textContent = kr(r.mnd);
  $s('sfSub').textContent = 'De 12 gratistimene på 1.–3. trinn er verdt ' + kr(r.gratis) + ' per måned med disse prisene.';
  $s('sfRows').innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
  var note = [];
  if (!(inntekt >= 0)) note.push('Skriv inn inntekten for å se om du får redusert pris.');
  else if (r.redusert) note.push('Du har rett til redusert pris: prisen skal ikke være over 6 % av inntekten per barn, altså ' + kr(r.tak) + ' i måneden før gratistimene trekkes fra. Du må søke kommunen.');
  else note.push('Prisen er under 6 %-grensen, så 6 %-regelen gir ikke lavere pris.');
  $s('sfNote').textContent = note.join(' ');
  siste = { rows: [['Pris uten gratistimer', kr(full)], ['Pris 1.–3. trinn', kr(pris13)], ['Inntekt', inntekt >= 0 ? kr(inntekt) : 'ikke oppgitt']].concat(rows, [['Per måned i alt', kr(r.mnd)]]) };
}

function nullstill() {
  $s('sfFull').value = String(EKSEMPEL.full); $s('sfPris13').value = String(EKSEMPEL.pris13);
  $s('sfBarn').value = '1'; $s('sfTrinn').innerHTML = ''; trinnFelt();
  $s('sfInntekt').value = '800 000'; $s('sfMnd').value = '11'; $s('sfSoesken').value = ''; $s('sfKost').value = '';
  calc();
}

$s('sfBarn').addEventListener('change', function () { trinnFelt(); calc(); });
document.querySelector('.sf-calc .nk-calc-inputs').addEventListener('change', calc);
['sfFull', 'sfPris13', 'sfInntekt', 'sfSoesken', 'sfKost'].forEach(function (id) { $s(id).addEventListener('input', calc); });
$s('sfBeregn').addEventListener('click', function () { calc(); $s('sfResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$s('sfNullstill').addEventListener('click', function () { nullstill(); $s('sfFull').focus(); });

resultActions({
  title: 'SFO pris kalkulator',
  rows: function () { return siste ? siste.rows : [['Resultat', 'Skriv inn prisene']]; },
  note: 'Prisene er lagt inn av brukeren. Regler: opplæringslova § 4-5 og opplæringsforskrifta §§ 2-2 og 2-4. Kommunen avgjør hva du skal betale.',
  file: 'sfo-pris.pdf',
});

nullstill();

// Page code for /iban-kalkulator/. Runs in one closure after lib/iban.js (sjekkKonto, ibanFraKonto, sjekkIban, ...) and
// lib/result-actions.js (resultActions). Nothing is sent anywhere: all checks run in the browser.
var $i = function (id) { return document.getElementById(id); };
var modus = function () { return document.querySelector('input[name="ibModus"]:checked').value; };
var STANDARD = { konto: '7694.05.23121', iban: 'NO33 7694 0523 121' };
var siste = null;

function oppsett(fyll) {
  var m = modus();
  $i('ibLabel').textContent = m === 'konto' ? 'Norsk kontonummer (11 siffer)' : 'IBAN';
  $i('ibInput').setAttribute('inputmode', m === 'konto' ? 'numeric' : 'text');
  $i('ibHelp').textContent = m === 'konto' ? 'Skriv kontonummeret med eller uten punktum og mellomrom. Alt regnes ut i nettleseren din, ingenting sendes videre.' : 'Lim inn en IBAN fra Norge eller et annet land, med eller uten mellomrom. Alt regnes ut i nettleseren din, ingenting sendes videre.';
  $i('ibMainLabel').textContent = m === 'konto' ? 'IBAN' : 'IBAN-sjekk';
  if (fyll) $i('ibInput').value = STANDARD[m];
}

function vis(id, v) { var e = $i(id); e.textContent = v === undefined || v === null || v === '' ? '–' : v; e.classList.toggle('ib-lang', e.textContent.length > 16); }

function calc() {
  var m = modus(), v = $i('ibInput').value, r;
  if (m === 'konto') r = ibanFraKonto(v); else r = sjekkIban(v);
  siste = { m: m, v: v, r: r };
  var sub = $i('ibSub');
  if (!rens(v)) { vis('ibMain'); sub.textContent = 'Skriv inn ' + (m === 'konto' ? 'et kontonummer.' : 'en IBAN.'); sub.classList.remove('ib-feil'); }
  else if (r.ok) {
    $i('ibMain').textContent = m === 'konto' ? formaterIban(r.iban) : 'Gyldig';
    sub.textContent = m === 'konto' ? 'IBAN for kontonummer ' + formaterKonto(r.kontonr) + '.' : (r.land === 'NO' ? 'IBAN-en og kontonummeret ' + formaterKonto(r.kontonr) + ' er gyldige.' : 'Kontrollsifrene stemmer (land: ' + r.land + ').');
    sub.classList.remove('ib-feil');
  } else {
    $i('ibMain').textContent = 'Ugyldig';
    sub.textContent = r.feil; sub.classList.add('ib-feil');
  }
  var iban = m === 'konto' ? r.iban : (r.iban || '');
  vis('ibElek', r.ok ? iban : '');
  vis('ibKonto', r.kontonr ? formaterKonto(r.kontonr) : (r.bban || ''));
  vis('ibBank', r.bank); vis('ibGruppe', r.gruppe);
  vis('ibKontroll', r.kontonr ? r.kontroll + (r.forventet === r.kontroll ? ' (riktig)' : ' (feil, skulle vært ' + (r.forventet === null ? 'ugyldig' : r.forventet) + ')') : '');
  vis('ibIbanKontroll', m === 'konto' ? (r.ok ? r.iban.slice(2, 4) : '') : (r.iban && /^[A-Z]{2}\d{2}/.test(r.iban) ? r.iban.slice(2, 4) + (r.ok || /kontonummeret er ugyldig/.test(r.feil) ? ' (riktig)' : ' (feil)') : ''));
}

function nullstill() {
  document.querySelector('input[name="ibModus"][value="konto"]').checked = true;
  oppsett(true); calc(); $i('ibInput').focus();
}

oppsett(false);
$i('ibInput').addEventListener('input', calc);
$i('ibInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') calc(); });
document.querySelectorAll('input[name="ibModus"]').forEach(function (r) { r.addEventListener('change', function () { oppsett(true); calc(); }); });
$i('ibBeregn').addEventListener('click', function () { calc(); $i('ibResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$i('ibNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'IBAN kalkulator',
  rows: function () {
    var s = siste, r = s.r;
    var rows = [[s.m === 'konto' ? 'Kontonummer' : 'IBAN', s.v], ['Resultat', r.ok ? 'Gyldig' : 'Ugyldig']];
    if (!r.ok) {
      var ord = r.feil.split(' '), linje = '', linjer = [];
      ord.forEach(function (w) { if ((linje + ' ' + w).trim().length > 50) { linjer.push(linje); linje = w; } else linje = (linje + ' ' + w).trim(); });
      linjer.push(linje);
      linjer.forEach(function (l, n) { rows.push([n ? '' : 'Feil', l]); });
    }
    if (r.ok && r.iban) rows.push(['IBAN', formaterIban(r.iban)], ['IBAN, elektronisk', r.iban]);
    if (r.kontonr) rows.push(['Kontonummer', formaterKonto(r.kontonr)], ['Bankregisternummer', r.bank]);
    return rows;
  },
  note: 'Sjekker bare at nummeret er riktig bygd opp (MOD 11 og MOD 97), ikke at kontoen finnes.',
  file: 'iban.pdf',
});

calc();

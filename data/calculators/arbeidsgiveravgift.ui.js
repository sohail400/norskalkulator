// Page code for /arbeidsgiveravgift-kalkulator/. Runs in one closure after NK_DATA (data/aga-soner.json),
// lib/arbeidsgiveravgift.js (SONER, beregn, ...) and lib/result-actions.js (resultActions).
var $a = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var pst = function (v) { return (Math.round(v * 100) / 100).toLocaleString('nb-NO') + '\u00a0%'; };
var tall = function (s) { var t = String(s).replace(/[\s\u00a0kr%]/g, '').replace(',', '.'); if (t === '') return 0; return /^\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
var KOMMUNER = NK_DATA.kommuner; // [nr, navn, sone, fylke]
var STD = { kommune: 'Oslo', per: 'aar', lonn: '600 000', ferie: 'vanlig', pensjon: '2', brukt: '0' };
var siste = null;

$a('agKommuner').innerHTML = KOMMUNER.map(function (k) { return '<option value="' + k[1] + '"></option>'; }).join('');
$a('agSone').innerHTML = SONER.map(function (s) { return '<option value="' + s.id + '">' + s.navn + ' (' + pst(s.sats).replace('\u00a0', ' ') + ')</option>'; }).join('');
var valgt = function (name) { return document.querySelector('input[name="' + name + '"]:checked').value; };
var finnKommune = function (navn) { var n = String(navn).trim().toLowerCase(); return KOMMUNER.filter(function (k) { return k[1].toLowerCase() === n; })[0]; };

function kommuneTilSone() {
  var k = finnKommune($a('agKommune').value);
  if (k) {
    $a('agSone').value = k[2];
    $a('agSoneHelp').textContent = k[1] + ' (' + k[3] + ') er i ' + sone(k[2]).navn.replace('Sone', 'sone') + '.';
  } else {
    var flere = KOMMUNER.filter(function (x) { return x[1].toLowerCase().indexOf($a('agKommune').value.trim().toLowerCase() + ' –') === 0; });
    $a('agSoneHelp').textContent = flere.length ? 'Kommunen har flere soner. Velg område i listen.' : $a('agKommune').value.trim() ? 'Fant ikke kommunen. Velg sone selv.' : '';
  }
}

function tom(msg) {
  siste = null;
  $a('agMain').textContent = '–'; $a('agSub').textContent = msg;
  ['agRLonn', 'agRFerie', 'agRPensjon', 'agRGrunnlag', 'agRAvgift', 'agRMnd', 'agRTotal', 'agRTotalMnd'].forEach(function (id) { $a(id).textContent = '–'; });
  $a('agSoner').innerHTML = ''; $a('agNote').textContent = '';
}

function calc() {
  var per = valgt('agPer'), id = $a('agSone').value, s = sone(id);
  $a('agLonnLabel').textContent = per === 'mnd' ? 'Brutto månedslønn uten feriepenger (kr)' : 'Brutto årslønn uten feriepenger (kr)';
  var landbruk = $a('agLandbruk').checked;
  $a('agBruktWrap').hidden = !(s.redusert && !landbruk);
  var lonn = tall($a('agLonn').value), pensjon = tall($a('agPensjon').value), brukt = tall($a('agBrukt').value);
  if (!(lonn > 0) || !(pensjon >= 0) || pensjon > 50 || !(brukt >= 0)) return tom('Skriv inn lønn og pensjon som tall.');
  var inn = { lonn: per === 'mnd' ? lonn * 12 : lonn, ferie: valgt('agFerie'), over60: $a('agOver60').checked, pensjon: pensjon, sone: id, landbruk: landbruk, brukt: brukt };
  var r = beregn(inn);
  siste = { inn: inn, r: r, kommune: (finnKommune($a('agKommune').value) || [])[1] || '' };
  $a('agMain').textContent = kr(r.avgift);
  $a('agSub').textContent = s.navn + ': ' + kr(r.avgift) + ' i året, eller ' + kr(r.perMnd) + ' i måneden. Den ansatte koster ' + pst(r.paaslag) + ' mer enn lønnen.';
  $a('agRLonn').textContent = kr(r.lonn);
  $a('agRFerie').textContent = kr(r.feriepenger);
  $a('agRPensjon').textContent = kr(r.pensjon);
  $a('agRGrunnlag').textContent = kr(r.grunnlag);
  $a('agRAvgiftLabel').textContent = 'Arbeidsgiveravgift (' + pst(r.sats) + ')';
  $a('agRAvgift').textContent = kr(r.avgift);
  $a('agRMnd').textContent = kr(r.perMnd);
  $a('agRTotal').textContent = kr(r.total);
  $a('agRTotalMnd').textContent = kr(r.totalMnd);
  $a('agSoner').innerHTML = SONER.map(function (z) {
    var x = beregn(Object.assign({}, inn, { sone: z.id }));
    return '<tr' + (z.id === id ? ' class="ag-valgt"' : '') + '><th scope="row">' + z.navn + '</th><td>' + pst(x.sats) + '</td><td>' + kr(x.avgift) + '</td></tr>';
  }).join('');
  var note = [];
  if (s.redusert && !landbruk) note.push(r.fribelop > 0 ? 'I sone Ia betaler du 10,6 % til fribeløpet på 850 000 kr er brukt opp. Denne lønnen bruker ' + kr(r.fribelop) + ' av fribeløpet.' : 'Fribeløpet er brukt opp, så hele grunnlaget får 14,1 %.');
  if (inn.over60) note.push('Ekstra feriepenger for ansatte over 60 år gis bare av lønn opp til 6 G (' + kr(6 * G) + ').');
  $a('agNote').textContent = note.join(' ');
}

function nullstill() {
  $a('agKommune').value = STD.kommune;
  document.querySelector('input[name="agPer"][value="' + STD.per + '"]').checked = true;
  document.querySelector('input[name="agFerie"][value="' + STD.ferie + '"]').checked = true;
  $a('agLonn').value = STD.lonn; $a('agPensjon').value = STD.pensjon; $a('agBrukt').value = STD.brukt;
  $a('agOver60').checked = false; $a('agLandbruk').checked = false;
  kommuneTilSone(); calc();
}

var inputs = document.querySelector('.ag-calc .nk-calc-inputs');
inputs.addEventListener('input', function (e) { if (e.target.id === 'agKommune') kommuneTilSone(); if (e.target.type === 'text') calc(); });
inputs.addEventListener('change', function (e) {
  if (e.target.id === 'agSone') $a('agSoneHelp').textContent = '';
  if (e.target.name === 'agPer') { var v = tall($a('agLonn').value); if (v > 0) $a('agLonn').value = Math.round(e.target.value === 'mnd' ? v / 12 : v * 12).toLocaleString('nb-NO'); }
  calc();
});
$a('agBeregn').addEventListener('click', function () { calc(); $a('agResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$a('agNullstill').addEventListener('click', function () { nullstill(); $a('agKommune').focus(); });

resultActions({
  title: 'Arbeidsgiveravgift kalkulator',
  rows: function () {
    if (!siste) return [['Resultat', 'Skriv inn lønn']];
    var i = siste.inn, r = siste.r;
    return [
      ['Kommune', siste.kommune || '–'],
      ['Sone', sone(i.sone).navn + (i.landbruk ? ' (landbruk/fiske)' : '')],
      ['Lønn per år', kr(r.lonn)],
      ['Feriepenger', kr(r.feriepenger)],
      ['Pensjonsinnskudd (' + pst(i.pensjon) + ')', kr(r.pensjon)],
      ['Avgiftsgrunnlag', kr(r.grunnlag)],
      ['Arbeidsgiveravgift (' + pst(r.sats) + ')', kr(r.avgift)],
      ['Arbeidsgiveravgift per måned', kr(r.perMnd)],
      ['Total lønnskostnad per år', kr(r.total)],
    ];
  },
  note: 'Satser for ' + AAR + ' fra Skatteetaten. Fribeløpet i sone Ia gjelder per foretak per år.',
  file: 'arbeidsgiveravgift.pdf',
});

nullstill();

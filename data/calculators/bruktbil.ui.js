// Page code for /broom-bruktbilkalkulator/. Runs in one closure after lib/bruktbil.js (beregn, DRIVSTOFF, STAND, ...)
// and lib/result-actions.js (resultActions).
var $b = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var km = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0km'; };
var pst = function (v) { return Math.round(v * 100).toLocaleString('nb-NO') + '\u00a0%'; };
var tall = function (s) { var t = String(s).replace(/[\s\u00a0krkm]/g, '').replace(',', '.'); if (t === '') return NaN; return /^\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
var IAAR = new Date().getFullYear();
var STD = { listepris: '450 000', aar: String(IAAR - 6), drivstoff: 'bensin', km: '75 000', stand: '3' };
var siste = null;

var aarOpt = [];
for (var y = IAAR; y >= IAAR - 25; y--) aarOpt.push('<option value="' + y + '">' + y + '</option>');
$b('bkAar').innerHTML = aarOpt.join('');
$b('bkDrivstoff').innerHTML = DRIVSTOFF.map(function (d) { return '<option value="' + d.id + '">' + d.navn + '</option>'; }).join('');
$b('bkStand').innerHTML = STAND.map(function (s) { return '<option value="' + s.id + '">' + s.navn + '</option>'; }).join('');

function tom(msg) {
  siste = null;
  $b('bkMain').textContent = '–'; $b('bkSub').textContent = msg; $b('bkKmHelp').textContent = '';
  ['bkSpenn', 'bkForhandler', 'bkTap', 'bkTapAar', 'bkRAndel', 'bkRKm', 'bkRStand'].forEach(function (id) { $b(id).textContent = '–'; });
  $b('bkFrem').innerHTML = '';
}

function calc() {
  var lp = tall($b('bkListepris').value), k = tall($b('bkKm').value);
  if (!(lp >= 20000) || lp > 20000000) return tom('Skriv inn listeprisen som ny, for eksempel 450 000.');
  if (!(k >= 0) || k > 1500000) return tom('Skriv inn kilometerstanden som tall.');
  var inn = { listepris: lp, arsmodell: +$b('bkAar').value, drivstoff: $b('bkDrivstoff').value, km: k, stand: +$b('bkStand').value };
  var r = beregn(inn), s = STAND.filter(function (x) { return x.id === inn.stand; })[0];
  siste = { inn: inn, r: r, s: s };
  var ar = Math.floor(r.alder);
  $b('bkMain').textContent = kr(r.privat);
  $b('bkSub').textContent = 'Bilen er ' + pst(r.privat / lp) + ' av listeprisen verdt. Hos en forhandler vil en lignende bil typisk koste rundt ' + kr(r.forhandler) + '.';
  $b('bkKmHelp').textContent = r.alder >= 1 ? 'Snittet for en bil på ' + ar + ' år er rundt ' + km(Math.round(r.forventetKm / 1000) * 1000) + ' (SSB: ' + km(SNITT_KM) + ' i året).' : '';
  $b('bkSpenn').textContent = kr(r.lav) + ' – ' + kr(r.hoy);
  $b('bkForhandler').textContent = kr(r.forhandler);
  $b('bkTap').textContent = kr(r.verditap) + ' (' + pst(r.verditap / lp) + ')';
  $b('bkTapAar').textContent = kr(r.verditapAar);
  $b('bkRAlder').textContent = 'Alder (' + (r.alder < 1 ? 'under 1 år' : ar + ' år') + ')';
  $b('bkRAndel').textContent = pst(r.andel) + ' av listeprisen';
  var kmPst = Math.round((r.kmFaktor - 1) * 100);
  $b('bkRKmLabel').textContent = 'Kilometerstand (' + km(k) + ')';
  $b('bkRKm').textContent = kmPst === 0 ? 'Ingen justering' : (kmPst > 0 ? '+' : '−') + Math.abs(kmPst) + '\u00a0%';
  var stPst = Math.round((r.standFaktor - 1) * 100);
  $b('bkStandHelp').textContent = s.tekst + '.';
  $b('bkRStandLabel').textContent = 'Stand (' + s.navn.toLowerCase() + ')';
  $b('bkRStand').textContent = stPst === 0 ? 'Ingen justering' : (stPst > 0 ? '+' : '−') + Math.abs(stPst) + '\u00a0%';
  var kmAr = r.alder >= 1 ? k / r.alder : SNITT_KM;
  $b('bkFrem').innerHTML = r.frem.map(function (f) {
    return '<tr><th scope="row">' + (IAAR + f.n) + '</th><td>' + km(Math.round((k + kmAr * f.n) / 1000) * 1000) + '</td><td>' + kr(f.verdi) + '</td></tr>';
  }).join('');
}

function nullstill() {
  $b('bkListepris').value = STD.listepris; $b('bkAar').value = STD.aar; $b('bkDrivstoff').value = STD.drivstoff;
  $b('bkKm').value = STD.km; $b('bkStand').value = STD.stand;
  calc();
}

var inputs = document.querySelector('.bk-calc .nk-calc-inputs');
inputs.addEventListener('input', function (e) { if (e.target.type === 'text') calc(); });
inputs.addEventListener('change', calc);
$b('bkBeregn').addEventListener('click', function () { calc(); $b('bkResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$b('bkNullstill').addEventListener('click', function () { nullstill(); $b('bkListepris').focus(); });

resultActions({
  title: 'Bruktbilkalkulator',
  rows: function () {
    if (!siste) return [['Resultat', 'Skriv inn listepris og kilometerstand']];
    var i = siste.inn, r = siste.r;
    return [
      ['Listepris som ny', kr(i.listepris)],
      ['Årsmodell', String(i.arsmodell)],
      ['Drivstoff', DRIVSTOFF.filter(function (d) { return d.id === i.drivstoff; })[0].navn],
      ['Kilometerstand', km(i.km)],
      ['Stand', siste.s.navn],
      ['Anslått verdi, privat salg', kr(r.privat)],
      ['Prisspenn', kr(r.lav) + ' - ' + kr(r.hoy)],
      ['Typisk pris hos forhandler', kr(r.forhandler)],
      ['Verditap siden ny', kr(r.verditap)],
      ['Anslått verdi om 1 år', kr(r.frem[0].verdi)],
    ];
  },
  note: 'Anslag fra en enkel modell, ikke en takst. Sammenlign med annonser for lignende biler.',
  file: 'bruktbil-verdi.pdf',
});

nullstill();

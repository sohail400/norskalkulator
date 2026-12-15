// /hvilken-uke-er-det/: today's ISO week, the week of any date, and the dates of any week. Maths: lib/datoer.js.
const $u = (id) => document.getElementById(id);
const tall = (n) => n.toLocaleString('nb-NO');
const fra = (s) => { const [y, m, d] = s.split('-').map(Number); return dato(y, m, d); };
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const n = new Date();
const idag = dato(n.getFullYear(), n.getMonth() + 1, n.getDate());
const ukeTekst = (aar, uke) => { const s = ukeStart(aar, uke); return `${ukedag(s)} ${datoTekst(s, s.getFullYear() !== leggTil(s, 6).getFullYear())} – ${ukedag(leggTil(s, 6))} ${datoTekst(leggTil(s, 6), true)}`; };

// today
const u = isoUke(idag);
$u('ukeIdag').textContent = `uke ${u.uke}`;
$u('ukePeriode').textContent = ukeTekst(u.aar, u.uke);
$u('ukeDagens').textContent = `${ukedag(idag)} ${datoKort(idag)}`;
$u('ukeAntall').textContent = `${ukerIAar(u.aar)} (${u.aar})`;
$u('ukeIgjen').textContent = tall(ukerIAar(u.aar) - u.uke);
$u('ukeDagNr').textContent = `${dagerMellom(dato(idag.getFullYear(), 1, 1), idag) + 1} av ${dagerMellom(dato(idag.getFullYear(), 1, 1), dato(idag.getFullYear() + 1, 1, 1))}`;

// a date → its week
function visDato() {
  const v = $u('ukeDato').value;
  if (!v) { $u('ukeDatoSvar').textContent = ''; return; }
  const d = fra(v); const w = isoUke(d);
  $u('ukeDatoSvar').innerHTML = `${ukedag(d)[0].toUpperCase() + ukedag(d).slice(1)} ${datoTekst(d, true)} er i <strong>uke ${w.uke}</strong>${w.aar !== d.getFullYear() ? ` i ${w.aar}` : ''}.`;
}
// a week → its dates
function visUke() {
  const aar = parseInt($u('ukeAar').value, 10), uke = parseInt($u('ukeNr').value, 10);
  if (!aar || !uke) { $u('ukeNrSvar').textContent = ''; return; }
  const maks = ukerIAar(aar);
  if (uke < 1 || uke > maks) { $u('ukeNrSvar').textContent = `${aar} har ${maks} uker. Velg en uke fra 1 til ${maks}.`; return; }
  $u('ukeNrSvar').innerHTML = `<strong>Uke ${uke} ${aar}</strong> er ${ukeTekst(aar, uke)}.`;
}
$u('ukeDato').value = iso(idag);
$u('ukeAar').value = u.aar; $u('ukeNr').value = u.uke;
$u('ukeDato').addEventListener('input', visDato);
$u('ukeNr').addEventListener('input', visUke);
$u('ukeAar').addEventListener('input', visUke);
visDato(); visUke();

resultActions({
  title: `Uke ${u.uke} ${u.aar}`,
  rows: () => [['I dag', $u('ukeDagens').textContent], ['Ukenummer', $u('ukeIdag').textContent], ['Uken varer', $u('ukePeriode').textContent], ['Uker i året', $u('ukeAntall').textContent]],
  note: 'Ukenummer etter ISO 8601, som brukes i Norge.',
  file: `uke-${u.uke}-${u.aar}.pdf`,
});

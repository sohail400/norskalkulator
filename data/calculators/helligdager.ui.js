// /helligdager/: Norway's public holidays for a chosen year, the next holiday, and working days. Maths: lib/datoer.js.
const $h = (id) => document.getElementById(id);
const stor = (s) => s[0].toUpperCase() + s.slice(1);
const n = new Date();
const idag = dato(n.getFullYear(), n.getMonth() + 1, n.getDate());
const iAar = idag.getFullYear();

// next holiday from today (this year or the next)
const neste = [...helligdager(iAar), ...helligdager(iAar + 1)].find((h) => dagerMellom(idag, h.dato) >= 0);
const igjen = dagerMellom(idag, neste.dato);
$h('hdNeste').textContent = neste.navn;
$h('hdOm').textContent = `${stor(ukedag(neste.dato))} ${datoTekst(neste.dato, true)} – ${igjen === 0 ? 'i dag' : igjen === 1 ? 'i morgen' : `om ${igjen} dager`}`;

for (let y = iAar - 1; y <= iAar + 5; y++) $h('hdAar').add(new Option(String(y), String(y), false, y === iAar));

function vis() {
  const aar = parseInt($h('hdAar').value, 10);
  const liste = helligdager(aar);
  $h('hdTittel').textContent = `Helligdager ${aar}`;
  $h('hdListe').innerHTML = liste.map((h) => {
    const helg = ukedagNr(h.dato) >= 6;
    const cls = [helg ? 'nk-hd-helg' : '', +h.dato === +neste.dato ? 'nk-hd-neste' : ''].filter(Boolean).join(' ');
    return `<tr${cls ? ` class="${cls}"` : ''}><td>${h.navn}</td><td>${ukedag(h.dato).slice(0, 3)}. ${datoKort(h.dato).slice(0, 6)}</td></tr>`;
  }).join('');
  const inn = inneklemteDager(aar);
  $h('hdAntall').textContent = String(liste.length);
  $h('hdHverdag').textContent = String(friHverdager(aar));
  $h('hdArbeid').textContent = String(arbeidsdager(aar));
  $h('hdInneklemt').textContent = inn.length ? inn.map((d) => datoKort(d)).join(', ') : 'Ingen';
}
$h('hdAar').addEventListener('change', vis);
vis();

resultActions({
  title: 'Helligdager i Norge',
  rows: () => [
    ['År', $h('hdAar').value],
    ...helligdager(parseInt($h('hdAar').value, 10)).map((h) => [h.navn, `${ukedag(h.dato)} ${datoKort(h.dato)}`]),
    ['Arbeidsdager (man–fre)', $h('hdArbeid').textContent],
    ['Inneklemte dager', $h('hdInneklemt').textContent],
  ],
  note: 'Helligdager i Norge etter helligdagsloven og loven om 1. og 17. mai.',
  file: 'helligdager.pdf',
});

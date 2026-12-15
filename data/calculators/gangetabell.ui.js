// /gangetabell/: show a times table and practise. Maths: lib/gangetabell.js.
const $g = (id) => document.getElementById(id);
const valg = (sel, opts, verdi) => { sel.innerHTML = opts.map(([v, t]) => `<option value="${v}"${v === verdi ? ' selected' : ''}>${t}</option>`).join(''); };
valg($g('gtTabell'), Array.from({ length: 20 }, (_, i) => [String(i + 1), `${i + 1}-gangen`]), '7');
valg($g('gtOv'), [['alle', 'Lille gangetabell (1–10)'], ...Array.from({ length: 10 }, (_, i) => [String(i + 1), `Bare ${i + 1}-gangen`])], 'alle');

function visTabell() {
  const n = parseInt($g('gtTabell').value, 10), til = parseInt($g('gtTil').value, 10);
  $g('gtListe').innerHTML = gangerad(n, til).map(([i, p]) => `<li>${i} · ${n} = <strong>${p}</strong></li>`).join('');
}
$g('gtTabell').addEventListener('change', visTabell);
$g('gtTil').addEventListener('change', visTabell);
visTabell();

let oppgave = null, riktige = 0, forsok = 0, rad = 0;
const tabeller = () => ($g('gtOv').value === 'alle' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [parseInt($g('gtOv').value, 10)]);
function neste() {
  oppgave = nyOppgave(tabeller(), oppgave);
  $g('gtOppgave').textContent = `${oppgave.a} · ${oppgave.b}`;
  $g('gtSvar').value = '';
}
$g('gtForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const t = $g('gtSvar').value;
  if (t.trim() === '') { $g('gtTilbake').className = 'nk-gt-tilbake'; $g('gtTilbake').textContent = 'Skriv inn et svar først.'; return; }
  forsok++;
  if (riktigSvar(oppgave, t)) { riktige++; rad++; $g('gtTilbake').className = 'nk-gt-tilbake ok'; $g('gtTilbake').textContent = `Riktig! ${oppgave.a} · ${oppgave.b} = ${oppgave.svar}.`; }
  else { rad = 0; $g('gtTilbake').className = 'nk-gt-tilbake feil'; $g('gtTilbake').textContent = `Ikke helt. ${oppgave.a} · ${oppgave.b} = ${oppgave.svar}.`; }
  $g('gtRiktige').textContent = riktige; $g('gtForsok').textContent = forsok; $g('gtRad').textContent = rad;
  neste();
  $g('gtSvar').focus();
});
$g('gtOv').addEventListener('change', neste);
neste();

resultActions({
  title: 'Gangetabell',
  rows: () => { const n = parseInt($g('gtTabell').value, 10); return gangerad(n, parseInt($g('gtTil').value, 10)).map(([i, p]) => [`${i} · ${n}`, String(p)]); },
  note: 'Gangetabell fra norskalkulator.com',
  file: 'gangetabell.pdf',
});

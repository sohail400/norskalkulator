// Times tables for /gangetabell/: used by the page text (build time) and the calculator (browser).

/** The `n` times table: [[1, n], [2, 2n], …, [til, til·n]] */
export function gangerad(n, til = 10) { return Array.from({ length: til }, (_, i) => [i + 1, n * (i + 1)]); }

/** A random task from the tables in `tabeller` (factors 1–10), never the same as `forrige`. rnd: () => [0, 1) */
export function nyOppgave(tabeller, forrige, rnd = Math.random) {
  for (let i = 0; i < 20; i++) {
    const a = tabeller[Math.floor(rnd() * tabeller.length)];
    const b = 1 + Math.floor(rnd() * 10);
    const [x, y] = rnd() < 0.5 ? [a, b] : [b, a];
    if (!forrige || x !== forrige.a || y !== forrige.b) return { a: x, b: y, svar: x * y };
  }
  return { a: tabeller[0], b: 1, svar: tabeller[0] };
}

/** Is `tekst` (what the user typed) the right answer? */
export function riktigSvar(oppgave, tekst) { return String(tekst).trim() !== '' && Number(String(tekst).trim()) === oppgave.svar; }

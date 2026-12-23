// Morse code for /morsekode/ (new page, owner's request 2026-12-23): used by the page text
// (data/pages/morsekode.js) and, with `export` stripped, by the translator in the browser.
// Sources (checked 2026-12-23):
//  - ITU-R M.1677-1 «International Morse code»: letters, é, figures, punctuation; dash = 3 dots, gaps 1/3/7 dots.
//  - Norwegian letters Æ Ø Å: LB1VD (Norwegian radio amateur page) «Det internasjonale morsealfabetet (+ norske tegn)».
//  - snl.no/morsetegn: the Norwegian variant has Æ, Ø and Å; SOS.

export const BOKSTAVER = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
  N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  Æ: '.-.-', Ø: '---.', Å: '.--.-', É: '..-..',
};
export const TALL = { 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', 0: '-----' };
export const TEGN = { '.': '.-.-.-', ',': '--..--', ':': '---...', '?': '..--..', "'": '.----.', '-': '-....-', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '"': '.-..-.', '=': '-...-', '+': '.-.-.', '@': '.--.-.' };
export const TABELL = { ...BOKSTAVER, ...TALL, ...TEGN };
const TILBAKE = Object.fromEntries(Object.entries(TABELL).map(([t, k]) => [k, t]));

/** Text -> Morse: letters separated by a space, words by " / ". ukjent: characters with no code. */
export function tilMorse(tekst) {
  const ukjent = new Set();
  const kode = String(tekst).toUpperCase().replace(/[’‘]/g, "'").replace(/[“”«»]/g, '"').replace(/[–—]/g, '-').split(/\s+/).filter(Boolean)
    .map((ord) => [...ord].map((t) => { if (!TABELL[t]) ukjent.add(t); return TABELL[t] || ''; }).filter(Boolean).join(' '))
    .filter(Boolean).join(' / ');
  return { kode, ukjent: [...ukjent] };
}

/** Morse -> text. Accepts · • * for dot, – — − _ for dash, and / | or three spaces between words. */
export function fraMorse(kode) {
  const ukjent = new Set();
  const tekst = String(kode).replace(/…/g, '...').replace(/[·•∙*]/g, '.').replace(/[–—−_]/g, '-').trim().split(/\s*[/|]\s*|\s{3,}|\n+/).filter(Boolean)
    .map((ord) => ord.trim().split(/\s+/).map((k) => { if (!TILBAKE[k]) { ukjent.add(k); return '?'; } return TILBAKE[k]; }).join(''))
    .join(' ');
  return { tekst, ukjent: [...ukjent] };
}

/** Tone on/off times in units (one dot = 1) for playback. */
export function signaler(kode) {
  const ut = [];
  let t = 0;
  for (const c of kode) {
    if (c === '.' || c === '-') { const l = c === '.' ? 1 : 3; ut.push([t, l]); t += l + 1; }
    else if (c === ' ') t += 2; // with the unit after the last signal: 3 between letters
    else if (c === '/') t += 2; // " / " then gives 7 between words
  }
  return { toner: ut, lengde: Math.max(0, t - 1) };
}

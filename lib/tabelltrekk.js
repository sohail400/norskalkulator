// Tabelltrekk 2026: monthly tax withholding for one table and one gross salary. Pure functions, no page code.
// Same method and rates as Skatteetaten's trekktabeller, moved unchanged from the original calculator.
// The page's calculator script is built from this file (scripts/pages-layer.mjs), so there is only one copy of the maths.
// Tested against Skatteetaten's official tables in tests/tabelltrekk.mjs.

export const RATES = {
  year: 2026,
  personfradrag: 114540,
  trinn: [[226100, 1.7], [318300, 4], [725050, 13.7], [980100, 16.8], [1467200, 17.8]],
  trygdeavgift: 7.6, trygdeFriGrense: 99650, trygdeOpptrapping: 25,
  // the tables use minstefradrag reduced by 12 % (46 % / 95 700 kr in the tax return)
  minstefradrag: 40.48, minstefradragMaks: 84216,
  minstefradragSjo: 46, minstefradragSjoMaks: 95700,
  standardfradragSjo: 10, standardfradragSjoMaks: 40000,
  sjomannsfradrag: 30, sjomannsfradragMaks: 86300,
  kommune: 13.75, felles: 8.25,
};

export function trinnskatt(inntekt) {
  let sum = 0;
  RATES.trinn.forEach(([fra, sats], i) => {
    const til = RATES.trinn[i + 1] ? RATES.trinn[i + 1][0] : Infinity;
    if (inntekt > fra) sum += (Math.min(inntekt, til) - fra) * sats / 100;
  });
  return Math.round(sum);
}

export function trygdeavgift(inntekt) {
  if (inntekt < RATES.trygdeFriGrense) return 0;
  const hoyGrense = Math.round((RATES.trygdeFriGrense * RATES.trygdeOpptrapping) / (RATES.trygdeOpptrapping - RATES.trygdeavgift));
  if (inntekt > hoyGrense) return Math.round(inntekt * RATES.trygdeavgift / 100);
  return Math.round((inntekt - RATES.trygdeFriGrense) * RATES.trygdeOpptrapping / 100);
}

/** What a table number means. 8000-serien: fradrag, 9000-serien: tillegg (negative fradrag). */
export function tabell(nr) {
  nr = Number(nr);
  if (nr === 7150 || nr === 7160) return { type: 'spesial', fradrag: 0, trygd: nr === 7150, maneder: 12 };
  if (nr === 7170) return { type: 'spesial', fradrag: 0, trygd: false, maneder: 10.5 };
  if (nr === 100 || nr === 101) return { type: 'sjo', fradrag: 0, trygd: nr === 101, maneder: 12 };
  if (nr >= 9010 && nr <= 9400) return { type: 'vanlig', fradrag: -(nr - 9000) * 1000, trygd: true, maneder: 10.5 };
  if (nr >= 8000 && nr <= 8400) return { type: 'vanlig', fradrag: (nr - 8000) * 1000, trygd: true, maneder: 10.5 };
  return { type: 'vanlig', fradrag: 0, trygd: true, maneder: 10.5 }; // old 7100-tables: estimate with table 8000
}

/** Every step of the calculation, so the page text can show the same numbers as the calculator. */
export function beregn(nr, manedslonn) {
  const t = tabell(nr);
  const sjo = t.type === 'sjo';
  const brutto = Math.max(0, Math.floor(manedslonn));
  const grunnlag = Math.floor(brutto / 100) * 100 + 50; // middle of the table's 100-kroner step
  const arsinntekt = Math.round(grunnlag * (t.type === 'vanlig' ? 12.12 : 12));
  const minstefradrag = Math.min(
    Math.round(arsinntekt * (sjo ? RATES.minstefradragSjo : RATES.minstefradrag) / 100),
    sjo ? RATES.minstefradragSjoMaks : RATES.minstefradragMaks, arsinntekt);
  const sjofradrag = sjo
    ? Math.min(Math.round(arsinntekt * RATES.standardfradragSjo / 100), RATES.standardfradragSjoMaks)
      + Math.min(Math.round(arsinntekt * RATES.sjomannsfradrag / 100), RATES.sjomannsfradragMaks) : 0;
  const alminnelig = Math.max(0, arsinntekt - minstefradrag - t.fradrag - sjofradrag - RATES.personfradrag);
  const skattAlminnelig = Math.round(alminnelig * RATES.kommune / 100) + Math.round(alminnelig * RATES.felles / 100);
  const trinn = trinnskatt(arsinntekt);
  const trygd = t.trygd ? trygdeavgift(arsinntekt) : 0;
  const arsskatt = skattAlminnelig + trinn + trygd;
  const trekk = Math.min(brutto, sjo ? Math.floor(arsskatt / t.maneder) : Math.round(arsskatt / t.maneder));
  return { brutto, arsinntekt, minstefradrag, fradrag: t.fradrag, alminnelig, skattAlminnelig, trinnskatt: trinn, trygdeavgift: trygd, arsskatt, maneder: t.maneder, trekk, netto: brutto - trekk };
}

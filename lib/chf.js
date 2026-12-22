// CHF til NOK for /chf-til-nok-kalkulator/ (new page, owner's request 2026-12-22). Inlined into the page script by
// components/ToolPage.jsx; also used by scripts/make-chf.mjs (snapshot data/chf.json) and the page text.
// Rates: Norges Bank, exchange rates (midtkurser), open API data.norges-bank.no. Norges Bank quotes CHF as NOK per
// 100 CHF (series attribute UNIT_MULT = 2): lesSerie divides by 10^UNIT_MULT, so every rate here is NOK per 1 CHF.
// B = daily (bankdager), M = monthly average, A = yearly average.

export const API_DAG = 'https://data.norges-bank.no/api/data/EXR/B.CHF.NOK.SP?format=sdmx-json&lastNObservations=2&locale=no';
export const API_MND = 'https://data.norges-bank.no/api/data/EXR/M.CHF.NOK.SP?format=sdmx-json&lastNObservations=12&locale=no';
export const API_AAR = 'https://data.norges-bank.no/api/data/EXR/A.CHF.NOK.SP?format=sdmx-json&startPeriod=2015&locale=no';

/** Norges Bank SDMX-JSON with one series -> [[period, NOK per 1 CHF], ...] oldest first */
export function lesSerie(json) {
  const tider = json.data.structure.dimensions.observation[0].values.map((v) => v.id);
  const [noekkel, ser] = Object.entries(json.data.dataSets[0].series)[0];
  const attr = json.data.structure.attributes.series;
  const i = attr.findIndex((a) => a.id === 'UNIT_MULT');
  if (i < 0 || !noekkel) throw new Error('UNIT_MULT');
  const enhet = 10 ** Number(attr[i].values[ser.attributes[i]].id);
  return Object.entries(ser.observations).map(([n, v]) => [tider[Number(n)], Math.round((Number(v[0]) / enhet) * 1e6) / 1e6]).filter((r) => r[1] > 0).sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

/** daily series -> { dato, kurs, forrige, forrigeDato } */
export function dagskurs(rader) {
  const n = rader[rader.length - 1], f = rader[rader.length - 2];
  return { dato: n[0], kurs: n[1], forrige: f ? f[1] : null, forrigeDato: f ? f[0] : null };
}

/** amount in CHF -> NOK (retning 'chf') or NOK -> CHF ('nok'), with an optional mark-up in percent (you get less) */
export function omregn(kurs, belop, retning, paslag = 0) {
  if (!(kurs > 0) || !(belop >= 0)) return null;
  const brutto = retning === 'nok' ? belop / kurs : belop * kurs;
  const netto = brutto * (1 - Math.max(0, Math.min(50, paslag || 0)) / 100);
  return { brutto, netto };
}

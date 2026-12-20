// Dollar til NOK for /dollar-til-nok-kalkulator/. Inlined into the page script by components/ToolPage.jsx; also used by
// scripts/make-dollar.mjs (snapshot data/dollar.json) and the page text.
// Rates: Norges Bank, exchange rates (midtkurser), open API data.norges-bank.no. USD is quoted as NOK per 1 USD.
// B = daily (bankdager), M = monthly average, A = yearly average.

export const API_DAG = 'https://data.norges-bank.no/api/data/EXR/B.USD.NOK.SP?format=sdmx-json&lastNObservations=2&locale=no';
export const API_MND = 'https://data.norges-bank.no/api/data/EXR/M.USD.NOK.SP?format=sdmx-json&lastNObservations=12&locale=no';
export const API_AAR = 'https://data.norges-bank.no/api/data/EXR/A.USD.NOK.SP?format=sdmx-json&startPeriod=2015&locale=no';

/** Norges Bank SDMX-JSON with one series -> [[period, rate], ...] oldest first */
export function lesSerie(json) {
  const tider = json.data.structure.dimensions.observation[0].values.map((v) => v.id);
  const ser = Object.values(json.data.dataSets[0].series)[0];
  return Object.entries(ser.observations).map(([i, v]) => [tider[Number(i)], Number(v[0])]).filter((r) => r[1] > 0).sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

/** daily series -> { dato, kurs, forrige, forrigeDato } */
export function dagskurs(rader) {
  const n = rader[rader.length - 1], f = rader[rader.length - 2];
  return { dato: n[0], kurs: n[1], forrige: f ? f[1] : null, forrigeDato: f ? f[0] : null };
}

/** amount in USD -> NOK (retning 'usd') or NOK -> USD ('nok'), with an optional mark-up in percent (you get less) */
export function omregn(kurs, belop, retning, paslag = 0) {
  if (!(kurs > 0) || !(belop >= 0)) return null;
  const brutto = retning === 'nok' ? belop / kurs : belop * kurs;
  const netto = brutto * (1 - Math.max(0, Math.min(50, paslag || 0)) / 100);
  return { brutto, netto };
}

// Valuta kalkulator for /valuta-kalkulator/. Inlined into the page script by components/ToolPage.jsx; also used by
// scripts/make-valuta.mjs (snapshot in data/valuta.json) and the page text.
// Rates: Norges Bank, daily exchange rates (midtkurser), open API data.norges-bank.no. A rate is NOK per 1 or per 100
// units of the currency (attribute UNIT_MULT); kurs() below is always NOK per 1 unit.

export const API = 'https://data.norges-bank.no/api/data/EXR/B..NOK.SP?format=sdmx-json&lastNObservations=2&locale=no';
// shown first in the lists, in this order
export const POPULAER = ['USD', 'EUR', 'GBP', 'SEK', 'DKK', 'PLN', 'CHF', 'JPY', 'THB', 'CAD', 'AUD', 'ISK', 'TRY', 'CNY'];
const IKKE_VALUTA = ['TWI', 'I44', 'XDR']; // indices and SDR, not currencies you can exchange

/** Norges Bank SDMX-JSON -> { dato, kurser: { USD: { navn, kurs, forrige, forrigeDato } } }, only series updated on the newest date */
export function lesNorgesBank(json) {
  const s = json.data.structure;
  const dimS = s.dimensions.series;
  const iQ = dimS.findIndex((d) => d.id === 'BASE_CUR');
  const tider = s.dimensions.observation[0].values.map((v) => v.id);
  const attr = s.attributes.series;
  const iMult = attr.findIndex((a) => a.id === 'UNIT_MULT');
  const rader = [];
  for (const [key, ser] of Object.entries(json.data.dataSets[0].series)) {
    const k = key.split(':').map(Number);
    const cur = dimS[iQ].values[k[iQ]];
    if (IKKE_VALUTA.includes(cur.id)) continue;
    const mult = 10 ** Number(attr[iMult].values[ser.attributes[iMult]].id || 0);
    const obs = Object.entries(ser.observations).map(([i, v]) => ({ dato: tider[Number(i)], kurs: Number((Number(v[0]) / mult).toPrecision(10)) })).sort((a, b) => (a.dato < b.dato ? 1 : -1));
    if (!obs.length || !(obs[0].kurs > 0)) continue;
    rader.push({ id: cur.id, navn: cur.name, kurs: obs[0].kurs, dato: obs[0].dato, forrige: obs[1] ? obs[1].kurs : null, forrigeDato: obs[1] ? obs[1].dato : null });
  }
  const dato = rader.reduce((m, r) => (r.dato > m ? r.dato : m), '');
  const kurser = {};
  rader.filter((r) => r.dato === dato).forEach((r) => { kurser[r.id] = { navn: r.navn, kurs: r.kurs, forrige: r.forrige, forrigeDato: r.forrigeDato }; });
  return { dato, kurser };
}

/** NOK per 1 unit of code (NOK itself = 1) */
export function kurs(data, kode) {
  if (kode === 'NOK') return 1;
  const k = data.kurser[kode];
  return k ? k.kurs : null;
}

/** amount in fra -> til, through NOK, with an optional mark-up in percent (the buyer gets less) */
export function omregn(data, belop, fra, til, paslag = 0) {
  const a = kurs(data, fra), b = kurs(data, til);
  if (!a || !b || !(belop >= 0)) return null;
  const rate = a / b; // 1 fra = rate til
  const brutto = belop * rate;
  const netto = brutto * (1 - Math.max(0, Math.min(50, paslag || 0)) / 100);
  return { rate, omvendt: 1 / rate, brutto, netto };
}

/** change in percent of 1 fra in til since the previous banking day, or null */
export function endring(data, fra, til) {
  const f = (kode, felt) => (kode === 'NOK' ? 1 : data.kurser[kode] && data.kurser[kode][felt]);
  const na = f(fra, 'kurs') / f(til, 'kurs'), for_ = f(fra, 'forrige') / f(til, 'forrige');
  return isFinite(na) && isFinite(for_) && for_ > 0 ? (na / for_ - 1) * 100 : null;
}

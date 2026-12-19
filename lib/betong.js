// Concrete volume and dry-mix sacks. Used by data/pages/betong-kalkulator.js (page text) and, with `export` stripped,
// inlined into the page's calculator script (components/ToolPage.jsx).
// Sack yield: product data sheets for B20 tørrbetong, checked 2026-12-19: SOLID Støp B20 "25 kilo gir ca. 12,5 liter
// ferdig masse", water 2,2–2,8 l per sack; FXA tørrbetong B20 "1 sekk (25 kg) gir ca. 13 liter ferdig masse", water
// ca. 2,0 (jordfuktig) – 3,0 (støpekonsistens) l per sack. Default: 12,5 l per 25 kg (the lower, safer figure).

export const SEKK_KG = 25;
export const LITER_PER_SEKK = 12.5;
export const VANN_PER_SEKK = [2, 3]; // litres, from the data sheets above

export const FORMER = {
  plate: { navn: 'Plate eller gulv' },
  fundament: { navn: 'Stripefundament eller såle' },
  rund: { navn: 'Rund søyle eller pilar' },
  firkant: { navn: 'Punktfundament (firkantet)' },
};

/** Volume in m³ of one piece. Lengths in cm except plate/fundament length and width in m. */
export function volum(form, { lengde = 0, bredde = 0, hoyde = 0, diameter = 0 }) {
  const pos = (v) => Math.max(0, Number(v) || 0);
  switch (form) {
    case 'plate': return pos(lengde) * pos(bredde) * pos(hoyde) / 100; // m × m × cm
    case 'fundament': return pos(lengde) * pos(bredde) / 100 * pos(hoyde) / 100; // m × cm × cm
    case 'rund': return Math.PI * (pos(diameter) / 200) ** 2 * pos(hoyde) / 100; // cm, cm
    case 'firkant': return pos(lengde) / 100 * pos(bredde) / 100 * pos(hoyde) / 100; // cm × cm × cm
    default: return 0;
  }
}

/**
 * form + mål, antall pieces, svinn % extra, literPerSekk (yield of one 25 kg sack), prisSekk (kr, optional).
 */
export function beregn({ form = 'plate', mal = {}, antall = 1, svinn = 0, literPerSekk = LITER_PER_SEKK, prisSekk = 0 }) {
  const n = Math.max(0, Math.round(Number(antall) || 0));
  const netto = volum(form, mal) * n;
  const m3 = netto * (1 + Math.max(0, Number(svinn) || 0) / 100);
  const liter = m3 * 1000;
  const lps = Number(literPerSekk) > 0 ? Number(literPerSekk) : LITER_PER_SEKK;
  const sekker = liter > 0 ? Math.ceil(liter / lps - 1e-9) : 0;
  const kg = sekker * SEKK_KG;
  return {
    netto, m3, liter, sekker, kg, storsekker: Math.ceil(kg / 1000 - 1e-9),
    vann: [sekker * VANN_PER_SEKK[0], sekker * VANN_PER_SEKK[1]],
    pris: prisSekk > 0 ? sekker * prisSekk : 0,
    sekkerPerM3: 1000 / lps,
  };
}

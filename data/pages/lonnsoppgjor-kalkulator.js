// All content of https://norskalkulator.com/lonnsoppgjor-kalkulator/ (new page, owner's request 2026-12-20), rendered by
// components/ToolPage.jsx. Every amount is calculated with lib/lonnsoppgjor.js (same code as the calculator). Figures
// from NHO (2026 settlement, rammebetraktning 2025) and Norsk Industri (rammebetraktning 2024), checked 2026-12-20.
// New settlement: add a row to RAMMER in lib/lonnsoppgjor.js, update KPI_ANSLAG, the texts below and `updated`.
import { RAMMER, KPI_ANSLAG, TIMER_PER_AAR, beregn } from '../../lib/lonnsoppgjor.js';

const site = 'https://norskalkulator.com';
const NHO_2026 = 'https://www.nho.no/lonn-og-tariff/lonnsoppgjoret/artikler/2026/lonnsoppgjoret2026/';
const NHO_2025 = 'https://nho.no/contentassets/c161d04c45f74748a01f563275af8a2a/rammebetraktning-2025.pdf';
const NI_2024 = 'https://www.norskindustri.no/siteassets/dokumenter/tariffavtaler/2024/rammebetraktning-2024-ok.pdf';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const pst = (v) => `${(Math.round(v * 100) / 100).toLocaleString('nb-NO')} %`;
const pp = (v) => `${v.toLocaleString('nb-NO')} prosentpoeng`;

const [aar, ramme, , overheng, tariff] = RAMMER[0];
const glidning = Math.round((ramme - overheng - tariff) * 10) / 10;
const kpi = KPI_ANSLAG.kpi;
const eks = beregn({ lonn: 600000, per: 'aar', type: 'prosent', verdi: ramme, virk: 4, utbet: 5, kpi });
const eksEtter = beregn({ lonn: 600000, per: 'aar', type: 'prosent', verdi: ramme, virk: 4, utbet: 7, kpi });
const eksTime = beregn({ lonn: 500000, per: 'aar', type: 'time', verdi: 10, virk: 3, utbet: 3, kpi });
const eksLav = beregn({ lonn: 600000, per: 'aar', type: 'prosent', verdi: 2.5, virk: 4, utbet: 4, kpi });

const page = {
  slug: 'lonnsoppgjor-kalkulator',
  published: '2026-12-20T23:00:00+01:00',
  updated: '2026-12-20T23:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: `Lønnsoppgjør kalkulator ${aar} – hva blir ny lønn?`,
  description: `Regn ut ny lønn etter lønnsoppgjøret: ny årslønn og månedslønn, etterbetaling og reallønn. Rammen i frontfaget ${aar} er ${pst(ramme)}.`,
  h1: 'Lønnsoppgjør kalkulator',
  breadcrumb: 'Lønnsoppgjør kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Rammen i lønnsoppgjøret ${aar} er ${pst(ramme)}, ifølge NHO. Med en årslønn på ${kr(600000)} gir ${pst(ramme)} ${kr(eks.okning)} mer i året, eller ${kr(eks.okningMnd)} mer i måneden før skatt. Rammen er et anslag for gjennomsnittlig lønnsvekst, ikke et tillegg alle får. Skriv inn ditt eget tillegg i kalkulatoren.`,
  calculator: {
    file: 'lonnsoppgjor', // data/calculators/lonnsoppgjor.{html,css,ui.js}
    math: 'lib/lonnsoppgjor.js',
    name: 'Lønnsoppgjør kalkulator',
    description: 'Regner ut ny årslønn og månedslønn etter lønnsoppgjøret, med tillegg i prosent, kroner per år eller kroner per time, etterbetaling og reallønnsvekst.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: `Lønnsoppgjøret ${aar}: rammen er ${pst(ramme)}`,
      html: `<p>Frontfaget, med Norsk Industri og Fellesforbundet, ble enige i april ${aar} etter at de godtok en skisse fra riksmekleren. Ifølge NHO gir oppgjøret en ramme på ${pst(ramme)} årslønnsvekst for industrien.</p>
<p>Rammen er satt sammen av tre deler. For industriarbeidere i NHO-området står overhenget fra året før for ${pp(overheng)}, og tilleggene i årets oppgjør for ${pp(tariff)}. Resten, ${pp(glidning)}, er anslått lønnsglidning, altså lokale tillegg og annen lønnsvekst utover tarifftilleggene.</p>
<p>Det tekniske beregningsutvalget (TBU) har anslått at prisene stiger ${pst(kpi)} i ${aar}. Lønnsvekst på ${pst(ramme)} gir da en reallønnsvekst på ${pst(eks.real)}.</p>`,
    },
    {
      h2: 'Hva betyr rammen for lønnen din?',
      html: `<p>Rammen er et anslag for den gjennomsnittlige lønnsveksten gjennom året. Den er ikke et tak eller et gulv for den enkelte. Noen får mer, andre mindre, avhengig av tariffavtalen og lokale forhandlinger.</p>
<p>Regner du med at lønnen din øker like mye som rammen, ser det slik ut med ${kr(600000)} i årslønn:</p>`,
      table: {
        caption: `Eksempel: ${kr(600000)} i årslønn og ${pst(ramme)} tillegg`,
        head: ['', 'Før', 'Etter'],
        rows: [
          ['Årslønn', kr(eks.aarslonn), kr(eks.ny)],
          ['Månedslønn', kr(eks.gammelMnd), kr(eks.nyMnd)],
          ['Økning per måned', '', kr(eks.okningMnd)],
        ],
      },
      after: `<p>Får du ${pst(2.5)} i stedet, blir økningen ${kr(eksLav.okning)} i året. Med ${pst(kpi)} prisvekst er det en reallønnsvekst på ${pst(eksLav.real)}.</p>`,
    },
    {
      h2: 'Etterbetaling av lønnstillegget',
      html: `<p>Tillegget gjelder ofte fra en virkningsdato som ligger før oppgjøret er ferdig. Da får du etterbetalt forskjellen for månedene mellom virkningsdatoen og den første lønnen med nytt tillegg.</p>
<p>Eksempel: Tillegget på ${pst(ramme)} gjelder fra 1. mai, men kommer først med lønnen i august. Med ${kr(600000)} i årslønn får du da ${kr(eksEtter.etterbetaling)} i etterbetaling for mai, juni og juli (${eksEtter.mndEtter} × ${kr(eksEtter.okningMnd)}). Etterbetalingen beskattes som vanlig lønn.</p>`,
    },
    {
      h2: 'Tillegg i kroner per time',
      html: `<p>Mange tariffavtaler gir tillegg i kroner per time i stedet for prosent. Kalkulatoren regner kronetillegg per time om til årslønn med ${TIMER_PER_AAR.toLocaleString('nb-NO').replace(/\s/g, ' ')} timer i året, som er 37,5 timer i uken i 52 uker. Et tillegg på 10 kr timen blir da ${kr(eksTime.okning)} i året. For en årslønn på ${kr(500000)} er det ${pst(eksTime.prosent)}.</p>
<p>Et likt kronetillegg gir høyere prosentvis økning for dem som tjener minst. Har du en annen arbeidstid, kan du gange timetillegget med timene dine selv og velge «Kr per år».</p>`,
    },
    {
      h2: 'Rammen i frontfaget de siste årene',
      html: '<p>Hovedoppgjør er i partallsår, da forhandles hele tariffavtalen. I mellomoppgjør i oddetallsår forhandles bare lønn. Tabellen viser rammen NHO, i forståelse med LO, har anslått etter frontfagsoppgjøret.</p>',
      table: {
        caption: 'Ramme for årslønnsvekst i industrien (NHO-området)',
        head: ['År', 'Oppgjør', 'Ramme', 'Overheng, industriarbeidere'],
        rows: RAMMER.map(([a, r, type, o]) => [String(a), type, pst(r), pp(o).replace(' prosentpoeng', ' pp')]),
      },
      after: '<p>Rammen fra frontfaget er normen for de andre forhandlingsområdene, som stat, kommune og varehandel. Hvor mye du får, avhenger av hvilken tariffavtale du har, og av lokale forhandlinger.</p>',
    },
    {
      h2: 'Ord du møter i lønnsoppgjøret',
      html: `<ul>
<li><strong>Frontfaget</strong> er industrien som er konkurranseutsatt mot utlandet. Den forhandler først, og resultatet er norm for resten.</li>
<li><strong>Rammen</strong> er anslått årslønnsvekst for industrien samlet, fra januar til desember.</li>
<li><strong>Overheng</strong> er hvor mye lønnsnivået ved slutten av fjoråret ligger over snittet for fjoråret. Den delen av lønnsveksten har du allerede fått.</li>
<li><strong>Lønnsglidning</strong> er lønnsvekst utover tarifftilleggene, for eksempel lokale tillegg og opprykk.</li>
<li><strong>Reallønn</strong> er lønn justert for prisvekst. Stiger lønnen mer enn prisene, øker kjøpekraften.</li>
</ul>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om lønnsoppgjøret',
  faqs: [
    { q: `Hva er rammen i lønnsoppgjøret ${aar}?`, a: `Rammen i frontfaget er ${pst(ramme)}, ifølge NHO. I ${RAMMER[1][0]} var den også ${pst(RAMMER[1][1])}.` },
    { q: `Får alle ${pst(ramme)} i lønnsøkning?`, a: 'Nei. Rammen er et anslag for gjennomsnittlig årslønnsvekst. Den er verken et tak eller et gulv, og noe av den er overheng fra året før.' },
    { q: `Hvor mye er ${pst(ramme)} av ${kr(600000)}?`, a: `${pst(ramme)} av ${kr(600000)} er ${kr(eks.okning)} i året, eller ${kr(eks.okningMnd)} i måneden. Ny årslønn blir ${kr(eks.ny)}.` },
    { q: 'Hvordan regner jeg ut etterbetaling?', a: 'Gang økningen per måned med antall måneder fra virkningsdatoen til den første lønnen med nytt tillegg. Kalkulatoren gjør det for deg.' },
    { q: 'Hva er reallønnsvekst?', a: `Reallønnsvekst er lønnsvekst justert for prisvekst. Med ${pst(ramme)} lønnsvekst og ${pst(kpi)} prisvekst blir reallønnsveksten ${pst(eks.real)}.` },
    { q: 'Er lønnsøkningen før eller etter skatt?', a: 'Tilleggene i lønnsoppgjøret er før skatt. Hva du sitter igjen med, avhenger av marginalskatten din.' },
  ],

  sources: [
    { name: `NHO: Lønnsoppgjøret ${aar}: Enighet i frontfaget`, url: NHO_2026 },
    { name: 'NHO: Vurderinger rundt rammen fra mellomoppgjøret 2025 (PDF)', url: NHO_2025 },
    { name: 'Norsk Industri: Rammebetraktning 2024 (PDF)', url: NI_2024 },
  ],

  next: ['marginalskatt-kalkulator', 'loennsutvikling-kalkulator', 'kpi-kalkulator-lonn'], // "Neste steg" under the result
  more: ['lonnskalkulator', 'manedslonn-kalkulator', 'timelonn-kalkulator', 'feriepengekalkulator', 'skattekalkulator', 'brutto-vs-netto'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Marginalskatt kalkulator', text: 'Se hva tillegget gir etter skatt.', url: `${site}/marginalskatt-kalkulator/` },
    { name: 'Lønnsutvikling kalkulator', text: 'Lønnen din over flere år.', url: `${site}/loennsutvikling-kalkulator/` },
    { name: 'KPI kalkulator lønn', text: 'Juster lønn for prisvekst.', url: `${site}/kpi-kalkulator-lonn/` },
  ],
};

export default page;

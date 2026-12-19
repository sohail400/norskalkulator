// All content of https://norskalkulator.com/bilimport-kalkulator/ (new page, owner's request 2026-12-19), rendered by
// components/ToolPage.jsx. Every amount in the text is calculated with lib/bilimport.js, the same code as the calculator.
// Sources checked 2026-12-19: Stortingsvedtak om engangsavgift 2026 and 2027 (Lovdata), forskrift om engangsavgift
// § 3-3 / særavgiftsforskriften § 22-1-10 (bruksfradrag), Skatteetaten (Hva er engangsavgiften?), Tolletaten (Bilimport),
// regjeringen.no (elbil mva limit 150 000 kr in 2027, ESA). New year: add the rates to lib/bilimport.js and update the
// years in the texts. Change `updated` only when the content really changes.
import { SATSER, BRUKSFRADRAG, beregn } from '../../lib/bilimport.js';

const site = 'https://norskalkulator.com';
const STV26 = 'https://lovdata.no/dokument/STV/forskrift/2025-12-18-2755';
const STV27 = 'https://lovdata.no/dokument/STV/forskrift/2026-12-14-2946';
const SAF = 'https://lovdata.no/dokument/SF/forskrift/2026-11-30-2613/KAPITTEL_22-1';
const FEA = 'https://lovdata.no/dokument/SF/forskrift/2001-03-19-268';
const SKE = 'https://www.skatteetaten.no/person/avgifter/bil/importere/engangsavgift/hva-er-engangsavgiften/';
const TOLL = 'https://www.toll.no/no/varer/bil-og-andre-kjoretoy/bilimport';
const ESA = 'https://www.regjeringen.no/no/aktuelt/esa-har-godkjent-merverdiavgiftsfritaket-for-elbiler-ut-2027/id3192554/';

const nf = (v, d = 0) => Number(v).toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\s/g, ' ');
const kr = (v) => `${nf(Math.round(v))} kr`;
const s26 = SATSER[2026], s27 = SATSER[2027];

// worked examples (price in NOK incl. freight to the border is split into pris + frakt)
const EKS = [
  { navn: 'Bensinbil, 5 år', inn: { pris: 160000, frakt: 8000, drivstoff: 'fossil', egenvekt: 1300, co2: 130, metode: 'wltp', forste: '2021-06-15' } },
  { navn: 'Dieselbil, 9 år (NEDC)', inn: { pris: 120000, frakt: 8000, drivstoff: 'fossil', egenvekt: 1600, co2: 140, metode: 'nedc', forste: '2017-09-15' } },
  { navn: 'Ladbar hybrid, 3 år', inn: { pris: 280000, frakt: 10000, drivstoff: 'fossil', egenvekt: 1900, co2: 35, metode: 'wltp', forste: '2023-11-15' } },
  { navn: 'Elbil, 3 år', inn: { pris: 280000, frakt: 10000, drivstoff: 'el', egenvekt: 2000, forste: '2023-11-15' } },
];
const reg26 = '2026-12-19', reg27 = '2027-01-20';
const e = EKS.map((x) => ({ ...x, a: beregn({ ...x.inn, reg: reg26 }), b: beregn({ ...x.inn, reg: reg27 }) }));
const [bensin, , , elbil] = e;

const alderTxt = (m) => { const a = Math.floor(m / 12), r = m % 12; return (a ? `${a} år` : '') + (a && r ? ` og ${r} måneder` : '') + (!a ? `${r} ${r === 1 ? 'måned' : 'måneder'}` : ''); };
const co2Rader = (t) => { let fra = 0; return t.map(([til, sats]) => { const r = [til === Infinity ? `Over ${fra} g/km` : `${fra === 0 ? 'De første' : 'De neste'} ${til - fra} g/km (${fra === 0 ? 0 : fra + 1}–${til})`, `${nf(sats)} kr per g/km`]; fra = til; return r; }); };
const satsRader = co2Rader(s26.co2).map((r, i) => [r[0], r[1], co2Rader(s27.co2)[i][1]]);

const page = {
  slug: 'bilimport-kalkulator',
  published: '2026-12-19T23:30:00+01:00',
  updated: '2026-12-19T23:30:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Bilimport kalkulator 2026 – engangsavgift og mva',
  description: 'Regn ut hva det koster å importere en bruktbil til Norge: engangsavgift med bruksfradrag, merverdiavgift og vrakpant. Satser for 2026 og 2027.',
  h1: 'Bilimport kalkulator',
  breadcrumb: 'Bilimport kalkulator',
  category: { name: 'Bil og motor', url: `${site}/kategori/bil-motor/` },
  shortAnswer: `Når du importerer en brukt bil, betaler du 25 % merverdiavgift av kjøpesum, frakt og forsikring til Tolletaten, og engangsavgift og vrakpantavgift (${kr(s26.vrakpant)}) til Skatteetaten. Engangsavgiften regnes av egenvekt og CO₂-utslipp, minus et bruksfradrag etter bilens alder. Eksempel: en bensinbil til ${kr(bensin.inn.pris)} som er ${alderTxt(bensin.a.alderMnd)} gammel, med ${nf(bensin.inn.egenvekt)} kg egenvekt og ${bensin.inn.co2} g/km CO₂, får ${kr(bensin.a.engangsavgift)} i engangsavgift og ${kr(bensin.a.avgifter)} i avgifter til sammen i 2026.`,
  calculator: {
    file: 'bilimport', // data/calculators/bilimport.{html,css,ui.js}
    math: 'lib/bilimport.js',
    data: 'data/valuta.json', // exchange rates for the purchase price (NK_DATA)
    name: 'Bilimport kalkulator',
    description: 'Regner ut merverdiavgift, engangsavgift med bruksfradrag og vrakpantavgift ved import av brukt personbil til Norge, med satsene for 2026 og 2027.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Dette betaler du når du importerer en bil',
      html: `<p>Avgiftene betales i denne rekkefølgen:</p>
<ol>
<li><strong>Merverdiavgift til Tolletaten.</strong> Du deklarerer bilen når du tar den inn i Norge og betaler 25 % merverdiavgift av tollverdien: kjøpesum + frakt + forsikring fram til norskegrensen.</li>
<li><strong>Engangsavgift og vrakpantavgift til Skatteetaten.</strong> Engangsavgiften regnes ut fra egenvekt og CO₂-utslipp, med fradrag for bilens alder. Vrakpantavgiften er ${kr(s26.vrakpant)} for personbiler.</li>
<li><strong>Godkjenning og registrering hos Statens vegvesen.</strong> Bilen må godkjennes før den kan registreres og få norske skilt. Gebyrene for dette er ikke med i kalkulatoren, men du kan legge dem inn under «Andre kostnader».</li>
</ol>`,
    },
    {
      h2: 'Engangsavgift 2026 og 2027',
      html: `<p>Engangsavgiften for personbiler har tre deler. Alle biler betaler en vektavgift for egenvekten over 500 kg. Biler med forbrenningsmotor, også hybrider og ladbare hybrider, betaler i tillegg for vekten over 1 200 kg og for CO₂-utslippet. Elbiler betaler bare vektavgiften.</p>`,
      table: {
        caption: 'Satser for engangsavgift, personbil',
        head: ['Del av avgiften', '2026', '2027'],
        rows: [
          ['Vektavgift, egenvekt over 500 kg (alle)', `${nf(s26.vekt, 2)} kr per kg`, `${nf(s27.vekt, 2)} kr per kg`],
          ['Egenvekt over 1 200 kg (forbrenningsmotor)', `${nf(s26.fossilVekt)} kr per kg`, `${nf(s27.fossilVekt)} kr per kg`],
          ...satsRader.map((r) => [`CO₂: ${r[0].charAt(0).toLowerCase()}${r[0].slice(1)}`, r[1], r[2]]),
          ['Vrakpantavgift', kr(s26.vrakpant), kr(s27.vrakpant)],
        ],
      },
      after: `<p>CO₂-avgiften regnes trinnvis: de første 100 g/km koster ${nf(s26.co2[0][1])} kr per gram i 2026, de neste 50 g/km ${nf(s26.co2[1][1])} kr per gram, og så videre. Satsene for 2027 gjelder for biler som registreres fra 1. januar 2027.</p>`,
    },
    {
      h2: 'Bruksfradrag etter bilens alder',
      html: `<p>For en bil som har vært registrert i utlandet, trekkes et bruksfradrag fra engangsavgiften. Alderen regnes fra første registrering i utlandet til registreringen i Norge. En bil regnes som 20 år 1. januar i året det har gått 20 år siden første registrering, og da er fradraget 100 %.</p>`,
      table: {
        caption: 'Bruksfradrag i engangsavgiften',
        head: ['Bilens alder', 'Fradrag'],
        rows: [...BRUKSFRADRAG.map(([m, p]) => [`Over ${alderTxt(m)}`, `${p} %`]), ['20 år eller eldre', '100 %']],
      },
      after: `<p>Tabellen er den samme i 2026 og 2027. Det finnes også en alternativ beregning av bruksfradraget, som du må be om selv. Den er ikke med i kalkulatoren.</p>`,
    },
    {
      h2: 'Eksempler: hva koster det å importere bilen?',
      html: `<p>Eksemplene viser avgiftene for fire bruktbiler, med registrering i Norge i desember 2026 og i januar 2027. Kjøpesummen er i kroner, og frakt og forsikring er lagt til.</p>`,
      table: {
        caption: 'Avgifter ved import, eksempler',
        head: ['Bil', 'Kjøpesum + frakt', 'Engangsavgift 2026', 'Avgifter 2026', 'Avgifter 2027'],
        rows: e.map((x) => [`${x.navn}, ${nf(x.inn.egenvekt)} kg${x.inn.drivstoff === 'el' ? '' : `, ${x.inn.co2} g/km`}`, kr(x.a.tollverdi), kr(x.a.engangsavgift), kr(x.a.avgifter), kr(x.b.avgifter)]),
      },
      after: `<p>Avgifter er merverdiavgift, engangsavgift og vrakpant til sammen. For dieselbilen er CO₂-verdien målt etter NEDC, og den ganges med 1,24 før avgiften regnes ut. Elbilen får høyere avgift i 2027 fordi grensen for merverdiavgift senkes.</p>`,
    },
    {
      h2: 'Import av elbil',
      html: `<p>Elbiler betaler bare vektdelen av engangsavgiften. Merverdiavgiften betales bare av den delen av kjøpesum, frakt og forsikring som er over en grense:</p>
<ul>
<li>2026: ${kr(s26.elGrense)}</li>
<li>2027: ${kr(s27.elGrense)}. Grensen er foreslått i statsbudsjettet for 2027 og godkjent av ESA.</li>
</ul>
<p>Eksempel: elbilen over har en tollverdi på ${kr(elbil.a.tollverdi)}. I 2026 blir merverdiavgiften ${kr(elbil.a.mva)}, i 2027 ${kr(elbil.b.mva)}.</p>`,
    },
    {
      h2: 'CO₂-verdi: WLTP, NEDC eller ukjent',
      html: `<ul>
<li><strong>WLTP:</strong> Verdien i feltet «kombinert» i samsvarssertifikatet (COC) brukes som den er. For ladbare hybrider brukes «vektet kombinert».</li>
<li><strong>NEDC:</strong> Eldre biler kan være godkjent etter NEDC. Da ganges CO₂-verdien med 1,24 for personbiler.</li>
<li><strong>Vet ikke:</strong> Står det ikke hvilken målemetode som er brukt, regnes bilen som WLTP hvis den ble registrert første gang 1. september 2018 eller senere, ellers som NEDC.</li>
<li><strong>Ingen CO₂-verdi:</strong> Fra 2026 regner Skatteetaten utslippet som egenvekt i kg delt på 10. En bil på 1 500 kg får da 150 g/km.</li>
</ul>`,
    },
    {
      h2: 'Hva er ikke med i kalkulatoren?',
      html: `<ul>
<li>Gebyrer til Statens vegvesen for godkjenning, registrering og skilt.</li>
<li>Avgift for klimagass (HFK) i klimaanlegget, som kan komme i tillegg.</li>
<li>Den alternative beregningen av bruksfradrag.</li>
<li>Varebiler, campingbiler og motorsykler, som har andre satser.</li>
</ul>
<p>Skatteetaten fastsetter engangsavgiften ut fra dataene Statens vegvesen registrerer om bilen. Kalkulatoren gir derfor et anslag.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om import av bil',
  faqs: [
    { q: 'Hvilke avgifter betaler jeg når jeg importerer en bruktbil?', a: `25 % merverdiavgift av kjøpesum, frakt og forsikring til Tolletaten, og engangsavgift og vrakpantavgift (${kr(s26.vrakpant)}) til Skatteetaten.` },
    { q: 'Hvordan regnes engangsavgiften ut?', a: `Av egenvekten over 500 kg (${nf(s26.vekt, 2)} kr per kg i 2026), og for biler med forbrenningsmotor også av vekten over 1 200 kg og CO₂-utslippet. Deretter trekkes et bruksfradrag etter bilens alder.` },
    { q: 'Hvor stort er bruksfradraget?', a: 'Fradraget øker med alderen: 19 % etter ett år, 50 % etter fem år, 90 % etter ti år og 100 % for biler som er 20 år eller eldre.' },
    { q: 'Må jeg betale merverdiavgift når jeg importerer en elbil?', a: `Ja, av beløpet over ${kr(s26.elGrense)} i 2026. I 2027 er grensen ${kr(s27.elGrense)}, ifølge statsbudsjettet.` },
    { q: 'Hva om bilen ikke har noen CO₂-verdi?', a: 'Da regner Skatteetaten utslippet som egenvekten i kg delt på 10.' },
    { q: 'Gjelder 2027-satsene hvis jeg kjøpte bilen i 2026?', a: 'Kjøpsdatoen avgjør ikke. Engangsavgiften betales ved første registrering i Norge, og registreres bilen fra 1. januar 2027, brukes satsene for 2027. Merverdiavgiften betales når du deklarerer bilen til Tolletaten. Kalkulatoren bruker samme dato for begge.' },
  ],

  sources: [
    { name: 'Lovdata: Stortingsvedtak om engangsavgift på motorvogner mv. for 2026', url: STV26 },
    { name: 'Lovdata: Stortingsvedtak om engangsavgift på motorvogner mv. for 2027', url: STV27 },
    { name: 'Lovdata: Forskrift om engangsavgift på motorvogner, § 3-3 Bruksfradrag', url: FEA },
    { name: 'Lovdata: Særavgiftsforskriften fra 2027, kapittel 22-1', url: SAF },
    { name: 'Skatteetaten: Hva er engangsavgiften?', url: SKE },
    { name: 'Tolletaten: Bilimport', url: TOLL },
    { name: 'Regjeringen: ESA har godkjent merverdiavgiftsfritaket for elbiler ut 2027', url: ESA },
  ],

  next: ['omregistreringsavgift-kalkulator', 'billan-kalkulator', 'bilkostnad-kalkulator'], // "Neste steg" under the result
  more: ['bilverdi-kalkulator', 'varebil-til-personbil-kalkulator', 'toll-kalkulator', 'valuta-kalkulator', 'euro-til-kroner-kalkulator', 'bilforsikring-kalkulator-uten-fodselsnummer'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Omregistreringsavgift kalkulator', text: 'Avgift ved eierskifte.', url: `${site}/omregistreringsavgift-kalkulator/` },
    { name: 'Toll kalkulator', text: 'Toll og avgifter ved import.', url: `${site}/toll-kalkulator/` },
    { name: 'Valuta kalkulator', text: 'Dagens kurs fra Norges Bank.', url: `${site}/valuta-kalkulator/` },
  ],
};

export default page;

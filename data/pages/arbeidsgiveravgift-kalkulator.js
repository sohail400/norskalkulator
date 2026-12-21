// All content of https://norskalkulator.com/arbeidsgiveravgift-kalkulator/ (new page, owner's request 2026-12-21),
// rendered by components/ToolPage.jsx. Every amount is calculated with lib/arbeidsgiveravgift.js (same code as the
// calculator); the municipality list is data/aga-soner.json (Skatteetaten's xlsx for 2026). Checked 2026-12-21.
// New year: rates in lib/arbeidsgiveravgift.js, a new data/aga-soner.json, the years below and `updated`.
import fs from 'node:fs';
import { AAR, FRIBELOP, G, SONER, FERIE, beregn, avgift } from '../../lib/arbeidsgiveravgift.js';

const site = 'https://norskalkulator.com';
const SATSER = 'https://www.skatteetaten.no/satser/arbeidsgiveravgift/';
const SONEINNDELING = 'https://www.skatteetaten.no/satser/arbeidsgiveravgift-soneinndeling/';
const GRUNNLAG = 'https://www.skatteetaten.no/bedrift-og-organisasjon/arbeidsgiver/arbeidsgiveravgift/avgiftsgrunnlaget-for-beregning-av-arbeidsgiveravgift/';
const FERIELOVEN = 'https://lovdata.no/dokument/NL/lov/1988-04-29-21';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const pst = (v) => `${(Math.round(v * 100) / 100).toLocaleString('nb-NO')} %`;
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;

const { kommuner } = JSON.parse(fs.readFileSync('data/aga-soner.json', 'utf8'));
const antall = (id) => kommuner.filter((k) => k[2] === id).length;
const eksempler = (id, n = 4) => kommuner.filter((k) => k[2] === id && !k[1].includes('–')).slice(0, n).map((k) => k[1]).join(', ');
const s1 = SONER[0];
const zone = (id) => SONER.find((s) => s.id === id);

const e = beregn({ lonn: 600000, sone: '1' }); // 600 000 kr, 10,2 % feriepenger, 2 % pensjon, sone I
const eBare = avgift(600000, '1').avgift;
const e2 = beregn({ lonn: 600000, sone: '2' });
const fribelopGrense = FRIBELOP / ((zone('1a').sats - zone('1a').redusert) / 100);

const page = {
  slug: 'arbeidsgiveravgift-kalkulator',
  published: '2026-12-21T12:00:00+01:00',
  updated: '2026-12-21T12:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: `Arbeidsgiveravgift kalkulator ${AAR} – satser og soner`,
  description: `Regn ut arbeidsgiveravgift for ${AAR} i alle soner, fra 14,1 % til 0 %. Finn sonen for kommunen din og se total lønnskostnad med feriepenger og pensjon.`,
  h1: 'Arbeidsgiveravgift kalkulator',
  breadcrumb: 'Arbeidsgiveravgift kalkulator',
  category: { name: 'Skatt', url: `${site}/kategori/skatt/` },
  shortAnswer: `Arbeidsgiveravgiften er ${pst(s1.sats)} i sone I, som gjelder blant annet Oslo, Bergen og Trondheim, og lavere i distriktene. I sone V (Finnmark og Nord-Troms) er den 0 %. Avgiften regnes av lønn, feriepenger og pensjonsinnskudd. En årslønn på ${kr(600000)} gir ${kr(e.avgift)} i arbeidsgiveravgift i sone I med feriepenger og ${pst(2)} pensjon.`,
  calculator: {
    file: 'arbeidsgiveravgift', // data/calculators/arbeidsgiveravgift.{html,css,ui.js}
    math: 'lib/arbeidsgiveravgift.js',
    data: 'data/aga-soner.json',
    name: 'Arbeidsgiveravgift kalkulator',
    description: `Regner ut arbeidsgiveravgift for ${AAR} etter sone og kommune, med feriepenger, pensjonsinnskudd og fribeløpet i sone Ia, og viser total lønnskostnad.`,
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: `Satser for arbeidsgiveravgift ${AAR}`,
      html: `<p>Stortinget fastsetter satsene hvert år. Hvilken sats du betaler, avhenger av sonen der virksomheten anses å drives. Tabellen viser satsene for ${AAR} fra Skatteetaten og hvor mange kommuner eller kommunedeler som ligger i hver sone.</p>`,
      table: {
        caption: `Arbeidsgiveravgift ${AAR} (Skatteetaten)`,
        head: ['Sone', 'Ordinære næringer', 'Landbruk og fiske', 'Kommuner'],
        rows: SONER.map((s) => [s.navn, s.redusert ? `${pst(s.sats)} (${pst(s.redusert)} inntil fribeløpet)` : pst(s.sats), pst(s.landbruk), String(antall(s.id))]),
      },
      after: `<p>Noen kommuner som ble slått sammen, har ulike soner i ulike deler av kommunen, for eksempel Molde, Ålesund og Voss. Kalkulatoren viser disse delene hver for seg.</p>`,
    },
    {
      h2: 'Hvilken sone er kommunen din i?',
      html: `<ul>
<li><strong>Sone I (${pst(s1.sats)}):</strong> blant annet ${['Oslo', 'Bergen', 'Trondheim', 'Stavanger'].filter((n) => kommuner.some((k) => k[1] === n && k[2] === '1')).join(', ')} og mange kommuner rundt dem.</li>
<li><strong>Sone Ia:</strong> for eksempel ${eksempler('1a')}.</li>
<li><strong>Sone II (${pst(zone('2').sats)}):</strong> for eksempel ${eksempler('2')}.</li>
<li><strong>Sone III (${pst(zone('3').sats)}):</strong> for eksempel ${eksempler('3')}.</li>
<li><strong>Sone IV (${pst(zone('4').sats)}):</strong> for eksempel ${eksempler('4')}.</li>
<li><strong>Sone IVa (${pst(zone('4a').sats)}):</strong> ${eksempler('4a')}.</li>
<li><strong>Sone V (0 %):</strong> Finnmark og Nord-Troms, blant annet ${eksempler('5')}.</li>
</ul>
<p>Skriv kommunen i kalkulatoren, så velges sonen for deg. Listen er Skatteetatens kommunekatalog for ${AAR}.</p>`,
    },
    {
      h2: 'Eksempel: ansatt med 600 000 kr i årslønn',
      html: `<p>En bedrift i Oslo betaler en ansatt ${kr(600000)} i året. I tillegg kommer ${pst(FERIE.vanlig)} feriepenger og ${pst(2)} i innskudd til tjenestepensjon. Arbeidsgiveravgiften skal betales av alle tre.</p>`,
      table: {
        caption: `Lønnskostnad for ${kr(600000)} i årslønn, sone I`,
        head: ['', 'Per år'],
        rows: [
          ['Lønn', kr(e.lonn)],
          [`Feriepenger (${pst(FERIE.vanlig)})`, kr(e.feriepenger)],
          [`Pensjonsinnskudd (${pst(2)})`, kr(e.pensjon)],
          ['Avgiftsgrunnlag', kr(e.grunnlag)],
          [`Arbeidsgiveravgift (${pst(s1.sats)})`, kr(e.avgift)],
          ['Total lønnskostnad', kr(e.total)],
        ],
      },
      after: `<p>Den ansatte koster bedriften ${kr(e.total)}, eller ${pst(e.paaslag)} mer enn lønnen. Av lønnen alene er arbeidsgiveravgiften ${kr(eBare)}. Hadde bedriften ligget i sone II, ville avgiften vært ${kr(e2.avgift)}. Vil du ta med flere kostnader, som forsikring og andre sosiale utgifter, kan du bruke ${a('sosiale-kostnader-kalkulator', 'kalkulatoren for sosiale kostnader')}.</p>`,
    },
    {
      h2: 'Fribeløpet i sone Ia',
      html: `<p>I sone Ia er satsen ${pst(zone('1a').sats)}, men foretaket betaler bare ${pst(zone('1a').redusert)} til forskjellen mellom de to satsene er lik fribeløpet på ${kr(FRIBELOP)} for ${AAR}. Fribeløpet gjelder per foretak per år. Det er brukt opp når avgiftsgrunnlaget passerer ${kr(fribelopGrense)}. For grunnlaget over det betales ${pst(zone('1a').sats)}.</p>
<p>Har bedriften allerede brukt noe av fribeløpet i år, kan du skrive det inn i kalkulatoren. Landbruk og fiske betaler ${pst(zone('1a').landbruk)} i sone Ia uten fribeløp.</p>`,
    },
    {
      h2: 'Hva betales det arbeidsgiveravgift av?',
      html: `<p>Ifølge Skatteetaten betaler arbeidsgiveren avgift av lønn, feriepenger, honorarer, bonus og provisjon, og av trekkpliktige naturalytelser, som firmabil. Arbeidsgivers tilskudd til tjenestepensjon er også med i grunnlaget.</p>
<p>Feriepengene er ${pst(FERIE.vanlig)} etter ferieloven, eller ${pst(FERIE.femUker)} der tariffavtalen gir fem ukers ferie. Ansatte over 60 år får ${pst(FERIE.over60).replace(' %', '')} prosentpoeng ekstra, men bare av lønn opp til 6 G (${kr(6 * G)}). Se også ${a('feriepengekalkulator', 'feriepengekalkulatoren')}.</p>`,
    },
    {
      h2: 'Slik regner kalkulatoren',
      html: `<ol>
<li>Feriepenger og pensjonsinnskudd regnes av lønnen du skriver inn.</li>
<li>Avgiftsgrunnlaget er lønn + feriepenger + pensjonsinnskudd.</li>
<li>Avgiften er grunnlaget ganger satsen for sonen. I sone Ia trekkes besparelsen fra, høyst ${kr(FRIBELOP)} minus det som alt er brukt.</li>
<li>Total lønnskostnad er grunnlaget pluss arbeidsgiveravgiften.</li>
</ol>
<p>Kalkulatoren regner per år og per måned. Les mer i artikkelen ${a('hva-er-arbeidsgiveravgift-og-hvordan-det-pavirker-lonn', 'Hva er arbeidsgiveravgift og hvordan påvirker den lønn')}.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om arbeidsgiveravgift',
  faqs: [
    { q: `Hva er arbeidsgiveravgiften i ${AAR}?`, a: `${pst(s1.sats)} i sone I, ${pst(zone('2').sats)} i sone II, ${pst(zone('3').sats)} i sone III, ${pst(zone('4').sats)} i sone IV, ${pst(zone('4a').sats)} i sone IVa og 0 % i sone V. I sone Ia er satsen ${pst(zone('1a').sats)}, med ${pst(zone('1a').redusert)} inntil fribeløpet på ${kr(FRIBELOP)} er brukt.` },
    { q: 'Hvordan regner jeg ut arbeidsgiveravgift?', a: `Gang avgiftsgrunnlaget med satsen for sonen. Grunnlaget er lønn, feriepenger og pensjonsinnskudd. ${kr(600000)} i lønn med feriepenger og ${pst(2)} pensjon gir ${kr(e.avgift)} i sone I.` },
    { q: 'Betaler man arbeidsgiveravgift av feriepenger?', a: 'Ja. Feriepenger er lønn, og arbeidsgiveravgiften skal betales av dem på samme måte som av vanlig lønn.' },
    { q: 'Betaler man arbeidsgiveravgift av pensjon?', a: 'Ja. Ifølge Skatteetaten skal arbeidsgiveravgift beregnes av arbeidsgivers tilskudd til tjenestepensjonsordninger.' },
    { q: 'Hvilken sone gjelder for bedriften?', a: 'Sonen der arbeidsgiveren anses å drive virksomhet. Skatteetatens kommunekatalog viser hvilken sone hver kommune hører til.' },
    { q: 'Hva er fribeløpet i arbeidsgiveravgiften?', a: `I sone Ia betaler foretaket ${pst(zone('1a').redusert)} i stedet for ${pst(zone('1a').sats)} til besparelsen er ${kr(FRIBELOP)} i ${AAR}. Fribeløpet gjelder per foretak per år.` },
  ],

  sources: [
    { name: `Skatteetaten: Arbeidsgiveravgift, satser ${AAR}`, url: SATSER },
    { name: `Skatteetaten: Soneinndeling, kommuner for ${AAR}`, url: SONEINNDELING },
    { name: 'Skatteetaten: Avgiftsgrunnlaget for arbeidsgiveravgift', url: GRUNNLAG },
    { name: 'Lovdata: Ferieloven § 10', url: FERIELOVEN },
  ],

  next: ['sosiale-kostnader-kalkulator', 'feriepengekalkulator', 'lonnskalkulator'], // "Neste steg" under the result
  more: ['enkeltmannsforetak-skatt-kalkulator', 'firmabil-kalkulator-skatteetaten', 'mva-kalkulator', 'tabelltrekk-kalkulator', 'skattekalkulator', 'marginalskatt-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Sosiale kostnader kalkulator', text: 'Alle kostnader for en ansatt.', url: `${site}/sosiale-kostnader-kalkulator/` },
    { name: 'Feriepengekalkulator', text: 'Regn ut feriepenger.', url: `${site}/feriepengekalkulator/` },
    { name: 'Lønnskalkulator', text: 'Lønn før og etter skatt.', url: `${site}/lonnskalkulator/` },
  ],
};

export default page;

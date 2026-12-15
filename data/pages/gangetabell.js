// All content of https://norskalkulator.com/gangetabell/ (new page, owner's request 2026-12-15), rendered by
// components/ToolPage.jsx. Every product is calculated with lib/gangetabell.js, the same function the calculator uses.
import { gangerad } from '../../lib/gangetabell.js';

const site = 'https://norskalkulator.com';
const UDIR = 'https://www.udir.no/lk20/mat01-05/kompetansemaal-og-vurdering/kv20';
const SNL = 'https://snl.no/multiplikasjon';

const ti = Array.from({ length: 10 }, (_, i) => i + 1);
const grid = (fra, til) => Array.from({ length: til - fra + 1 }, (_, i) => fra + i).map((n) => [String(n), ...gangerad(n, 10).map(([, p]) => String(p))]);
const p = (a, b) => gangerad(a, b)[b - 1][1];

const page = {
  slug: 'gangetabell',
  published: '2026-12-15T12:00:00+01:00',
  updated: '2026-12-15T12:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Gangetabell 1–10 og 1–20 – øv og skriv ut gratis',
  description: 'Gangetabellen fra 1 til 20, med den lille gangetabellen i én oversikt. Øv på gangestykker med svar med en gang, og last ned tabellen som PDF.',
  h1: 'Gangetabell',
  breadcrumb: 'Gangetabell',
  category: { name: 'Matematikk', url: `${site}/kategori/matematikk/` },
  intro: `Velg en gangetabell fra 1 til 20 og se alle gangestykkene, eller øv med tilfeldige oppgaver og få svar med en gang. Under finner du den lille gangetabellen i én oversikt, og triks som gjør den lettere å huske. For eksempel er 7 · 8 = ${p(7, 8)}.`,
  calculator: {
    file: 'gangetabell', // data/calculators/gangetabell.{html,css,ui.js}
    math: 'lib/gangetabell.js',
    name: 'Gangetabell med øving',
    description: 'Viser gangetabellen fra 1 til 20 og gir tilfeldige gangestykker å øve på, med svar og poeng.',
    category: 'EducationalApplication',
  },

  sections: [
    {
      h2: 'Den lille gangetabellen (1–10)',
      html: '<p>Den lille gangetabellen er alle gangestykkene med tall fra 1 til 10. Finn det ene tallet i første kolonne og det andre øverst. Svaret står der raden og kolonnen møtes.</p>',
      table: { caption: 'Den lille gangetabellen: tallene 1 til 10 ganget med hverandre', head: ['·', ...ti.map(String)], rows: grid(1, 10) },
      after: `<p>Gangetabellen har 100 ruter, men bare ${ti.reduce((s, n) => s + n, 0)} ulike gangestykker å lære. Det spiller nemlig ingen rolle hvilken rekkefølge du ganger i: 3 · 7 = 7 · 3 = ${p(3, 7)}.</p>`,
    },
    {
      h2: 'Den store gangetabellen (11–20)',
      html: '<p>Den store gangetabellen fortsetter med tallene fra 11 til 20, ganget med 1 til 10. Velger du «Gang opp til 20» i kalkulatoren, ser du også resten av tabellen.</p>',
      table: { caption: 'Den store gangetabellen: tallene 11 til 20 ganget med 1 til 10', head: ['·', ...ti.map(String)], rows: grid(11, 20) },
    },
    {
      h2: 'Triks som gjør gangetabellen lettere',
      html: `<ul>
<li><strong>1-gangen:</strong> Et tall ganget med 1 er tallet selv.</li>
<li><strong>2-gangen:</strong> Doble tallet. 2 · 8 = 8 + 8 = ${p(2, 8)}.</li>
<li><strong>4-gangen:</strong> Doble to ganger. 4 · 7: 7 doblet er 14, og 14 doblet er ${p(4, 7)}.</li>
<li><strong>5-gangen:</strong> Svaret ender alltid på 0 eller 5. Det er halvparten av 10-gangen: 5 · 8 = 80 : 2 = ${p(5, 8)}.</li>
<li><strong>9-gangen:</strong> Gang med 10 og trekk fra tallet. 9 · 7 = 70 − 7 = ${p(9, 7)}. Sifrene i svaret blir alltid 9 til sammen: 6 + 3 = 9.</li>
<li><strong>10-gangen:</strong> Sett en 0 bak tallet. 10 · 6 = ${p(10, 6)}.</li>
<li><strong>11-gangen:</strong> For tallene 1 til 9 skriver du sifferet to ganger. 11 · 4 = ${p(11, 4)}.</li>
</ul>
<p>Lær én tabell om gangen, og start med de enkleste: 1, 2, 5 og 10. Da kan du allerede over halvparten av den lille gangetabellen. Øv litt hver dag i stedet for mye på en gang.</p>`,
    },
    {
      h2: 'Hva er multiplikasjon?',
      html: `<p>Å gange, eller multiplisere, er en kortere måte å skrive gjentatt addisjon på. 4 · 3 betyr 3 + 3 + 3 + 3, altså ${p(4, 3)}. Tallene som ganges kalles faktorer, og svaret kalles produktet. I Norge skrives gangetegnet ofte som en prikk (·), men du ser også tegnet ×.</p>
<p>Multiplikasjon er en del av kompetansemålene i matematikk på barnetrinnet i læreplanen (LK20). Trenger du å regne med større tall, kan du bruke <a href="${site}/matteregner/">matteregneren</a>.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om gangetabellen',
  faqs: [
    { q: 'Hva er den lille gangetabellen?', a: 'Den lille gangetabellen er alle gangestykkene med tallene fra 1 til 10, fra 1 · 1 = 1 til 10 · 10 = 100.' },
    { q: 'Hva er den store gangetabellen?', a: 'Den store gangetabellen er tallene fra 11 til 20 ganget med 1 til 10, fra 11 · 1 = 11 til 20 · 10 = 200.' },
    { q: 'Hvordan lærer man gangetabellen raskt?', a: 'Lær én tabell om gangen, og start med 1-, 2-, 5- og 10-gangen. Bruk at rekkefølgen ikke betyr noe, og øv litt hver dag med tilfeldige oppgaver, slik som i kalkulatoren på denne siden.' },
    { q: 'Hva er 7 ganger 8?', a: `7 · 8 = ${p(7, 8)}. Det er et av gangestykkene mange synes er vanskeligst å huske.` },
    { q: 'Kan jeg skrive ut gangetabellen?', a: 'Ja. Velg gangetabellen du vil ha i kalkulatoren, og trykk «Skriv ut tabellen (PDF)». Da lastes den ned som en PDF du kan skrive ut.' },
  ],

  sources: [
    { name: 'Udir: Kompetansemål og vurdering i matematikk (LK20)', url: UDIR },
    { name: 'Store norske leksikon: Multiplikasjon', url: SNL },
  ],

  related: [
    { name: 'Matteregner', text: 'Regn ut regnestykker med utregning steg for steg.', url: `${site}/matteregner/` },
    { name: 'Brøkkalkulator', text: 'Legg sammen, trekk fra, gang og del brøker.', url: `${site}/brok-kalkulator/` },
    { name: 'Prosentkalkulator', text: 'Regn ut prosent av et tall og prosentvis endring.', url: `${site}/prosentkalkulator-enkel-prosentregning-pa-nett/` },
    { name: 'Jeg regner selv', text: 'Øv på pluss og minus med oppgavehefter.', url: `${site}/jeg-regner-selv/` },
    { name: 'Bokstavregning oppgaver', text: 'Øv på å forenkle uttrykk med bokstaver.', url: `${site}/bokstavregning-oppgaver/` },
    { name: 'Gjennomsnitt kalkulator', text: 'Regn ut gjennomsnitt, vektet snitt og median.', url: `${site}/gjennomsnittlig-kalkulator/` },
  ],
};

export default page;

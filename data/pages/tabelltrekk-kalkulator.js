// All content of https://norskalkulator.com/tabelltrekk-kalkulator/, rendered by components/ToolPage.jsx.
// Amounts are calculated here with the same function as the calculator (lib/tabelltrekk.js), never typed in,
// so text and calculator cannot disagree. tests/tabelltrekk-page.mjs checks every number on the built page.
// NEW TAX YEAR: update RATES in lib/tabelltrekk.js, the official values in tests/golden/ and the year in the texts here.
import { beregn, RATES } from '../../lib/tabelltrekk.js';

const kr = (n) => `${Math.round(n).toLocaleString('nb-NO')} kr`.replace(/[\s ]/g, ' ');
const pst = (n) => `${String(n).replace('.', ',')} %`;
const tall = (n) => kr(n).replace(/ kr$/, '');
const site = 'https://norskalkulator.com';
const skatt = 'https://www.skatteetaten.no';

const ex1 = beregn(8000, 40000);
const ex2 = beregn(8100, 55000);
const ex2uten = beregn(8000, 55000);
const steg = beregn(8000, 40000).trekk - beregn(8010, 40000).trekk; // effect of 10 000 kr more fradrag
const lonner = [40000, 50000, 60000];
const tabeller = [...Array.from({ length: 24 }, (_, i) => 8000 + i * 10), 8300, 8400];

const KILDE_TREKK = `${skatt}/person/skatt/skattekort/om-skattekortet/tabelltrekk-og-prosenttrekk-for-skattekort/`;
const KILDE_TRINN = `${skatt}/bedrift-og-organisasjon/arbeidsgiver/skattekort-og-skattetrekk/forskuddstrekk/oversikt-over-tabelltrinnene-for-trekktabeller-fra-og-med-2025/`;

const page = {
  slug: 'tabelltrekk-kalkulator',
  published: '2026-05-09T06:47:13+02:00',
  updated: '2026-12-14T12:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Tabelltrekk kalkulator måned 2026: skatt og nettolønn',
  description: 'Tabelltrekk kalkulator for 2026: skriv inn månedslønnen, velg tabell 8000–8400 og se skattetrekk og nettolønn med en gang. Gratis.',
  h1: 'Tabelltrekk kalkulator 2026: skatt og nettolønn per måned',
  breadcrumb: 'Tabelltrekk Kalkulator',
  category: { name: 'Skatt', url: `${site}/kategori/skatt/` },
  intro: `Tabelltrekk-kalkulatoren viser hvor mye skatt arbeidsgiveren trekker av månedslønnen din i 2026, og hva du får utbetalt. Skriv inn bruttolønnen og velg tabellnummeret fra skattekortet. Med ${kr(40000)} i lønn og tabell 8000 er trekket ${kr(ex1.trekk)}, så du får utbetalt ${kr(ex1.netto)}.`,
  calculator: {
    file: 'tabelltrekk', // data/calculators/tabelltrekk.{html,css,ui.js}
    math: 'lib/tabelltrekk.js',
    name: 'Tabelltrekk kalkulator 2026',
    description: 'Beregner månedlig skattetrekk og nettolønn ut fra bruttolønn og tabellnummer på skattekortet.',
  },

  sections: [
    {
      h2: 'Hvordan beregne tabelltrekk',
      html: `<p>Du trenger to ting: bruttolønnen per måned og tabellnummeret ditt. Tabellnummeret står på skattekortet og på lønnsslippen.</p>
<ol>
<li><strong>Skriv inn månedslønnen</strong> før skatt.</li>
<li><strong>Velg tabellkategori.</strong> De fleste lønnstakere bruker en standardtabell (8000–8400). Har du et nummer fra 9010 til 9400, velger du tilleggstabell.</li>
<li><strong>Velg tabellnummeret</strong> fra skattekortet.</li>
<li><strong>Les av resultatet:</strong> skattetrekk og utbetalt lønn per måned, og beløpene for hele året.</li>
</ol>
<p>Vet du bare årslønnen, kan du bruke <a href="${site}/lonnskalkulator/">lønnskalkulatoren</a> for å finne månedslønnen først.</p>`,
    },
    {
      h2: 'Tabelltrekk 2026: slik fungerer tabellene',
      html: `<p>Tabellnummeret forteller hvor mye fradrag eller tillegg Skatteetaten har lagt inn for deg. De tre siste sifrene er beløpet i hele tusen kroner per år. Tabell 8050 betyr altså ${kr(50000)} i fradrag. Minstefradrag og personfradrag er allerede med i alle tabellene.</p>`,
      sub: [
        {
          h3: 'Standardtabeller: 8000 til 8400',
          html: `<p>Tabell 8000 har ingen ekstra fradrag og gir det høyeste trekket i serien. Hvert steg opp gir ${kr(10000)} mer i årlig fradrag. Ved ${kr(40000)} i månedslønn senker ett steg trekket med omtrent ${kr(steg)} i måneden. Slike fradrag kan for eksempel være renter på lån eller <a href="${site}/pendlerfradrag-kalkulator/">pendlerfradrag</a>.</p>`,
        },
        {
          h3: 'Tilleggstabeller: 9010 til 9400',
          html: '<p>Disse gjelder når inntektstilleggene dine er større enn fradragene, for eksempel på grunn av kapitalinntekt. Da blir trekket høyere enn i tabell 8000.</p>',
        },
        {
          h3: 'Gamle 7100-tabeller',
          html: '<p>Skatteetaten innførte nye tabellnummer i 2025. Har du et gammelt nummer fra 7100-serien, må du finne det nye på skattekortet ditt.</p>',
        },
      ],
    },
    {
      h2: 'Tabelltrekk per måned: tabell 8000 til 8400',
      html: `<p>Tabellen viser skattetrekket per måned i 2026 for tre månedslønner. Alle beløp er i kroner.</p>`,
      table: {
        caption: 'Skattetrekk per måned ved ulike månedslønner, 2026',
        head: ['Tabell', 'Fradrag per år', ...lonner.map((l) => `Lønn ${tall(l)}`)],
        rows: tabeller.map((t) => [String(t), tall((t - 8000) * 1000), ...lonner.map((l) => tall(beregn(t, l).trekk))]),
      },
      after: '<p>Finner du ikke lønnen din her, bruker du kalkulatoren øverst på siden.</p>',
    },
    {
      h2: 'Eksempel: tabelltrekk på 40 000 kr',
      html: `<p>Du tjener ${kr(40000)} i måneden og har tabell 8000. Slik blir trekket regnet ut:</p>
<ol>
<li><strong>Årsinntekt:</strong> Tabellen går i trinn på ${kr(100)} og bruker midten av trinnet, ${kr(40050)}. Ganget med 12,12 blir det ${kr(ex1.arsinntekt)}.</li>
<li><strong>Alminnelig inntekt:</strong> Trekk fra minstefradraget på ${kr(ex1.minstefradrag)} og personfradraget på ${kr(RATES.personfradrag)}. Da står du igjen med ${kr(ex1.alminnelig)}.</li>
<li><strong>Skatt på alminnelig inntekt:</strong> ${pst(RATES.kommune + RATES.felles)} av dette er ${kr(ex1.skattAlminnelig)}.</li>
<li><strong>Trinnskatt</strong> av årsinntekten: ${kr(ex1.trinnskatt)}.</li>
<li><strong>Trygdeavgift:</strong> ${pst(RATES.trygdeavgift)} av årsinntekten er ${kr(ex1.trygdeavgift)}.</li>
<li><strong>Skattetrekk:</strong> Summen er ${kr(ex1.arsskatt)}. Delt på 10,5 blir det <strong>${kr(ex1.trekk)} i måneden</strong>, og du får utbetalt ${kr(ex1.netto)}.</li>
</ol>`,
      sub: [
        {
          h3: `Eksempel 2: ${tall(55000)} kr i lønn og tabell 8100`,
          html: `<p>Tabell 8100 gir ${kr(ex2.fradrag)} i fradrag. Med ${kr(55000)} i månedslønn er alminnelig inntekt ${kr(ex2.alminnelig)}, og skatten for året blir ${kr(ex2.arsskatt)}. Trekket er <strong>${kr(ex2.trekk)} i måneden</strong>, og du får utbetalt ${kr(ex2.netto)}. Med tabell 8000 ville trekket vært ${kr(ex2uten.trekk)}.</p>`,
        },
        {
          h3: 'Hvorfor deles skatten på 10,5 måneder?',
          html: `<p>Skattetrekket er tilpasset slik at feriepengene kan utbetales uten trekk, og slik at det bare er halvt trekk før jul. Skatten for hele året fordeles derfor på 10,5 måneder. Hvor mye du får i feriepenger, ser du i <a href="${site}/feriepengekalkulator/">feriepengekalkulatoren</a>.</p>`,
        },
        {
          h3: 'Hvorfor er minstefradraget lavere enn i skattemeldingen?',
          html: `<p>Minstefradraget for lønn er 46 % i 2026, men maks ${kr(RATES.minstefradragSjoMaks)}. Når Skatteetaten lager skattekort og tabeller, reduseres satsene med 12 prosent. Derfor bruker tabellen ${pst(RATES.minstefradrag)} og maks ${kr(RATES.minstefradragMaks)}.</p>`,
        },
      ],
    },
    {
      h2: 'Tabelltrekk vs prosenttrekk',
      html: `<p>Med tabelltrekk følger trekket lønnen: tjener du mer en måned, øker også andelen som trekkes. Med prosenttrekk trekkes samme prosent av hver utbetaling. <a href="${KILDE_TREKK}" target="_blank" rel="noopener">Skatteetaten forklarer begge trekkmåtene</a> slik:</p>`,
      table: {
        caption: 'Når passer tabelltrekk, og når passer prosenttrekk?',
        head: ['Situasjon', 'Passer best'],
        rows: [
          ['Én fast arbeidsgiver', 'Tabelltrekk'],
          ['Flere arbeidsgivere', 'Prosenttrekk'],
          ['Store variasjoner i inntekten gjennom året', 'Prosenttrekk'],
          ['Fastlønn kombinert med provisjon eller bonus', 'Prosenttrekk'],
          ['Sommerjobb med høy månedslønn i en kort periode', 'Prosenttrekk'],
        ],
      },
    },
    {
      h2: 'Vanlige feil med tabelltrekk',
      html: `<ul>
<li><strong>To arbeidsgivere bruker samme tabell.</strong> Bare én utbetaler skal trekke etter tabellen. Den andre skal bruke prosenten på skattekortet, ellers kan du få restskatt.</li>
<li><strong>Du ganger trekket med 12.</strong> Med en standardtabell trekkes det skatt i 10,5 måneder, ikke 12.</li>
<li><strong>Skattekortet har gamle tall.</strong> Sjekk inntekt og fradrag når du bytter jobb, får nytt lån eller går opp i lønn.</li>
<li><strong>Du tror trekket er den endelige skatten.</strong> Trekket er et forskudd. Vil du anslå skatten for hele året, bruker du <a href="${site}/skattekalkulator/">skattekalkulatoren</a>.</li>
</ul>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om tabellkort',
  faqs: [
    { q: 'Hva betyr tabell 8000 på skattekortet?', a: 'Tabell 8000 betyr at du ikke har fradrag eller tillegg utover minstefradrag og personfradrag. Den gir det høyeste trekket av standardtabellene fra 8000 til 8400.' },
    { q: 'Hva er forskjellen på tabell 8100 og 9100?', a: `Tabell 8100 gir ${kr(100000)} i fradrag, mens tabell 9100 gir ${kr(100000)} i tillegg til inntekten. Ved ${kr(40000)} i månedslønn er trekket ${kr(beregn(8100, 40000).trekk)} med tabell 8100 og ${kr(beregn(9100, 40000).trekk)} med tabell 9100.` },
    { q: 'Kan jeg velge prosenttrekk i stedet for tabelltrekk?', a: 'Ja, det kan du velge når du endrer skattekortet hos Skatteetaten. Får du forslag om tabelltrekk, kan du krysse av for at du ønsker prosenttrekk.' },
    { q: 'Hvorfor fikk jeg prosentkort da jeg endret skattekortet?', a: 'Et tabellkort blir alltid gjort om til prosentkort hvis du endrer det etter utgangen av mai. Endrer du det før, får du et nytt tabellkort.' },
    { q: 'Hvor mye skatt trekkes uten skattekort?', a: 'Uten skattekort skal arbeidsgiveren trekke 50 prosent skatt av lønnen. Da gjelder heller ikke trekkfritaket om sommeren og før jul.' },
  ],

  sources: [
    { name: 'Skatteetaten: Tabell- eller prosenttrekk i skattekortet', url: KILDE_TREKK },
    { name: 'Skatteetaten: Oversikt over tabelltrinnene for trekktabeller', url: KILDE_TRINN },
  ],

  related: [
    { name: 'Trinnskatt kalkulator', text: 'Se hvor mye trinnskatt du betaler på hvert trinn.', url: `${site}/trinnskattekalkulator/` },
    { name: 'Skattefradrag kalkulator', text: 'Få oversikt over fradrag som kan senke skatten.', url: `${site}/skattefradragskalkulator/` },
    { name: 'Marginalskatt kalkulator', text: 'Se hvor mye skatt du betaler av den neste kronen.', url: `${site}/marginalskatt-kalkulator/` },
    { name: 'Rentefradrag kalkulator', text: 'Beregn hva rentene på lånet gir i fradrag.', url: `${site}/rentefradrag-kalkulator/` },
    { name: 'Brutto vs netto', text: 'Se forskjellen på lønn før og etter skatt.', url: `${site}/brutto-vs-netto/` },
    { name: 'Skattekalkulator for pensjonister', text: 'Beregn skatt på pensjon og andre inntekter.', url: `${site}/skattekalkulator-pensjonist/` },
  ],
};

export default page;

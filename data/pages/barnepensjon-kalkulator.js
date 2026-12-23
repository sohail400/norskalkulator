// All content of https://norskalkulator.com/barnepensjon-kalkulator/ (new page, owner's request 2026-12-23), rendered
// by components/ToolPage.jsx. Every amount is calculated with lib/barnepensjon.js (same code as the calculator);
// sources are listed there.
import { beregn, G, FAKTOR, TREKK, TRYGDETID_FULL, ALDER_GRENSE } from '../../lib/barnepensjon.js';

const site = 'https://norskalkulator.com';
const NAV = 'https://www.nav.no/barnepensjon';
const NAVG = 'https://www.nav.no/grunnbelopet';
const TRKK = 'https://www.nav.no/skattetrekk';
const LOV = 'https://lovdata.no/dokument/NL/lov/1997-02-28-19/KAPITTEL_5-6';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;
const en = beregn({ foreldre: 'en' });
const begge = beregn({ foreldre: 'begge' });
const TIDER = [40, 30, 20, 10];

const page = {
  slug: 'barnepensjon-kalkulator',
  published: '2026-12-23T12:00:00+01:00',
  updated: '2026-12-23T12:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Barnepensjon kalkulator 2026: beløp og utbetaling',
  description: `Barnepensjon kalkulator: ${kr(en.perBarn)} per måned før skatt når én forelder er død, ${kr(begge.perBarn)} når begge er døde. Regn ut ditt beløp.`,
  h1: 'Barnepensjon kalkulator: hvor mye får barnet?',
  breadcrumb: 'Barnepensjon kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Barnepensjonen er 1 G, ${kr(en.perBarn)} i måneden før skatt, når én forelder er død, og 2,25 G når begge er døde.`,
  calculator: {
    file: 'barnepensjon', // data/calculators/barnepensjon.{html,css,ui.js}
    math: 'lib/barnepensjon.js',
    name: 'Barnepensjon kalkulator',
    description: 'Regner ut barnepensjon fra folketrygden per måned og år, med trygdetid, skattetrekk og hvor lenge den utbetales.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Hvor mye er barnepensjonen?',
      html: `<p>Barnepensjon fra folketrygden beregnes av grunnbeløpet (G), som er ${kr(G)} fra 1. mai 2026. Hvert barn får sitt eget beløp: det deles ikke mellom søsken. Barnepensjon kalkulatoren bruker reglene i folketrygdloven § 18-5.</p>`,
      table: {
        caption: 'Barnepensjon per barn med full trygdetid, før skatt',
        head: ['Mistet', 'Per år', 'Per måned', 'Utbetalt etter 17 % trekk'],
        rows: [
          ['Én forelder (1 G)', kr(G * FAKTOR.en), kr(en.perBarn), kr(en.netto)],
          ['Begge foreldre (2,25 G)', kr(G * FAKTOR.begge), kr(begge.perBarn), kr(begge.netto)],
        ],
      },
      after: '<p>Har barnet bare én juridisk forelder, og den dør, gjelder satsen for begge foreldre.</p>',
    },
    {
      h2: 'Barnepensjon ved kort trygdetid: eksempel',
      html: `<p>Full barnepensjon krever minst ${TRYGDETID_FULL} års trygdetid hos avdøde. Er trygdetiden kortere, reduseres beløpet forholdsmessig. Mistet barnet begge, brukes den lengste trygdetiden.</p>`,
      table: {
        caption: 'Barnepensjon per måned før skatt etter trygdetid',
        head: ['Trygdetid', 'Én forelder', 'Begge foreldre'],
        rows: TIDER.map((t) => [`${t} år`, kr(beregn({ foreldre: 'en', trygdetid: t }).perBarn), kr(beregn({ foreldre: 'begge', trygdetid: t }).perBarn)]),
      },
    },
    {
      h2: 'Hvem kan få barnepensjon?',
      html: `<ul>
<li>Du er under ${ALDER_GRENSE} år og har mistet én eller begge foreldrene.</li>
<li>Avdøde var medlem i folketrygden, eller fikk pensjon eller uføretrygd, de siste 5 årene før dødsfallet. Loven har noen unntak.</li>
<li>Du er selv medlem i folketrygden.</li>
</ul>
<p>Det har ikke noe å si om foreldrene var gift, skilt eller samboere. Pensjonen utbetales til og med måneden du fyller ${ALDER_GRENSE} år.</p>`,
    },
    {
      h2: 'Skatt på barnepensjon',
      html: `<p>Nav trekker fast ${TREKK * 100} % skatt av barnepensjonen, og du trenger ikke skattekort for den. Trekket er ikke nødvendigvis den endelige skatten. Barnepensjon har et eget fradrag i skatteoppgjøret, så sjekk skattemeldingen.</p>`,
    },
    {
      h2: 'Uføretrygd, AAP og institusjon',
      html: `<p>Barnepensjonen faller bort krone for krone mot barnets uføretrygd. Får barnet arbeidsavklaringspenger (AAP), er det AAP-en som reduseres. Ved lengre opphold i institusjon med fri kost og losji kan barnepensjonen bli redusert. Kalkulatoren tar ikke med dette, og heller ikke de egne reglene ved yrkesskade.</p>
<p>Se også ${a('ufoeretrygd-kalkulator', 'uføretrygdkalkulatoren')} og ${a('grunnbelop-kalkulator', 'grunnbeløp-kalkulatoren')}.</p>`,
    },
    {
      h2: 'Hvordan søke om barnepensjon?',
      html: '<p>Du søker Nav. Er barnet under 18 år, søker forelderen eller vergen. Fra 18 år søker du selv. Nav kan etterbetale for inntil 3 år før måneden de får søknaden. Var avdøde med i en tjenestepensjonsordning, bør du også sjekke den.</p>',
    },
  ],

  faqTitle: 'Spørsmål og svar om barnepensjon',
  faqs: [
    { q: 'Hvor mye er barnepensjon i 2026?', a: `Fra 1. mai 2026 er den ${kr(G)} i året per barn når én forelder er død, og ${kr(G * FAKTOR.begge)} når begge er døde, før skatt.` },
    { q: 'Deles barnepensjonen mellom søsken?', a: 'Nei. Etter reglene fra 2024 får hvert barn sitt eget fulle beløp.' },
    { q: 'Hvor lenge får man barnepensjon?', a: `Til og med måneden du fyller ${ALDER_GRENSE} år.` },
    { q: 'Må man være under utdanning for å få barnepensjon?', a: `Nei. Etter reglene fra 2024 kan du få barnepensjon til ${ALDER_GRENSE} år uten krav om utdanning.` },
    { q: 'Er barnepensjon skattepliktig?', a: `Ja. Nav trekker ${TREKK * 100} % skatt. Barnepensjon regnes som pensjonsinntekt.` },
    { q: 'Får man barnepensjon hvis foreldrene var skilt?', a: 'Ja. Retten er den samme om foreldrene var gift, skilt eller samboere.' },
    { q: 'Kan man få barnepensjon tilbake i tid?', a: 'Nav kan etterbetale for inntil 3 år fra måneden de mottar søknaden.' },
    { q: 'Påvirker uføretrygd barnepensjonen?', a: 'Ja. Får barnet uføretrygd, trekkes barnepensjonen krone for krone.' },
  ],

  sources: [
    { name: 'Nav: Barnepensjon', url: NAV },
    { name: 'Lovdata: Folketrygdloven kapittel 18', url: LOV },
    { name: 'Nav: Grunnbeløpet i folketrygden', url: NAVG },
    { name: 'Nav: Skattetrekk på utbetalinger', url: TRKK },
  ],

  next: ['grunnbelop-kalkulator', 'ufoeretrygd-kalkulator', 'barnetrygd-kalkulator'],
  more: ['pleiepenger-kalkulator', 'aap-kalkulator', 'minstepensjon-kalkulator', 'pensjonsalder-kalkulator', 'barnebidrag-kalkulator', 'budsjett-kalkulator'],

  related: [
    { name: 'Grunnbeløp kalkulator', text: 'Regn mellom G og kroner.', url: `${site}/grunnbelop-kalkulator/` },
    { name: 'Uføretrygd kalkulator', text: 'Anslå uføretrygden.', url: `${site}/ufoeretrygd-kalkulator/` },
    { name: 'Barnetrygd kalkulator', text: 'Barnetrygd per måned og år.', url: `${site}/barnetrygd-kalkulator/` },
  ],
};

export default page;

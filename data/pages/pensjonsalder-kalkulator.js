// All content of https://norskalkulator.com/pensjonsalder-kalkulator/ (new page, owner's request 2026-12-22),
// rendered by components/ToolPage.jsx. Every date is calculated with lib/pensjonsalder.js (same code as the
// calculator). Sources checked 2026-12-22: folketrygdloven §§ 20-2, 20-15, 22-12 (Lovdata), arbeidsmiljøloven
// § 15-13 a (Lovdata), nav.no/alderspensjon, nav.no/pensjonsalder (Regjeringen's proposal, høring to 17.02.2027).
// When the Storting adopts new age limits: lib/pensjonsalder.js, this file and `updated`.
import { NEDRE, NORMAL, STILLINGSVERN, OPPTJENING_TIL, FORSLAG, beregn, uttak, fyller, dato, maaned } from '../../lib/pensjonsalder.js';

const site = 'https://norskalkulator.com';
const NAV = 'https://www.nav.no/alderspensjon';
const NAV_FORSLAG = 'https://www.nav.no/pensjonsalder';
const LOV = 'https://lovdata.no/dokument/NL/lov/1997-02-28-19/KAPITTEL_6-2';
const AML = 'https://lovdata.no/dokument/NL/lov/2005-06-17-62/KAPITTEL_17';

const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;
const IDAG = { d: 22, m: 11, y: 2026 }; // the day the examples were written

// Worked examples
const ex = { d: 15, m: 4, y: 1965 }; // 15 May 1965
const r = beregn(ex, IDAG);
const ex67 = { d: 10, m: 2, y: 1967 }; // 10 March 1967 (first kull in the proposal)
const f67 = beregn(ex67, IDAG).forslag;
const kull = [1960, 1962, 1964, 1965, 1966, 1967, 1970, 1980, 1990].map((y) => {
  const f = { d: 1, m: 0, y };
  return [`${y}`, maaned(uttak(f, NEDRE)), maaned(uttak(f, NORMAL)), String(fyller(f, STILLINGSVERN).y)];
});

const page = {
  slug: 'pensjonsalder-kalkulator',
  published: '2026-12-22T21:00:00+01:00',
  updated: '2026-12-22T21:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Pensjonsalder kalkulator – når kan du gå av med pensjon?',
  description: `Pensjonsalder kalkulator: født ${dato(ex)} kan du ta ut pensjon fra ${maaned(r.uttak62)} med høy nok opptjening, og alle får den fra ${maaned(r.uttak67)}.`,
  h1: 'Pensjonsalder kalkulator: når kan du ta ut alderspensjon?',
  breadcrumb: 'Pensjonsalder kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Pensjonsalder kalkulator: født ${dato(ex)} gir uttak tidligst fra ${maaned(r.uttak62)} og rett til pensjon fra ${maaned(r.uttak67)}.`,
  calculator: {
    file: 'pensjonsalder', // data/calculators/pensjonsalder.{html,css,ui.js}
    math: 'lib/pensjonsalder.js',
    name: 'Pensjonsalder kalkulator',
    description: 'Regner ut når du fyller 62, 67, 72 og 75 år, første måned du kan ta ut alderspensjon fra folketrygden, og hvor lenge det er til, etter dagens regler.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Pensjonsalder i Norge i dag',
      html: `<p>Kalkulatoren bygger på reglene i folketrygdloven kapittel 20. Alle har rett til alderspensjon fra folketrygden fra ${NORMAL} år. Du kan ta ut alderspensjon tidligst fra fylte ${NEDRE} år (§ 20-2), men før ${NORMAL} år bare hvis pensjonen din ved ${NORMAL} år blir minst like høy som garantipensjonen med full trygdetid (§ 20-15). Det er dette Nav kaller «høy nok opptjening».</p>
<p>Pensjonen utbetales fra og med måneden etter at du fyller årene (§ 22-12). Fyller du ${NORMAL} år i mai, får du altså alderspensjon fra juni.</p>`,
      table: {
        caption: 'Aldersgrenser for alderspensjon etter dagens regler',
        head: ['Alder', 'Hva skjer'],
        rows: [
          [`${NEDRE} år`, 'Tidligste uttak av alderspensjon, med høy nok opptjening'],
          [`${NORMAL} år`, 'Alle har rett til alderspensjon fra folketrygden'],
          [`${STILLINGSVERN} år`, 'Arbeidsgiveren kan avslutte arbeidsforholdet (arbeidsmiljøloven § 15-13 a)'],
          [`${OPPTJENING_TIL} år`, 'Du tjener opp pensjon til og med året du fyller 75 år (Nav)'],
        ],
      },
    },
    {
      h2: 'Pensjonsalder per årskull',
      html: '<p>Tabellen viser første måned med pensjon for en som er født 1. januar, etter reglene som gjelder i dag. Er du født senere i året, flytter datoene seg tilsvarende. Bruk kalkulatoren over for din egen fødselsdato.</p>',
      table: {
        caption: 'Første måned med alderspensjon for fødsel 1. januar (dagens regler)',
        head: ['Født', `Tidligst (${NEDRE} år)`, `Alle (${NORMAL} år)`, `${STILLINGSVERN} år i`],
        rows: kull,
      },
      after: `<p>For årskull fra ${FORSLAG.fra} kan grensene bli høyere hvis forslaget om økt pensjonsalder blir vedtatt. Se neste avsnitt.</p>`,
    },
    {
      h2: 'Forslag om høyere pensjonsalder fra 1967-kullet',
      html: `<p>Regjeringen sendte i desember 2026 på høring et forslag om å øke pensjonsalderen gradvis i takt med økt levealder. Forslaget er ikke vedtatt. Ifølge Nav må de som er født i ${FORSLAG.fra}, jobbe tre måneder lenger enn forrige årskull for å få samme pensjon, og hvert yngre årskull ca. én til to måneder lenger enn kullet før. Den nye grensen kalles normert pensjonsalder.</p>
<p>For ${FORSLAG.fra}-kullet blir den nedre aldersgrensen ${NEDRE} år og tre måneder. En som er født ${dato(ex67)}, kan da tidligst ta ut pensjon fra ${maaned(f67.uttakNedre)}, mot ${maaned(beregn(ex67, IDAG).uttak62)} etter dagens regler. Høringsfristen er ${FORSLAG.horingsfrist}, og planen er at endringene skal gjelde fra ${FORSLAG.ikraft}. Tallene for kull etter ${FORSLAG.fra} er ikke fastsatt ennå, så kalkulatoren viser dagens regler for dem og en merknad.</p>`,
    },
    {
      h2: 'Slik bruker du pensjonsalder kalkulatoren',
      html: `<p>Eksempel: Du er født ${dato(ex)}. Da fyller du ${NEDRE} år ${dato(r.fyller62)}, og første måned du kan ta ut pensjon er ${maaned(r.uttak62)}. Du fyller ${NORMAL} år ${dato(r.fyller67)} og har rett til alderspensjon fra ${maaned(r.uttak67)}. Arbeidsgiveren kan tidligst avslutte arbeidsforholdet på grunn av alder ${dato(r.fyller72)}.</p>
<h3>Kan jeg gå av før 67?</h3>
<p>Det avhenger av hva du har tjent opp, ikke bare av alderen. Logg inn på Din pensjon på nav.no for å se om du har høy nok opptjening til å ta ut pensjon fra ${NEDRE} år. Tar du ut pensjon tidlig, blir den lavere hver måned, fordi den fordeles over flere år.</p>
<h3>AFP og tjenestepensjon</h3>
<p>Avtalefestet pensjon (AFP) og tjenestepensjon har egne regler. Se ${a('afp-kalkulator', 'AFP-kalkulatoren')} og ${a('ips-kalkulator', 'IPS-kalkulatoren')} for egen sparing, og ${a('skattekalkulator-pensjonist', 'skattekalkulatoren for pensjonister')} for skatten.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om pensjonsalder',
  faqs: [
    { q: 'Hva er pensjonsalderen i Norge?', a: `Alle har rett til alderspensjon fra folketrygden fra ${NORMAL} år. Med høy nok opptjening kan du ta den ut fra ${NEDRE} år.` },
    { q: 'Når får jeg første utbetaling av alderspensjon?', a: 'Fra og med måneden etter at du fyller årene. Fyller du 67 år i mars, får du pensjon fra april.' },
    { q: 'Kan jeg ta ut pensjon fra 62 år?', a: `Ja, hvis pensjonen din ved ${NORMAL} år blir minst like høy som garantipensjonen med full trygdetid. Det kan du sjekke på Din pensjon på nav.no.` },
    { q: 'Hvordan regner pensjonsalder kalkulatoren?', a: 'Den legger 62, 67, 72 og 75 år til fødselsdatoen din og viser første måned med pensjon, som er måneden etter at du fyller årene.' },
    { q: 'Blir pensjonsalderen høyere?', a: `Regjeringen har foreslått høyere pensjonsalder fra ${FORSLAG.fra}-kullet, med tre måneder for de som er født i ${FORSLAG.fra}. Forslaget er på høring til ${FORSLAG.horingsfrist} og er ikke vedtatt.` },
    { q: 'Hva er normert pensjonsalder?', a: 'Det er navnet på den nye aldersgrensen i forslaget fra regjeringen. Den skal øke i takt med levealderen, og den nedre grensen for uttak skal øke like mye.' },
    { q: 'Må jeg slutte å jobbe når jeg tar ut pensjon?', a: 'Nei. Ifølge Nav kan du jobbe så mye du vil samtidig som du tar ut alderspensjon fra folketrygden, uten at den blir redusert. Arbeidsgiveren kan avslutte arbeidsforholdet på grunn av alder når du fyller 72 år.' },
    { q: 'Hvor lenge kan jeg tjene opp pensjon?', a: `Etter dagens regler til og med året du fyller ${OPPTJENING_TIL} år. I forslaget fra regjeringen skal også denne grensen øke.` },
    { q: 'Viser kalkulatoren hvor mye jeg får i pensjon?', a: 'Nei, den viser bare datoene. Beløpet avhenger av opptjeningen din, og det ser du på Din pensjon på nav.no.' },
  ],

  sources: [
    { name: 'Nav: Alderspensjon, når kan du ta ut pensjon', url: NAV },
    { name: 'Nav: Forslag om økt pensjonsalder (desember 2026)', url: NAV_FORSLAG },
    { name: 'Lovdata: Folketrygdloven kapittel 20, §§ 20-2 og 20-15', url: LOV },
    { name: 'Lovdata: Arbeidsmiljøloven § 15-13 a, aldersgrense 72 år', url: AML },
  ],

  next: ['afp-kalkulator', 'minstepensjon-kalkulator', 'ips-kalkulator'],
  more: ['grunnbelop-kalkulator', 'sykepenger-kalkulator', 'dagpengekalkulator-2026', 'aap-kalkulator', 'sparekalkulator', 'lonnskalkulator'],

  related: [
    { name: 'AFP kalkulator', text: 'Avtalefestet pensjon i privat sektor.', url: `${site}/afp-kalkulator/` },
    { name: 'Minstepensjon kalkulator', text: 'Garantipensjon og minste pensjonsnivå.', url: `${site}/minstepensjon-kalkulator/` },
    { name: 'Skattekalkulator pensjonist', text: 'Skatt på pensjon i 2026.', url: `${site}/skattekalkulator-pensjonist/` },
  ],
};

export default page;

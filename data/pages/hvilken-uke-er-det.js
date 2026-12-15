// All content of https://norskalkulator.com/hvilken-uke-er-det/ (new page, owner's request 2026-12-15), rendered by
// components/ToolPage.jsx. Every date is calculated with lib/datoer.js, the same functions the calculator uses.
// NEW YEAR: change AAR below; the tables and examples follow.
import { dato, isoUke, ukeStart, ukerIAar, leggTil, ukedag, datoTekst, datoKort } from '../../lib/datoer.js';

const site = 'https://norskalkulator.com';
const SNL = 'https://snl.no/uke';
const AAR = 2026;
const NESTE = AAR + 1;

const tabell = (aar) => Array.from({ length: ukerIAar(aar) }, (_, i) => {
  const s = ukeStart(aar, i + 1);
  return [`Uke ${i + 1}`, `${ukedag(s)} ${datoKort(s)}`, `${ukedag(leggTil(s, 6))} ${datoKort(leggTil(s, 6))}`];
});
const nyttaar = dato(NESTE, 1, 1);
const store = Array.from({ length: 21 }, (_, i) => 2020 + i).filter((y) => ukerIAar(y) === 53);
const forste = (aar) => ukeStart(aar, 1);
const stor = (s) => s[0].toUpperCase() + s.slice(1);

const page = {
  slug: 'hvilken-uke-er-det',
  published: '2026-12-15T12:00:00+01:00',
  updated: '2026-12-15T12:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: `Hvilken uke er det? Ukenummer i dag og ukeliste ${AAR}`,
  description: `Hvilken uke er det i dag? Se dagens ukenummer med en gang, finn uken for en hvilken som helst dato og se alle ukenumrene for ${AAR} og ${NESTE}.`,
  h1: 'Hvilken uke er det i dag?',
  breadcrumb: 'Hvilken uke er det',
  category: { name: 'Matematikk', url: `${site}/kategori/matematikk/` },
  intro: `Her ser du hvilken uke det er i dag, med datoene for uken fra mandag til søndag. Du kan også finne ukenummeret for en hvilken som helst dato, og se alle ukene i ${AAR}. ${AAR} har ${ukerIAar(AAR)} uker.`,
  calculator: {
    file: 'ukenummer', // data/calculators/ukenummer.{html,css,ui.js}
    math: 'lib/datoer.js',
    name: 'Ukenummer i dag',
    description: 'Viser dagens ukenummer, ukenummeret for en valgt dato og datoene i en valgt uke, etter ISO 8601.',
    category: 'UtilitiesApplication',
  },

  sections: [
    {
      h2: 'Slik regnes ukenummer ut i Norge',
      html: `<p>Norge bruker ukenummer etter den internasjonale standarden ISO 8601. Reglene er enkle:</p>
<ul>
<li><strong>Uken starter på mandag</strong> og slutter på søndag.</li>
<li><strong>Uke 1 er uken med årets første torsdag.</strong> Det betyr at uke 1 har minst fire dager i det nye året.</li>
<li>Et år har <strong>52 eller 53 uker</strong>.</li>
</ul>
<p>Derfor kan de første dagene i januar høre til siste uke i året før, og de siste dagene i desember kan høre til uke 1 i året etter. 1. januar ${NESTE} er en ${ukedag(nyttaar)}, og den dagen er i uke ${isoUke(nyttaar).uke}${isoUke(nyttaar).aar !== NESTE ? ` i ${isoUke(nyttaar).aar}` : ''}. Uke 1 i ${NESTE} starter ${ukedag(forste(NESTE))} ${datoTekst(forste(NESTE), true)}.</p>
<p>Trenger du antall uker mellom to datoer, bruker du <a href="${site}/ukekalkulator/">ukekalkulatoren</a>.</p>`,
    },
    {
      h2: `Ukenummer ${AAR}`,
      html: `<p>${AAR} har ${ukerIAar(AAR)} uker. Uke 1 starter ${ukedag(forste(AAR))} ${datoTekst(forste(AAR), true)}, og uke ${ukerIAar(AAR)} slutter ${ukedag(leggTil(ukeStart(AAR, ukerIAar(AAR)), 6))} ${datoTekst(leggTil(ukeStart(AAR, ukerIAar(AAR)), 6), true)}.</p>`,
      table: { caption: `Alle ukenumre i ${AAR} med første og siste dag`, head: ['Uke', 'Fra', 'Til'], rows: tabell(AAR) },
    },
    {
      h2: `Ukenummer ${NESTE}`,
      html: `<p>${NESTE} har ${ukerIAar(NESTE)} uker. Uke 1 starter ${ukedag(forste(NESTE))} ${datoTekst(forste(NESTE), true)}.</p>`,
      table: { caption: `Alle ukenumre i ${NESTE} med første og siste dag`, head: ['Uke', 'Fra', 'Til'], rows: tabell(NESTE) },
    },
    {
      h2: 'Hvorfor har noen år 53 uker?',
      html: `<p>Et vanlig år har 52 hele uker og én dag til, og et skuddår har to dager til. Disse ekstra dagene samler seg opp, og omtrent hvert femte til sjette år blir det en uke 53. Det skjer når året starter på en torsdag, eller når et skuddår starter på en onsdag.</p>
<p>Fra 2020 til 2040 har disse årene 53 uker: ${store.join(', ')}.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om ukenummer',
  faqs: [
    { q: 'Hvilken uke er det nå?', a: 'Kalkulatoren øverst på siden viser dagens ukenummer, regnet ut fra datoen på enheten din. Der ser du også hvilke datoer uken går fra og til.' },
    { q: `Hvor mange uker er det i ${AAR}?`, a: `${AAR} har ${ukerIAar(AAR)} uker. ${NESTE} har ${ukerIAar(NESTE)} uker.` },
    { q: 'Når starter uke 1?', a: `Uke 1 er uken med årets første torsdag. I ${AAR} startet uke 1 ${ukedag(forste(AAR))} ${datoTekst(forste(AAR), true)}, og i ${NESTE} starter den ${ukedag(forste(NESTE))} ${datoTekst(forste(NESTE), true)}.` },
    { q: 'Starter uken på mandag eller søndag?', a: 'I Norge starter uken på mandag. I USA starter den ofte på søndag, og der kan ukenumrene derfor være annerledes.' },
    { q: `Hvilken uke er julaften ${AAR}?`, a: `Julaften, ${datoTekst(dato(AAR, 12, 24), true)}, er en ${ukedag(dato(AAR, 12, 24))} i uke ${isoUke(dato(AAR, 12, 24)).uke}.` },
    { q: `Hvilken uke er 17. mai ${NESTE}?`, a: `${stor(ukedag(dato(NESTE, 5, 17)))} 17. mai ${NESTE} er i uke ${isoUke(dato(NESTE, 5, 17)).uke}.` },
  ],

  sources: [
    { name: 'Store norske leksikon: Uke', url: SNL },
  ],

  related: [
    { name: 'Ukekalkulator', text: 'Finn antall uker mellom to datoer.', url: `${site}/ukekalkulator/` },
    { name: 'Helligdager og røde dager', text: 'Se alle helligdager og røde dager i året.', url: `${site}/helligdager/` },
    { name: 'Hvilken dag i året er det i dag', text: 'Se dagnummeret og hvor mye av året som har gått.', url: `${site}/hvilken-dag-i-aret-er-det-i-dag/` },
    { name: 'Dato kalkulator', text: 'Legg til eller trekk fra dager, og finn dager mellom to datoer.', url: `${site}/dato-kalkulator/` },
    { name: 'Hvor mange uker er det til jul', text: 'Se hvor mange uker og dager det er igjen til julaften.', url: `${site}/hvor-mange-uker-er-det-til-jul/` },
    { name: 'Hvor mange ukedager er det i et år', text: 'Se antall arbeidsdager og ukedager i året.', url: `${site}/hvor-mange-ukedager-er-det-i-et-ar/` },
  ],
};

export default page;

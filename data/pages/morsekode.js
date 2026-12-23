// All content of https://norskalkulator.com/morsekode/ (new page, owner's request 2026-12-23), rendered by
// components/ToolPage.jsx. Codes come from lib/morse.js (same table as the translator); sources are listed there.
import { BOKSTAVER, TALL, TEGN, tilMorse } from '../../lib/morse.js';

const site = 'https://norskalkulator.com';
const ITU = 'https://www.itu.int/rec/R-REC-M.1677-1-200910-I/en';
const SNL = 'https://snl.no/morsetegn';
const LB1VD = 'https://www.qsl.net/lb1vd/web/morse.htm';

const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;
const vis = (k) => `<code>${k}</code>`;
/** pairs in `n` columns side by side, so the table is short on phones */
const rader = (obj, n) => {
  const e = Object.entries(obj);
  const r = Math.ceil(e.length / n);
  return Array.from({ length: r }, (_, i) => Array.from({ length: n }, (__, k) => e[i + k * r] || ['', '']).flat());
};
const hode = (n) => Array.from({ length: n }, () => ['Tegn', 'Kode']).flat();
const EKSEMPLER = ['SOS', 'HEI', 'NORGE', 'JEG ELSKER DEG', 'GOD JUL'];

const page = {
  slug: 'morsekode',
  published: '2026-12-23T14:00:00+01:00',
  updated: '2026-12-23T14:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Morsekode oversetter – tekst til morse med lyd',
  description: `Morsekode oversetter: SOS er ${tilMorse('SOS').kode}. Oversett tekst til morse og tilbake, hør lyden og se hele morsealfabetet med Æ, Ø og Å.`,
  h1: 'Morsekode oversetter: tekst til morse og tilbake',
  breadcrumb: 'Morsekode',
  category: { name: 'Matematikk', url: `${site}/kategori/matematikk/` },
  shortAnswer: `SOS i morsekode er ${tilMorse('SOS').kode}: tre korte, tre lange og tre korte signaler.`,
  calculator: {
    file: 'morse', // data/calculators/morse.{html,css,ui.js}
    math: 'lib/morse.js',
    name: 'Morsekode oversetter',
    description: 'Oversetter tekst til morsekode og morsekode til tekst, med norske bokstaver og avspilling av lyd.',
    category: 'UtilitiesApplication',
  },

  sections: [
    {
      h2: 'Morsealfabetet med Æ, Ø og Å',
      html: '<p>Morsekode skriver hver bokstav som korte signaler (prikk) og lange signaler (strek). Det skilles ikke mellom store og små bokstaver. Morsekode oversetteren bruker den internasjonale standarden, med de norske bokstavene i tillegg.</p>',
      table: { caption: 'Morsealfabetet', head: hode(3), rows: rader(BOKSTAVER, 3) },
    },
    {
      h2: 'Tall i morsekode',
      html: '<p>Alle tall har fem signaler.</p>',
      table: { caption: 'Tallene 0–9 i morsekode', head: hode(2), rows: rader(TALL, 2) },
    },
    {
      h2: 'Skilletegn i morsekode',
      html: '<p>Disse tegnene har egne koder i ITU-standarden.</p>',
      table: { caption: 'Skilletegn', head: hode(2), rows: rader(TEGN, 2) },
    },
    {
      h2: 'Ord og uttrykk i morsekode: eksempler',
      html: '<p>Her står bokstavene med mellomrom mellom seg, og ordene skilles med skråstrek.</p>',
      table: { caption: 'Eksempler', head: ['Tekst', 'Morsekode'], rows: EKSEMPLER.map((t) => [t, tilMorse(t).kode]) },
    },
    {
      h2: 'Slik leser og sender du morsekode',
      html: `<ul>
<li>En strek varer like lenge som tre prikker.</li>
<li>Mellom signalene i samme bokstav er pausen én prikk.</li>
<li>Mellom to bokstaver er pausen tre prikker.</li>
<li>Mellom to ord er pausen sju prikker.</li>
</ul>
<p>Morsekode kan sendes som lyd, lys eller tegn på papir. SOS (${vis(tilMorse('SOS').kode)}) kan for eksempel blinkes med en lommelykt i en nødsituasjon. Morsealfabetet ble utviklet i 1838 av Samuel Morse med hjelp av assistenten hans.</p>
<p>Se også ${a('romertall-kalkulator', 'romertall kalkulatoren')} og ${a('ordteller', 'ordtelleren')}.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om morsekode',
  faqs: [
    { q: 'Hva er SOS i morsekode?', a: `SOS er ${tilMorse('SOS').kode}: tre korte, tre lange og tre korte signaler.` },
    { q: 'Hva er Æ, Ø og Å i morsekode?', a: `Æ er ${BOKSTAVER['Æ']}, Ø er ${BOKSTAVER['Ø']} og Å er ${BOKSTAVER['Å']}.` },
    { q: 'Hvordan skriver man hei i morsekode?', a: `HEI er ${tilMorse('HEI').kode}.` },
    { q: 'Hva er jeg elsker deg i morsekode?', a: `JEG ELSKER DEG er ${tilMorse('JEG ELSKER DEG').kode}.` },
    { q: 'Hvordan skiller man ord i morsekode?', a: 'Med en pause på sju prikklengder. Skriftlig brukes ofte skråstrek mellom ordene.' },
    { q: 'Er morsekode det samme i alle land?', a: 'De latinske bokstavene og tallene følger en internasjonal standard fra ITU. Norske bokstaver som Æ, Ø og Å kommer i tillegg.' },
    { q: 'Hvem fant opp morsekoden?', a: 'Morsealfabetet ble utviklet i 1838 av Samuel Morse med hjelp av assistenten hans.' },
    { q: 'Kan jeg høre morsekoden?', a: 'Ja. Trykk «Spill av lyd» under resultatet. Du kan velge sakte, normal eller rask fart.' },
  ],

  sources: [
    { name: 'ITU: Recommendation M.1677-1, International Morse code', url: ITU },
    { name: 'Store norske leksikon: morsetegn', url: SNL },
    { name: 'LB1VD: morsealfabetet med norske tegn', url: LB1VD },
  ],

  next: ['romertall-kalkulator', 'ordteller', 'gangetabell'],
  more: ['matteregner', 'prosentkalkulator-enkel-prosentregning-pa-nett', 'brok-kalkulator', 'trekantkalkulator', 'ukekalkulator', 'karakterpoeng-kalkulator'],

  related: [
    { name: 'Romertall kalkulator', text: 'Tall til romertall og tilbake.', url: `${site}/romertall-kalkulator/` },
    { name: 'Ordteller', text: 'Tell ord og tegn.', url: `${site}/ordteller/` },
    { name: 'Gangetabell', text: 'Lær og øv på gangetabellen.', url: `${site}/gangetabell/` },
  ],
};

export default page;

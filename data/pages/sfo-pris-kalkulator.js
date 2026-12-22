// All content of https://norskalkulator.com/sfo-pris-kalkulator/ (new page, owner's request 2026-12-22), rendered by
// components/ToolPage.jsx. Every amount is calculated with lib/sfo.js (same code as the calculator) from example
// prices; sources are listed there. The grade 4 note is from the 2027 budget agreement (Innst. 2 S (2026–2027)).
import { beregn, ANDEL_INNTEKT, GRATIS_TIMER, EKSEMPEL } from '../../lib/sfo.js';

const site = 'https://norskalkulator.com';
const LOV = 'https://lovdata.no/dokument/NL/lov/2023-06-09-30/KAPITTEL_4';
const FORSKRIFT = 'https://lovdata.no/dokument/SF/forskrift/2024-06-03-900/KAPITTEL_1-2';
const UDIR = 'https://www.udir.no/regelverkstolkninger/opplaring/Leksehjelp/veileder-om-moderasjonsordninger-i-sfo/';
const STORTING = 'https://www.stortinget.no/no/Saker-og-publikasjoner/Publikasjoner/Innstillinger/Stortinget/2026-2027/inns-202627-002s/?m=2';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const nb = (v) => kr(v).replace(/ /g, '\u00a0');
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;
const { full, pris13 } = EKSEMPEL;
const calc = (trinn, inntekt) => beregn({ full, pris13, barn: [{ trinn }], inntekt });
const INNTEKTER = [200000, 300000, 400000, 500000, 600000, 800000];
const udirEks = 30000; // the yearly price in Udir's own example
const grense = (full * 11) / ANDEL_INNTEKT;

const page = {
  slug: 'sfo-pris-kalkulator',
  published: '2026-12-22T23:45:00+01:00',
  updated: '2026-12-22T23:45:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'SFO pris kalkulator – gratis timer og 6 %-regelen',
  description: `SFO pris kalkulator: ${GRATIS_TIMER} timer gratis på 1.–3. trinn og maks ${ANDEL_INNTEKT * 100} % av inntekten per barn. Legg inn kommunens priser og se hva du betaler.`,
  h1: 'SFO pris kalkulator: hva må du betale?',
  breadcrumb: 'SFO pris kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Elever på 1.–3. trinn får ${GRATIS_TIMER} timer gratis SFO i uken, og ingen skal betale over ${ANDEL_INNTEKT * 100} % av inntekten per barn.`,
  calculator: {
    file: 'sfo', // data/calculators/sfo.{html,css,ui.js}
    math: 'lib/sfo.js',
    name: 'SFO pris kalkulator',
    description: 'Regner ut foreldrebetaling i SFO fra kommunens priser med 12 gratis timer, 6-prosentregelen, søskenrabatt og matpenger.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Hva koster SFO?',
      html: `<p>Det finnes ingen nasjonal makspris på SFO. Hver kommune bestemmer prisen i sin egen forskrift, så SFO pris kalkulatoren tar utgangspunkt i prisene du legger inn. Du finner dem på kommunens nettside. To nasjonale regler gjelder alle steder:</p>
<ul>
<li><strong>${GRATIS_TIMER} timer gratis per uke</strong> for elever på 1.–3. trinn (opplæringslova § 4-5). Det gjelder både heltids- og deltidsplass.</li>
<li><strong>Maks ${ANDEL_INNTEKT * 100} % av inntekten</strong> per barn for 1.–4. trinn, når du søker om redusert betaling (opplæringsforskrifta § 2-4).</li>
</ul>
<p>Kommunen kan i tillegg ta betalt for mat.</p>`,
    },
    {
      h2: 'Redusert SFO-pris ved lav inntekt: eksempel',
      html: `<p>Tabellen bruker eksempelpriser: ${kr(full)} uten gratistimer og ${kr(pris13)} på 1.–3. trinn, i 11 måneder. Prisene i din kommune kan være helt andre.</p>`,
      table: {
        caption: `Pris per måned for ett barn (eksempelpriser ${kr(full)} og ${kr(pris13)})`,
        head: ['Inntekt', '1.–3. trinn', '4. trinn'],
        rows: INNTEKTER.map((i) => [kr(i), kr(calc('13', i).oppholdMnd), kr(calc('4', i).oppholdMnd)]),
      },
      after: `<p>Med en pris på ${kr(full)} i 11 måneder får du redusert betaling når inntekten er under ${kr(grense)}. Utdanningsdirektoratet viser det samme prinsippet: koster SFO ${kr(udirEks)} i året, gjelder retten inntekter under ${kr(udirEks / ANDEL_INNTEKT)}.</p>`,
    },
    {
      h2: 'Slik regner SFO pris kalkulatoren',
      html: `<ol>
<li>Prisen uten gratistimer settes til høyst ${ANDEL_INNTEKT * 100} % av inntekten delt på antall betalingsmåneder.</li>
<li>For 1.–3. trinn trekkes verdien av gratistimene fra etterpå. Verdien er forskjellen mellom de to prisene du legger inn.</li>
<li>Eventuell søskenrabatt gis til alle barn unntatt det dyreste.</li>
<li>Matpenger legges til, og årsprisen er månedsprisen ganger antall måneder.</li>
</ol>
<p>Kommunene regner gratistimene på ulike måter, så kommunens regning kan avvike noe. Se også ${a('barnehage-pris-kalkulator', 'barnehage pris kalkulatoren')} og ${a('barnetrygd-kalkulator', 'barnetrygdkalkulatoren')}.</p>`,
    },
    {
      h2: 'Endringer fra august 2027',
      html: '<p>Budsjettavtalen for 2027 har satt av penger til 12 timer gratis SFO også på 4. trinn i kommuner i sentralitetssone 4, 5 og 6 fra 1. august 2027. Kalkulatoren regner med dagens regler. Spør kommunen om det gjelder dere.</p>',
    },
    {
      h2: 'Elever med særlige behov',
      html: '<p>Elever med særlige behov har rett til SFO til og med 7. trinn. På 5.–7. trinn er tilbudet gratis, men kommunen kan ta betalt for mat.</p>',
    },
  ],

  faqTitle: 'Spørsmål og svar om SFO-pris',
  faqs: [
    { q: 'Hva koster SFO i måneden?', a: 'Det varierer fra kommune til kommune. Det finnes ingen nasjonal makspris, så se kommunens prisliste eller forskrift om SFO.' },
    { q: 'Er SFO gratis?', a: `Elever på 1.–3. trinn har rett til ${GRATIS_TIMER} timer gratis SFO per uke. Tid ut over det, og mat, kan koste penger.` },
    { q: 'Hva er 6 %-regelen i SFO?', a: `Betalingen per barn skal ikke være over ${ANDEL_INNTEKT * 100} % av husholdningens inntekt for elever på 1.–4. trinn. Du må søke kommunen.` },
    { q: 'Må jeg søke om redusert SFO-pris?', a: 'Ja. Kommunen gir redusert betaling etter søknad. Søknader før 1. august gjelder fra 1. august og ut skoleåret.' },
    { q: 'Er det søskenrabatt i SFO?', a: 'Det er ingen nasjonal regel om søskenrabatt i SFO. Mange kommuner har egne ordninger, så sjekk forskriften i din kommune.' },
    { q: 'Gjelder gratistimene deltidsplass?', a: `Ja. Alle på 1.–3. trinn med SFO-plass har rett til de ${GRATIS_TIMER} gratistimene, også med deltidsplass.` },
    { q: 'Er det gratis SFO på 4. trinn?', a: 'Ikke som nasjonal rett i dag. Budsjettavtalen for 2027 har satt av penger til det i sentralitetssone 4, 5 og 6 fra 1. august 2027.' },
    { q: 'Hvilken inntekt teller?', a: 'Husholdningens inntekt siste år, eller lavere inntekt nå hvis nedgangen er varig. Bor foreldrene hver for seg med delt bosted, gjelder husholdningen der barnet er folkeregistrert.' },
  ],

  sources: [
    { name: 'Lovdata: Opplæringslova § 4-5 om skolefritidsordningen', url: LOV },
    { name: 'Lovdata: Opplæringsforskrifta §§ 2-2 til 2-5', url: FORSKRIFT },
    { name: 'Utdanningsdirektoratet: Moderasjonsordninger i SFO', url: UDIR },
    { name: 'Stortinget: Budsjettinnstillingen for 2027', url: STORTING },
  ],

  next: ['barnehage-pris-kalkulator', 'barnetrygd-kalkulator', 'budsjett-kalkulator'],
  more: ['kontantstotte-kalkulator', 'barnebidrag-kalkulator', 'foreldrepenger-kalkulator', 'pleiepenger-kalkulator', 'lonnskalkulator', 'sparekalkulator'],

  related: [
    { name: 'Barnehage pris kalkulator', text: 'Makspris og søskenrabatt.', url: `${site}/barnehage-pris-kalkulator/` },
    { name: 'Barnetrygd kalkulator', text: 'Barnetrygd per måned og år.', url: `${site}/barnetrygd-kalkulator/` },
    { name: 'Budsjett kalkulator', text: 'Sett opp familiebudsjettet.', url: `${site}/budsjett-kalkulator/` },
  ],
};

export default page;

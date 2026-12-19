// All content of https://norskalkulator.com/midjemal-kalkulator/ (new page, owner's request 2026-12-19), rendered by
// components/ToolPage.jsx. Every figure is calculated with lib/midjemal.js, the same functions as the calculator.
// Sources checked 2026-12-19: Helsedirektoratet (KMI og midjemål), FHI (Overvekt og fedme i Noreg, Måleprosedyre
// FHI-NCD), NHI (Hva er en sunn vekt?), NICE NG246. Change `updated` only when the content really changes.
import { GRENSER, beregn } from '../../lib/midjemal.js';

const site = 'https://norskalkulator.com';
const HDIR = 'https://www.helsedirektoratet.no/forebygging-diagnose-og-behandling/diagnose-og-behandling/overvekt-og-fedme/kmi-kalkulator';
const FHI = 'https://www.fhi.no/nettpub/hin/ikke-smittsomme/overvekt-og-fedme/';
const FHIMAL = 'https://www.fhi.no/contentassets/f76e90aa6a494217ac1a9dbb45641095/maleprosedyre-ferdig.pdf';
const NHI = 'https://nhi.no/kosthold/overvektfedme/hva-er-en-sunn-vekt';
const NICE = 'https://www.nice.org.uk/guidance/ng246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity';

const tall = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('nb-NO', { maximumFractionDigits: d }).replace(/[\s\u00a0\u202f]/g, ' ');
const cm = (v) => `${tall(v)} cm`;
const tom = (v) => `${tall(v / 2.54)} tommer`;
const K = GRENSER.kvinne;
const M = GRENSER.mann;

const exK = beregn({ kjonn: 'kvinne', midje: 85, hoyde: 168 });
const exM = beregn({ kjonn: 'mann', midje: 98, hoyde: 180 });
const hoyder = [155, 160, 165, 170, 175, 180, 185, 190];

const page = {
  slug: 'midjemal-kalkulator',
  published: '2026-12-19T16:00:00+01:00',
  updated: '2026-12-19T17:30:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Midjemål kalkulator – hva er normalt midjemål?',
  description: `Sjekk midjemålet ditt: over ${K.hoy} cm for kvinner og ${M.hoy} cm for menn regnes som bukfedme. Se risikonivå, midje-høyde-ratio og hvordan du måler riktig.`,
  h1: 'Midjemål kalkulator',
  breadcrumb: 'Midjemål kalkulator',
  category: { name: 'Helse og kropp', url: `${site}/kategori/helse-kropp/` },
  shortAnswer: `For voksne regnes et midjemål over ${K.hoy} cm hos kvinner og over ${M.hoy} cm hos menn som bukfedme (Helsedirektoratet). Allerede over ${K.okt} cm for kvinner og ${M.okt} cm for menn bør du helst ikke gå opp mer i vekt. En enkel tommelfingerregel er at midjen bør være mindre enn halvparten av høyden.`,
  calculator: {
    file: 'midjemal', // data/calculators/midjemal.{html,css,ui.js}
    math: 'lib/midjemal.js',
    name: 'Midjemål kalkulator',
    description: 'Vurderer midjemålet ditt mot grensene for økt risiko og bukfedme for kvinner og menn, og regner ut midje-høyde-ratio. Mål i cm eller tommer.',
    category: 'HealthApplication',
  },

  sections: [
    {
      h2: 'Hva er normalt midjemål?',
      html: `<p>Midjemålet sier noe om hvor mye fett du har rundt magen. Grensene er forskjellige for kvinner og menn. Helsedirektoratet og Folkehelseinstituttet regner et midjemål over ${K.hoy} cm hos kvinner og over ${M.hoy} cm hos menn som bukfedme. Norsk Helseinformatikk (NHI) skriver at et mål over ${K.okt} cm hos kvinner og ${M.okt} cm hos menn tyder på at du ikke bør gå opp mer i vekt.</p>
<p>Kalkulatoren deler derfor inn i tre nivåer:</p>`,
      table: {
        caption: 'Midjemål for voksne, i cm',
        head: ['Nivå', 'Kvinner', 'Menn'],
        rows: [
          ['Lav risiko', `${K.okt} cm eller mindre`, `${M.okt} cm eller mindre`],
          ['Økt risiko', `over ${K.okt}, til og med ${K.hoy} cm`, `over ${M.okt}, til og med ${M.hoy} cm`],
          ['Høy risiko (bukfedme)', `over ${K.hoy} cm`, `over ${M.hoy} cm`],
        ],
      },
    },
    {
      h2: 'Slik måler du midjen riktig',
      html: `<p>Et midjemål er lett å måle feil. Folkehelseinstituttets måleprosedyre, som bygger på Tromsøundersøkelsen, beskriver det slik:</p>
<ol>
<li>Stå oppreist med armene hengende løst langs siden og vekten likt fordelt på begge bein.</li>
<li>Ta av ytterjakke og tykke gensere, løsne beltet og mål så nær huden som mulig.</li>
<li>Finn nederste ribbein og toppen av hoftekammen. Mål midt mellom disse punktene.</li>
<li>Legg målebåndet vannrett rundt magen. Det skal ligge tett, men ikke stramt.</li>
<li>Pust normalt og les av målet etter en vanlig utpust. Ikke trekk inn magen.</li>
<li>Mål to ganger og bruk snittet.</li>
</ol>
<p>Hos en normalvektig person ligger dette punktet omtrent i navlehøyde. Helsedirektoratet sier enkelt at midjen måles med målebånd rundt livet i navlehøyde. Mål gjerne om morgenen, før frokost, så blir målene lettere å sammenligne over tid.</p>`,
    },
    {
      h2: 'Midje-høyde-ratio: midjen bør være under halve høyden',
      html: `<p>Midje-høyde-ratio er midjemålet delt på høyden. Den tar hensyn til at høye personer naturlig har et større midjemål. Den britiske helsemyndigheten NICE (retningslinje NG246) bruker disse grensene for voksne med KMI under 35:</p>
<ul>
<li><strong>0,4–0,49:</strong> sunt nivå</li>
<li><strong>0,5–0,59:</strong> økt risiko</li>
<li><strong>0,6 eller mer:</strong> høy risiko</li>
</ul>
<p>Eksempel: En kvinne som er 168 cm og har et midjemål på 85 cm, har en ratio på ${tall(exK.ratio, 2)}. Det er så vidt over 0,5, og midjemålet er i nivået for økt risiko. En mann på 180 cm med 98 cm i midjemål har en ratio på ${tall(exM.ratio, 2)}.</p>
<p>Tabellen viser midjemålet som tilsvarer en ratio på 0,5, altså halvparten av høyden:</p>`,
      table: {
        caption: 'Midjemål ved midje-høyde-ratio 0,5',
        head: ['Høyde', 'Midjemål under'],
        rows: hoyder.map((h) => [cm(h), cm(beregn({ midje: 1, hoyde: h }).maksHalv)]),
      },
    },
    {
      h2: 'Hvorfor måle midjen i tillegg til BMI?',
      html: `<p>BMI (kroppsmasseindeks) sier noe om vekten i forhold til høyden, men ikke hvor på kroppen fettet sitter. Helsedirektoratet skriver at fett som samler seg rundt magen er mer skadelig for helsen enn fett som sitter på rumpe, hofter og lår. Derfor anbefaler de å måle midjen i tillegg til å regne ut <a href="${site}/bmi-kalkulator/">BMI</a>.</p>
<p>To personer med samme BMI kan ha svært ulikt midjemål. Midjemålet kan dermed gi et bedre bilde av fettfordelingen enn BMI alene, særlig hvis du har mye muskler eller ligger nær en BMI-grense.</p>`,
    },
    {
      h2: 'Midjemål eller midje-hofte-ratio?',
      html: `<p>Midjemålet er ett tall i centimeter og er det enkleste å følge med på over tid. <a href="${site}/midje-hofte-ratio-kalkulator/">Midje-hofte-ratio</a> er midjemålet delt på hoftemålet, og viser om fettet sitter mest rundt magen eller rundt hoftene. Begge målene handler om fettfordeling. Vil du ha et mer samlet bilde, kan du også regne ut <a href="${site}/fettprosent-kalkulator/">fettprosent</a>.</p>`,
    },
    {
      h2: 'Hvem gjelder grensene for?',
      html: `<ul>
<li><strong>Voksne:</strong> Grensene gjelder voksne. Barn og unge har egne vekstkurver for midjemål.</li>
<li><strong>Ikke gravide:</strong> Midjemålet sier lite om fettfordeling under graviditet.</li>
<li><strong>Veiledende:</strong> Midjemålet er ett av flere mål på helse. Ligger du over grensene, eller er du usikker, kan fastlegen gjøre en samlet vurdering med blodtrykk, blodprøver og andre risikofaktorer.</li>
</ul>
<p>NHI skriver at en liten vektnedgang vil være gunstig for helsen hvis midjemålet er over ${K.okt} cm for kvinner eller ${M.okt} cm for menn. Med <a href="${site}/ned-i-vekt-kalkulator/">ned i vekt-kalkulatoren</a> kan du se hvor lang tid det tar å nå en målvekt.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om midjemål',
  faqs: [
    { q: 'Hva er normalt midjemål for kvinner?', a: `Et midjemål på ${K.okt} cm eller mindre regnes som lav risiko for kvinner. Mellom ${K.okt} og ${K.hoy} cm er risikoen økt, og over ${K.hoy} cm regnes det som bukfedme.` },
    { q: 'Hva er normalt midjemål for menn?', a: `For menn regnes ${M.okt} cm eller mindre som lav risiko. Mellom ${M.okt} og ${M.hoy} cm er risikoen økt, og over ${M.hoy} cm regnes det som bukfedme.` },
    { q: 'Hvor måler man midjemålet?', a: 'Midt mellom nederste ribbein og toppen av hoftekammen, med målebåndet vannrett rundt magen. Det er omtrent i navlehøyde. Mål etter en vanlig utpust, uten å trekke inn magen.' },
    { q: 'Hva er bukfedme?', a: `Bukfedme betyr at du har mye fett rundt magen. Helsedirektoratet definerer bukfedme hos voksne som et midjemål over ${K.hoy} cm hos kvinner og over ${M.hoy} cm hos menn.` },
    { q: 'Hva er en god midje-høyde-ratio?', a: 'Under 0,5, altså at midjen er mindre enn halvparten av høyden. Etter NICE sine grenser betyr 0,5–0,59 økt risiko og 0,6 eller mer høy risiko.' },
    { q: 'Hva er grensene for midjemål i tommer?', a: `1 tomme er 2,54 cm. For kvinner er grensene ${tom(K.okt)} (${K.okt} cm) og ${tom(K.hoy)} (${K.hoy} cm), for menn ${tom(M.okt)} (${M.okt} cm) og ${tom(M.hoy)} (${M.hoy} cm). I kalkulatoren kan du velge tommer i stedet for cm.` },
    { q: 'Er midjemål bedre enn BMI?', a: 'De måler ulike ting. BMI viser vekt i forhold til høyde, mens midjemålet viser hvor mye fett du har rundt magen. Helsedirektoratet anbefaler å bruke begge.' },
  ],

  sources: [
    { name: 'Helsedirektoratet: Kroppsmasseindeks (KMI) og midjemål', url: HDIR },
    { name: 'Folkehelseinstituttet: Overvekt og fedme i Noreg', url: FHI },
    { name: 'Folkehelseinstituttet: Måleprosedyre FHI-NCD (midje og hofte)', url: FHIMAL },
    { name: 'NHI: Hva er en sunn vekt?', url: NHI },
    { name: 'NICE NG246: Identifying and assessing overweight, obesity and central adiposity', url: NICE },
  ],

  next: ['bmi-kalkulator', 'midje-hofte-ratio-kalkulator', 'fettprosent-kalkulator'], // "Neste steg" under the result
  more: ['ned-i-vekt-kalkulator', 'kalorikalkulator', 'bmr-kalkulator', 'blodtrykk-kalkulator', 'biologisk-alder-kalkulator', 'hvor-mye-vann-om-dagen-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'BMI kalkulator', text: 'Regn ut kroppsmasseindeks.', url: `${site}/bmi-kalkulator/` },
    { name: 'Midje-hofte-ratio kalkulator', text: 'Forholdet mellom midje og hofte.', url: `${site}/midje-hofte-ratio-kalkulator/` },
    { name: 'Fettprosent kalkulator', text: 'Anslå fettprosenten ut fra kroppsmål.', url: `${site}/fettprosent-kalkulator/` },
  ],
};

export default page;

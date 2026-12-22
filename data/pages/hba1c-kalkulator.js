// All content of https://norskalkulator.com/hba1c-kalkulator/ (new page, owner's request 2026-12-22), rendered by
// components/ToolPage.jsx. Every converted value is calculated with lib/hba1c.js (same code as the calculator).
// Sources checked 2026-12-22: Helsedirektoratet's diabetes guideline (diagnosis, targets, when HbA1c cannot be used),
// helsenorge.no/sykdom/diabetes/diabetes-type-2 and ngsp.org (formulas). Change `updated` only with the content.
import { DIABETES, HOY_RISIKO, MAAL, tilProsent, snittGlukose, omraade } from '../../lib/hba1c.js';

const site = 'https://norskalkulator.com';
const HDIR = 'https://www.helsedirektoratet.no/retningslinjer/diabetes/diagnostikk-av-diabetes-risikovurdering-og-oppfolging-av-personer-med-hoy-risiko-for-a-utvikle-diabetes';
const FLYT = 'https://helsedirektoratet.no/PublishingImages/retningslinjer/diabetes/flytdiagram-blodsukkersenkende-behandling-ved-diabetes-type-2.pdf';
const NGSP_IFCC = 'https://ngsp.org/ifccngsp.asp';
const NGSP_EAG = 'https://ngsp.org/A1ceAG.asp';

const nf = (v, d = 1) => v.toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d });
const pst = (m) => `${nf(tilProsent(m))} %`;
const glu = (m) => `${nf(snittGlukose(Math.round(tilProsent(m) * 100) / 100))} mmol/L`;
const RADER = [31, 36, 42, 48, 53, 58, 64, 75, 86, 97, 108];

const page = {
  slug: 'hba1c-kalkulator',
  published: '2026-12-22T23:00:00+01:00',
  updated: '2026-12-22T23:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'HbA1c kalkulator – mmol/mol, prosent og snittsukker',
  description: `HbA1c kalkulator: ${DIABETES} mmol/mol er ${pst(DIABETES)} og ca. ${glu(DIABETES)} i snittblodsukker. Regn om begge veier og se grensene fra Helsedirektoratet.`,
  h1: 'HbA1c kalkulator: regn om langtidsblodsukker',
  breadcrumb: 'HbA1c kalkulator',
  category: { name: 'Helse og kropp', url: `${site}/kategori/helse-kropp/` },
  shortAnswer: `HbA1c ${DIABETES} mmol/mol er det samme som ${pst(DIABETES)}, et snittblodsukker på omtrent ${glu(DIABETES)}.`,
  calculator: {
    file: 'hba1c', // data/calculators/hba1c.{html,css,ui.js}
    math: 'lib/hba1c.js',
    name: 'HbA1c kalkulator',
    description: 'Regner om HbA1c mellom mmol/mol og prosent og anslår gjennomsnittlig blodsukker i mmol/L.',
    category: 'HealthApplication',
  },

  sections: [
    {
      h2: 'HbA1c-tabell: mmol/mol til prosent',
      html: '<p>HbA1c kalkulatoren regner om mellom de to enhetene og anslår gjennomsnittlig blodsukker. HbA1c, eller langtidsblodsukker, måles i en blodprøve og oppgis i Norge i mmol/mol. Tidligere ble prosent brukt.</p>',
      table: {
        caption: 'HbA1c i mmol/mol, prosent og anslått snittblodsukker',
        head: ['mmol/mol', 'Prosent', 'Snittblodsukker', 'Område'],
        rows: RADER.map((m) => [`${m}`, pst(m), glu(m), { under: 'Under risikogrensen', risiko: 'Høy risiko', diabetes: 'Diabetesgrensen eller over' }[omraade(m).id]]),
      },
    },
    {
      h2: 'Hva betyr HbA1c-verdien din?',
      html: `<p>Helsedirektoratets grenser gjelder diagnostikk av diabetes hos voksne som ikke er gravide:</p>
<ul>
<li><strong>${DIABETES} mmol/mol (${pst(DIABETES)}) eller høyere:</strong> diabetes. Verdien må bekreftes i en ny prøve før diagnosen stilles.</li>
<li><strong>${HOY_RISIKO}–${DIABETES - 1} mmol/mol:</strong> høy risiko for å utvikle diabetes type 2. Snakk med legen om hva du kan gjøre.</li>
<li><strong>Under ${HOY_RISIKO} mmol/mol:</strong> under grensen for høy risiko.</li>
</ul>
<p>Blodprøven krever ingen forberedelser og kan tas når som helst på døgnet. Du trenger altså ikke å faste.</p>`,
    },
    {
      h2: 'Behandlingsmål for HbA1c ved diabetes type 2',
      html: `<p>Målet tilpasses hver enkelt. Ifølge Helsedirektoratet er behandlingsmålet for de fleste omkring ${MAAL} mmol/mol (${pst(MAAL)}). For noen, særlig yngre og nydiagnostiserte som når målet forholdsvis lett, kan omkring ${DIABETES} mmol/mol være aktuelt. Ved lang sykdomsvarighet, betydelig annen sykdom eller fare for føling kan 53–64 mmol/mol være aktuelt. Legen din setter ditt mål.</p>`,
    },
    {
      h2: 'Slik regner HbA1c kalkulatoren',
      html: `<ul>
<li><strong>Prosent:</strong> 0,09148 × HbA1c i mmol/mol + 2,152 (NGSP/IFCC).</li>
<li><strong>Snittblodsukker:</strong> (28,7 × HbA1c i prosent − 46,7) ÷ 18,016, fra ADAG-studien. Det er et anslag for gjennomsnittet over tid, ikke det samme som fastende blodsukker.</li>
</ul>
<p>Din egen måler kan vise et annet snitt. HbA1c påvirkes mest av blodsukkeret den siste måneden før prøven.</p>`,
    },
    {
      h2: 'Når HbA1c ikke kan brukes',
      html: '<p>Ved graviditet, anemi (også nylig behandlet), alvorlig nyresykdom, hemolyse, enkelte hemoglobinvarianter og etter blodoverføring kan HbA1c gi et misvisende bilde. HbA1c stiger dessuten saktere enn blodsukkeret og bør ikke brukes hvis diabetes kan ha utviklet seg raskt. Da bruker legen glukosemålinger. Svangerskapsdiabetes har egne grenser. Ved tørste, hyppig vannlating eller vekttap bør du kontakte lege.</p>',
    },
  ],

  faqTitle: 'Spørsmål og svar om HbA1c',
  faqs: [
    { q: 'Hva er HbA1c?', a: 'HbA1c er langtidsblodsukkeret. Blodprøven viser hvor høyt blodsukkeret i gjennomsnitt har vært de siste ukene og månedene.' },
    { q: 'Hva er normal HbA1c?', a: `Under ${HOY_RISIKO} mmol/mol ligger under grensen for høy risiko. Laboratoriet oppgir også sitt eget referanseområde på prøvesvaret.` },
    { q: `Hva betyr HbA1c ${DIABETES} mmol/mol?`, a: `Det er grensen for diabetes, og tilsvarer ${pst(DIABETES)}. Diagnosen krever at en ny prøve bekrefter verdien, med mindre du har typiske symptomer og høyt blodsukker.` },
    { q: 'Hvor mye er 7 % HbA1c i mmol/mol?', a: `7,0 % er omtrent ${MAAL} mmol/mol.` },
    { q: 'Hvor mye er HbA1c 53 i snittblodsukker?', a: `HbA1c ${MAAL} mmol/mol tilsvarer et gjennomsnittlig blodsukker på omtrent ${glu(MAAL)}.` },
    { q: 'Må jeg faste før HbA1c-prøven?', a: 'Nei. Ifølge Helsedirektoratet kan prøven tas når som helst på døgnet uten spesielle forberedelser.' },
    { q: 'Hvor raskt endrer HbA1c seg?', a: 'Verdien påvirkes mest av blodsukkeret de siste 30 dagene, så den kan endre seg ganske raskt ved store endringer i blodsukkeret.' },
    { q: 'Kan HbA1c kalkulatoren stille en diagnose?', a: 'Nei. Den regner bare om tall. En diagnose stilles av lege på grunnlag av blodprøver.' },
    { q: 'Gjelder HbA1c-grensene for gravide?', a: 'Nei. Svangerskapsdiabetes har egne kriterier basert på glukosemålinger.' },
  ],

  sources: [
    { name: 'Helsedirektoratet: Diagnostikk av diabetes og høy risiko', url: HDIR },
    { name: 'Helsedirektoratet: Behandlingsmål ved diabetes type 2 (flytdiagram)', url: FLYT },
    { name: 'NGSP: Omregning mellom IFCC og prosent', url: NGSP_IFCC },
    { name: 'NGSP: HbA1c og gjennomsnittlig blodsukker (ADAG)', url: NGSP_EAG },
  ],

  next: ['bmi-kalkulator', 'midjemal-kalkulator', 'kalorikalkulator'], // "Neste steg" under the result
  more: ['blodtrykk-kalkulator', 'fettprosent-kalkulator', 'bmr-kalkulator', 'protein-kalkulator', 'biologisk-alder-kalkulator', 'ned-i-vekt-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'BMI kalkulator', text: 'Kroppsmasseindeks for voksne.', url: `${site}/bmi-kalkulator/` },
    { name: 'Midjemål kalkulator', text: 'Midjemålet mot grensene.', url: `${site}/midjemal-kalkulator/` },
    { name: 'Blodtrykk kalkulator', text: 'Se hva blodtrykket betyr.', url: `${site}/blodtrykk-kalkulator/` },
  ],
};

export default page;

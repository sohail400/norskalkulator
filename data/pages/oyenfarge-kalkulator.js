// All content of https://norskalkulator.com/oyenfarge-kalkulator/ (new page, owner's request 2026-12-19), rendered by
// components/ToolPage.jsx. Every percentage is calculated with lib/oyenfarge.js, the same code as the calculator.
// Sources checked 2026-12-19: The Tech Interactive "Ask a Geneticist" (two-gene model BEY2/GEY, its limits),
// MedlinePlus Genetics (Is eye color determined by genetics?), HealthyChildren.org / AAP (What color will my baby's
// eyes be?). Change `updated` only when the content really changes.
import { beregn, NAVN } from '../../lib/oyenfarge.js';

const site = 'https://norskalkulator.com';
const TECH = 'https://www.thetech.org/ask-a-geneticist/ask126';
const MEDLINE = 'https://medlineplus.gov/genetics/understanding/traits/eyecolor/';
const AAP = 'https://www.healthychildren.org/English/ages-stages/baby/Pages/Newborn-Eye-Color.aspx';

const pst = (v) => { const p = v * 100; return p > 0 && p < 0.1 ? 'under 0,1 %' : `${(Math.round(p * 10) / 10).toLocaleString('nb-NO')} %`; };
const navn = { brun: 'brune', gronn: 'grønne', bla: 'blå' };
const KOMBI = [['brun', 'brun'], ['brun', 'gronn'], ['brun', 'bla'], ['gronn', 'gronn'], ['gronn', 'bla'], ['bla', 'bla']];
const res = (mor, far, x = {}) => beregn({ mor, far, ...x }).p;
const bb = res('brun', 'brun');
const bbBesteBla = res('brun', 'brun', { morMor: 'bla', farFar: 'bla' });
const bBla = res('brun', 'bla');
const bBlaBrune = res('brun', 'bla', { morMor: 'brun', morFar: 'brun' });

const page = {
  slug: 'oyenfarge-kalkulator',
  published: '2026-12-19T23:00:00+01:00',
  updated: '2026-12-19T23:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Øyenfarge kalkulator – hvilken øyenfarge får babyen?',
  description: 'Se sjansen for at babyen får brune, grønne eller blå øyne ut fra foreldrenes og besteforeldrenes øyenfarge. Med tabell over alle kombinasjoner.',
  h1: 'Øyenfarge kalkulator',
  breadcrumb: 'Øyenfarge kalkulator',
  category: { name: 'Helse og kropp', url: `${site}/kategori/helse-kropp/` },
  shortAnswer: `Velg øyenfargen til mor og far, og gjerne besteforeldrene, så viser kalkulatoren sjansen for brune, grønne og blå øyne hos babyen. To foreldre med brune øyne får oftest barn med brune øyne (${pst(bb.brun)} i modellen), mens to foreldre med blå øyne nesten alltid får barn med blå øyne. Svaret er et anslag: øyenfarge styres av mange gener, og babyens øyenfarge kan endre seg det første året.`,
  calculator: {
    file: 'oyenfarge', // data/calculators/oyenfarge.{html,css,ui.js}
    math: 'lib/oyenfarge.js',
    name: 'Øyenfarge kalkulator',
    description: 'Anslår sjansen for brune, grønne og blå øyne hos et barn ut fra foreldrenes og besteforeldrenes øyenfarge, med to-gen-modellen for øyenfarge.',
    category: 'HealthApplication',
  },

  sections: [
    {
      h2: 'Sjansen for brune, grønne og blå øyne',
      html: `<p>Tabellen viser hva kalkulatoren regner ut når du bare vet øyenfargen til foreldrene. Det spiller ingen rolle hvem som er mor og far.</p>`,
      table: {
        caption: 'Barnets øyenfarge ut fra foreldrenes øyenfarge (to-gen-modellen)',
        head: ['Foreldrenes øyne', 'Brune', 'Grønne', 'Blå'],
        rows: KOMBI.map(([a, b]) => { const p = res(a, b); return [a === b ? `Begge ${navn[a]}` : `${NAVN[a]} og ${navn[b]}`, pst(p.brun), pst(p.gronn), pst(p.bla)]; }),
      },
      after: `<p>Prosentene er et anslag ut fra en forenklet modell, ikke en garanti. Ser du at et utfall har 0 %, betyr det at det ikke er mulig i modellen, men det kan likevel skje i virkeligheten.</p>`,
    },
    {
      h2: 'Hvorfor besteforeldrene betyr noe',
      html: `<p>En person med brune øyne kan bære anlegg for grønne eller blå øyne uten at det synes. Om besteforeldrene har lyse øyne, er det mer sannsynlig at foreldrene bærer slike anlegg, og da øker sjansen for lyse øyne hos barnet.</p>
<ul>
<li>Mor og far har brune øyne: ${pst(bb.bla)} sjanse for blå øyne. Har mors mor og fars far blå øyne, øker sjansen til ${pst(bbBesteBla.bla)}.</li>
<li>Mor har brune øyne og far blå: ${pst(bBla.brun)} sjanse for brune øyne. Har begge mors foreldre brune øyne, øker sjansen til ${pst(bBlaBrune.brun)}.</li>
</ul>
<p>Den amerikanske barnelegeforeningen (AAP) skriver også at sjansen for en baby med blå øyne går litt opp hvis en av besteforeldrene har blå øyne.</p>`,
    },
    {
      h2: 'Slik regner kalkulatoren',
      html: `<p>Kalkulatoren bruker den klassiske to-gen-modellen for øyenfarge, slik den forklares av genetikere ved Stanford i «Ask a Geneticist» hos The Tech Interactive:</p>
<ul>
<li>Genet BEY2 finnes i en brun variant (B) og en lys variant (b).</li>
<li>Genet GEY finnes i en grønn variant (G) og en blå variant (b).</li>
<li>Har du minst én B, får du brune øyne. Har du ingen B, men minst én G, får du grønne øyne. Bare med to b i begge genene får du blå øyne.</li>
<li>Barnet arver én variant av hvert gen fra mor og én fra far, tilfeldig.</li>
</ul>
<p>Når vi ikke vet noe om besteforeldrene, regner kalkulatoren med at alle genvarianter er like vanlige. Ut fra øyenfargen til foreldrene, og besteforeldrene hvis du har lagt dem inn, regner den ut hvor sannsynlig hver genkombinasjon er, og legger sammen sjansen for hver øyenfarge hos barnet.</p>`,
    },
    {
      h2: 'Hvor sikker er en øyenfarge kalkulator?',
      html: `<p>Ikke veldig. To-gen-modellen er en forenkling. Øyenfarge avhenger av hvor mye av pigmentet melanin det er i regnbuehinnen, og mange gener er med på å styre det. Ifølge MedlinePlus spiller særlig to gener på kromosom 15, OCA2 og HERC2, en stor rolle, men flere andre gener påvirker også fargen.</p>
<p>Derfor kan barn få en øyenfarge som modellen sier er umulig. MedlinePlus skriver at foreldre som begge har blå øyne, en sjelden gang kan få barn med brune øyne. Modellen forklarer heller ikke farger som grå, hasselnøttbrun eller blandingsfarger. Bruk resultatet som en morsom pekepinn.</p>`,
    },
    {
      h2: 'Når får babyen sin endelige øyenfarge?',
      html: `<p>Mange babyer har lysere øyne de første månedene enn de får senere. Fargen kommer av melanin, og cellene som lager melanin, bruker tid på jobben. Ifølge barnelegen David Hill i den amerikanske barnelegeforeningen (AAP) tar det omtrent et år før de er ferdige, og endringen går saktere etter de første seks månedene. Det er derfor vanskelig å si sikkert hvilken øyenfarge barnet får før det fyller ett år.</p>
<p>Ser du at barnet har ett brunt og ett blått øye, anbefaler AAP å nevne det for legen.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om øyenfarge hos barn',
  faqs: [
    { q: 'Kan to foreldre med blå øyne få et barn med brune øyne?', a: 'Det er sjeldent, men det kan skje. I den enkle to-gen-modellen er det umulig, men øyenfarge styres av flere gener enn modellen tar med.' },
    { q: 'Hvilken øyenfarge får barnet hvis begge foreldrene har brune øyne?', a: `Som regel brune. Kalkulatoren gir ${pst(bb.brun)} sjanse for brune, ${pst(bb.gronn)} for grønne og ${pst(bb.bla)} for blå øyne hvis du ikke vet noe om besteforeldrene.` },
    { q: 'Hva skjer hvis den ene har brune og den andre blå øyne?', a: `Kalkulatoren gir ${pst(bBla.brun)} sjanse for brune, ${pst(bBla.gronn)} for grønne og ${pst(bBla.bla)} for blå øyne. Har besteforeldrene på den brunøyde siden lyse øyne, øker sjansen for blå øyne.` },
    { q: 'Når får babyen sin endelige øyenfarge?', a: 'Øyenfargen kan endre seg det første leveåret. Endringen går saktere etter seks måneder, men det kan skje en del også etter det.' },
    { q: 'Hvorfor hjelper det å legge inn besteforeldrene?', a: 'Foreldre kan bære anlegg for lyse øyne uten at det synes. Besteforeldrenes øyenfarge sier noe om hvilke anlegg foreldrene trolig har, og gir et litt sikrere anslag.' },
    { q: 'Hva med grå eller hasselnøttbrune øyne?', a: 'Modellen har bare brune, grønne og blå øyne. Velg den fargen som ligner mest. Hvordan andre farger arves, er ikke godt nok kjent til å regne på.' },
  ],

  sources: [
    { name: 'The Tech Interactive, Ask a Geneticist: How do the genes for uncommon eye colors work?', url: TECH },
    { name: 'MedlinePlus Genetics: Is eye color determined by genetics?', url: MEDLINE },
    { name: 'HealthyChildren.org (AAP): What color will my baby’s eyes be?', url: AAP },
  ],

  next: ['terminkalkulator', 'svangerskap-kalkulator', 'bmi-kalkulator-barn'], // "Neste steg" under the result
  more: ['skostoerrelse-barn-kalkulator', 'alkohol-amming-kalkulator', 'mensen-kalkulator', 'kalorier-i-mat-kalkulator', 'bmi-kalkulator', 'sovn-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Terminkalkulator', text: 'Finn forventet termindato.', url: `${site}/terminkalkulator/` },
    { name: 'Svangerskap kalkulator', text: 'Se hvor langt du har kommet.', url: `${site}/svangerskap-kalkulator/` },
    { name: 'BMI kalkulator barn', text: 'BMI og vekst for barn.', url: `${site}/bmi-kalkulator-barn/` },
  ],
};

export default page;

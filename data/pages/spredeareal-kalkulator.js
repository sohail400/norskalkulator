// All content of https://norskalkulator.com/spredeareal-kalkulator/ (new page, owner's request 2026-12-19), rendered by
// components/ToolPage.jsx. Every figure is calculated with lib/spredeareal.js, the same functions as the calculator.
// Rules: forskrift om lagring og bruk av gjødsel mv. (FOR-2025-01-29-115), Lovdata, checked 2026-12-19.
// RULE CHANGE: update PERIODER/DYR in lib/spredeareal.js and `updated` below.
import { DYR, PERIODER, BEITE, TERSKEL, beregn, melkekuP } from '../../lib/spredeareal.js';

const site = 'https://norskalkulator.com';
const LOV = 'https://lovdata.no/dokument/SF/forskrift/2025-01-29-115';
const LOV20 = 'https://lovdata.no/forskrift/2025-01-29-115/%C2%A720';

const tall = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('nb-NO', { maximumFractionDigits: d }).replace(/[\s\u00a0\u202f]/g, ' ');
const daa = (v) => `${tall(v)} daa`;
const kg = (v) => `${tall(v)} kg`;
const g = (v) => `${tall(v)} kg P/daa`;
const [p26, p28, p30, p33] = PERIODER;

// Example farm: 50 melkekyr and 40 ungdyr, no innmarksbeite
const ex = beregn({ dyr: { melkeku: 50, ungdyr: 40 } });
const exAreal = 300;
const exOk = beregn({ dyr: { melkeku: 50, ungdyr: 40 }, areal: exAreal, periode: '2033' });
const sau = beregn({ dyr: { sau: 150 }, beite: 60 });
const perDyr = ['melkeku', 'ammeku', 'ungdyr', 'sau', 'geit', 'hestOver3', 'avlsgris', 'slaktegris', 'verpehons'].map((id) => DYR.find((d) => d.id === id));
const vis = (d) => (d.p < 1 ? `${tall(d.p * 1000, 1)} g` : kg(d.p));

const page = {
  slug: 'spredeareal-kalkulator',
  published: '2026-12-19T13:00:00+01:00',
  updated: '2026-12-19T13:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Spredeareal kalkulator – regn ut spredeareal for gjødsel',
  description: `Regn ut hvor mange dekar spredeareal du trenger for husdyrgjødsel, med fosforgrensene i gjødselbrukforskriften: ${g(p26.grense.andre)} nå, skjerpes fra 2028.`,
  h1: 'Spredeareal kalkulator',
  breadcrumb: 'Spredeareal kalkulator',
  category: { name: 'Matematikk', url: `${site}/kategori/matematikk/` },
  shortAnswer: `Spredearealet du trenger er fosforet i husdyrgjødselen delt på fosforgrensen. I 2026 og 2027 er grensen ${g(p26.grense.andre)} på fulldyrket jord. 50 melkekyr og 40 ungdyr gir ${kg(ex.fosfor)} fosfor og trenger ${daa(ex.behov)}. Fra 2028 skjerpes grensen gradvis til ${g(p33.grense.andre)} i 2033 i de fleste fylker.`,
  calculator: {
    file: 'spredeareal', // data/calculators/spredeareal.{html,css,ui.js}
    math: 'lib/spredeareal.js',
    name: 'Spredeareal kalkulator',
    description: 'Beregner fosfor fra husdyrgjødsel med normtallene i gjødselbrukforskriften og hvor mange dekar spredeareal du trenger, også når fosforgrensene skjerpes fra 2028.',
    category: 'UtilitiesApplication',
  },

  sections: [
    {
      h2: 'Hva er spredeareal?',
      html: `<p>Spredeareal er jorda du kan spre husdyrgjødsel og annen gjødsel på. Etter forskrift om lagring og bruk av gjødsel, ofte kalt gjødselbrukforskriften, kan gjødsel bare spres på fulldyrket og overflatedyrket jord, godkjent innmarksbeite, grøntareal og anlegg for dyrking av mat-, fôr- eller prydvekster (§ 17).</p>
<p>Innmarksbeite må godkjennes av kommunen før det kan brukes som spredeareal. Det kan heller ikke spres gjødsel på jordbruksareal som ikke høstes eller beites, eller i vegetasjonssonen mot vassdrag (§ 18).</p>
<p>Hvor mye areal du trenger, avgjøres av fosforet i gjødselen. Den gamle gjødselforskriften fra 2003 knyttet kravet til antall gjødseldyrenheter. Nå er det en grense for hvor mange kilo fosfor (P) du kan tilføre per dekar i året.</p>`,
    },
    {
      h2: 'Slik regner du ut spredeareal',
      html: `<p>Utregningen har to steg:</p>
<ol>
<li><strong>Fosfor fra husdyrene:</strong> antall dyr × normtallet for dyreslaget (kg P per dyr i året, fra vedlegg 1 til forskriften). Legg til fosfor fra annen gjødsel du sprer, og trekk fra gjødsel du leverer bort.</li>
<li><strong>Spredeareal:</strong> fosfor i kg ÷ fosforgrensen i kg P per dekar.</li>
</ol>
<p><strong>Spredeareal (daa) = fosfor (kg P) ÷ fosforgrense (kg P/daa)</strong></p>
<p>Eksempel: 50 melkekyr gir 50 × 15 = ${kg(50 * 15)} fosfor, og 40 ungdyr gir 40 × 5 = ${kg(40 * 5)}. Til sammen ${kg(ex.fosfor)}. Med grensen ${g(p26.grense.andre)} trenger gården ${kg(ex.fosfor)} ÷ ${tall(p26.grense.andre)} = ${daa(ex.behov)} fulldyrket jord. Med ${daa(exAreal)} er det nok i dag, men fra 2033 trenger samme gård ${daa(exOk.behov)} og mangler ${daa(exOk.mangler)}.</p>
<p>Har du godkjent innmarksbeite, kan du tilføre ${BEITE} kg P per dekar der. Kalkulatoren legger fosforet på beitet først, og regner ut hvor mye fulldyrket jord du trenger til resten. 150 sauer gir for eksempel ${kg(sau.fosfor)} fosfor. Med 60 daa godkjent innmarksbeite kan ${kg(sau.beiteKap)} spres der, og du trenger ${daa(sau.behovMedBeite)} fulldyrket jord til resten.</p>`,
    },
    {
      h2: 'Fosforgrenser fra 2026 til 2033',
      html: `<p>Til og med 2027 er grensen ${g(p26.grense.andre)} i hele landet. Fra 1. januar 2028 skjerpes den trinnvis, med egne grenser for Rogaland og for Troms og Finnmark. Grensene gjelder fulldyrket og overflatedyrket jord. Fra 2028 regnes de som et årlig snitt over hele foretakets areal, men ingen dekar kan få mer enn 10 prosent over grensen, med mindre det er begrunnet i gjødslingsplanen.</p>`,
      table: {
        caption: 'Fosforgrenser i kg P per dekar og år (gjødselbrukforskriften § 20)',
        head: ['År', 'Andre fylker', 'Rogaland', 'Troms og Finnmark'],
        rows: PERIODER.map((p) => [p.navn, tall(p.grense.andre), tall(p.grense.rogaland), tall(p.grense.tromsFinnmark)]),
      },
    },
    {
      h2: 'Unntak og mer fosfor',
      html: `<ul>
<li><strong>Innmarksbeite:</strong> På innmarksbeite godkjent for spredning kan du tilføre ${BEITE} kg P per dekar i året.</li>
<li><strong>Under ${TERSKEL} kg fosfor:</strong> Fosforgrensene gjelder den som produserer, mottar eller sprer mer enn ${TERSKEL} kg fosfor i året. Du skal likevel alltid gjødsle etter vekstenes behov (§ 14).</li>
<li><strong>Fosforbalanse:</strong> Fra 2028 kan du i stedet velge å gjødsle etter fosforbalanse. Da kan du tilføre opptil ${g(p26.grense.andre)}, men fosforet du tilfører og tar ut med avlingen må være i balanse (1:1 eller lavere) over tre år.</li>
<li><strong>Poteter og grønnsaker:</strong> For poteter og grønnsaker som trenger mye fosfor, kan du gjødsle etter behov ut fra jordprøver (§ 21).</li>
<li><strong>Dispensasjon:</strong> Statsforvalteren kan etter søknad tillate mer fosfor hvis du dokumenterer et reelt behov, ut fra avlingen og jordprøver.</li>
</ul>`,
    },
    {
      h2: 'Normtall for fosfor per dyr',
      html: `<p>Fosforet i egen husdyrgjødsel regnes ut med normtallene i vedlegg 1, eller med en oversikt over fosfor inn og ut av husdyrholdet. Dyretallet er som hovedregel det samme som i søknaden om produksjonstilskudd. For slaktegris og slaktekylling gjelder tallet hele livsløpet fram til slakt, med antall dyr levert til slakt året før.</p>
<p>For melkekyr gjelder 15 kg ved en middelavdrått på 7–9,5 tonn. Over 9,5 tonn justeres tallet med (avdrått ÷ 7,7)<sup>2/3</sup>: 10 tonn gir ${kg(melkekuP(10))} og 11 tonn ${kg(melkekuP(11))} per ku. Tabellen viser også hvor mange dekar fulldyrket jord hvert dyr trenger.</p>`,
      table: {
        caption: 'Fosfor per dyr i året og spredeareal per dyr (andre fylker)',
        head: ['Dyreslag', 'Fosfor per år', `Daa ${p26.navn}`, `Daa ${p33.navn}`],
        rows: perDyr.map((d) => [d.navn, vis(d), tall(d.p / p26.grense.andre, d.p < 1 ? 3 : 2), tall(d.p / p33.grense.andre, d.p < 1 ? 3 : 2)]),
      },
    },
    {
      h2: 'Gjødslingsplan og gjødseljournal',
      html: `<p>Disponerer og gjødsler du mer enn 25 dekar i året, eller mer enn 5 dekar poteter eller grønnsaker som trenger mye fosfor, må du ha en gjødslingsplan før vekstsesongen (§ 26). Planen skal blant annet vise jordprøver, årets vekster, forventet avling og planlagt mengde fosfor og nitrogen per dekar, og hvordan et eventuelt overskudd av husdyrgjødsel skal håndteres.</p>
<p>Alle som bruker gjødsel skal føre gjødseljournal over hvilken gjødsel som er spredt, på hvilket areal, når, og hvor mye fosfor og nitrogen som er tilført (§ 27). Tar du imot eller leverer bort gjødsel med mer enn ${TERSKEL} kg fosfor i året, skal du også dokumentere type, mengde, fosfor, dato og hvem gjødselen kom fra eller gikk til.</p>
<p>Har du for lite spredeareal, kan du leie mer jord, få godkjent innmarksbeite, levere gjødsel til andre eller redusere antall dyr. Kalkulatoren viser hvor mange dekar du mangler, eller hvor mye fosfor du må levere bort.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om spredeareal',
  faqs: [
    { q: 'Hvor mye spredeareal trenger jeg per ku?', a: `En melkeku gir 15 kg fosfor i året ved vanlig avdrått. Med grensen ${g(p26.grense.andre)} trenger hver ku ${daa(15 / p26.grense.andre)} fulldyrket jord. Med ${g(p33.grense.andre)} fra 2033 blir det ${daa(15 / p33.grense.andre)}.` },
    { q: 'Hvor mye spredeareal trenger en sau?', a: `En sau gir 2 kg fosfor i året. Det tilsvarer ${daa(2 / p26.grense.andre)} fulldyrket jord med dagens grense, eller ${daa(2 / BEITE)} godkjent innmarksbeite med ${BEITE} kg P per dekar.` },
    { q: 'Hva er fosforgrensen i 2026?', a: `I 2026 og 2027 kan du tilføre høyst ${g(p26.grense.andre)} i året på fulldyrket og overflatedyrket jord, i hele landet. Fra 2028 blir grensen ${g(p28.grense.andre)} i de fleste fylker.` },
    { q: 'Når blir fosforgrensen skjerpet?', a: `Fra 1. januar 2028. I de fleste fylker blir grensen ${g(p28.grense.andre)} i 2028–2029, ${g(p30.grense.andre)} i 2030–2032 og ${g(p33.grense.andre)} fra 2033. Rogaland og Troms og Finnmark har egne grenser.` },
    { q: 'Kan jeg spre husdyrgjødsel på innmarksbeite?', a: `Bare hvis kommunen har godkjent beitet som spredeareal. Da kan du tilføre ${BEITE} kg P per dekar i året.` },
    { q: 'Hva gjør jeg hvis jeg har for lite spredeareal?', a: 'Du kan leie eller kjøpe mer jord, få godkjent innmarksbeite, levere gjødsel til andre eller ha færre dyr. Statsforvalteren kan også gi tillatelse til mer fosfor hvis du dokumenterer et reelt behov.' },
  ],

  sources: [
    { name: 'Lovdata: Forskrift om lagring og bruk av gjødsel mv. (FOR-2025-01-29-115)', url: LOV },
    { name: 'Lovdata: § 20 Begrensninger for tilførsel av fosfor på jordbruksareal', url: LOV20 },
  ],

  next: ['areal-kalkulator', 'volum-kalkulator', 'kubikk-til-tonn-kalkulator'], // "Neste steg" under the result (owner 2026-12-19)
  more: ['prosentkalkulator-enkel-prosentregning-pa-nett', 'skalakalkulator', 'trekantkalkulator', 'lengde-kalkulator', 'kalkulator-for-diagonalen-til-et-rektangel', 'gjennomsnittlig-kalkulator'], // "Flere i <kategori>" under the FAQ, same category

  related: [
    { name: 'Areal kalkulator', text: 'Regn ut areal i kvadratmeter og dekar.', url: `${site}/areal-kalkulator/` },
    { name: 'Kubikk til tonn kalkulator', text: 'Regn om kubikk til tonn for jord, grus og andre materialer.', url: `${site}/kubikk-til-tonn-kalkulator/` },
    { name: 'Volum kalkulator', text: 'Regn ut volum, for eksempel av en gjødselkum.', url: `${site}/volum-kalkulator/` },
    { name: 'Sylindervolum kalkulator', text: 'Regn ut volumet av en rund tank eller kum.', url: `${site}/sylindervolumkalkulator/` },
    { name: 'Prosentkalkulator', text: 'Regn ut prosent og prosentvis endring.', url: `${site}/prosentkalkulator-enkel-prosentregning-pa-nett/` },
  ],
};

export default page;

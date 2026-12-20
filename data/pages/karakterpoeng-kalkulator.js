// All content of https://norskalkulator.com/karakterpoeng-kalkulator/ (new page, owner's request 2026-12-20), rendered
// by components/ToolPage.jsx. Every number in the text is calculated with lib/karakterpoeng.js (same code as the
// calculator). Rules checked 2026-12-20 against Lovdata (FOR-2025-09-11-1850 with the transitional rules in § 7-1,
// FOR-2017-01-06-13 §§ 7-5 to 7-11) and samordnaopptak.no. Kjønnspoeng list: Samordna opptak, studieåret 2026/2027.
// New admission year: check the rules and change ALDER table text / `updated`.
import { beregn, REALFAG, REGLER, alderspoeng, snitt } from '../../lib/karakterpoeng.js';

const site = 'https://norskalkulator.com';
const LOV_NY = 'https://lovdata.no/dokument/LTI/forskrift/2025-09-11-1850';
const LOV_GML = 'https://lovdata.no/dokument/SF/forskrift/2017-01-06-13';
const SO = 'https://www.samordnaopptak.no/universitet-og-hogskole/poengberegning/';
const SO_NY = 'https://www.samordnaopptak.no/universitet-og-hogskole/aktuelt/nye-regler-for-opptak-til-hoyere-utdanning.html';
const SO_KVOTE = 'https://www.samordnaopptak.no/universitet-og-hogskole/opptakskvoter/';

const nf = (v, d = 2) => Number(v).toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/\s/g, ' ');
const p2 = (v) => Number(v).toLocaleString('nb-NO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const A = REGLER[2027], B = REGLER[2028];

// Worked example: 3 sixes, 10 fives, 8 fours, 2 threes
const kar = { 6: 3, 5: 10, 4: 8, 3: 2, 2: 0 };
const s = snitt(kar);
const fag = ['r1', 'r2', 'kj1'];
const ung = beregn({ aar: 2027, snitt: s.snitt, fag, fodt: 2008, forstegang: true });
const eldre = beregn({ aar: 2027, snitt: s.snitt, fag, fodt: 2004, forstegang: true, militaer: true });
const ung28 = beregn({ aar: 2028, snitt: s.snitt, fag, fodt: 2009, forstegang: true });
const maks27 = beregn({ aar: 2027, snitt: 6, fag: ['r1', 'r2', 'fy1', 'fy2', 'kj1', 'kj2'], fodt: 1990, militaer: true, kjonn: 2 });
if (ung.skolepoeng !== 48.1 || eldre.konkurransepoeng !== 58.1 || ung28.skolepoeng !== 47.1) throw new Error('karakterpoeng: eksempel endret');
const fagNavn = (ids) => ids.map((id) => REALFAG.find((f) => f[0] === id)[1]).join(', ');

const page = {
  slug: 'karakterpoeng-kalkulator',
  published: '2026-12-20T18:00:00+01:00',
  updated: '2026-12-20T18:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Karakterpoeng kalkulator – skolepoeng og konkurransepoeng',
  description: 'Regn ut karakterpoeng, skolepoeng og konkurransepoeng for Samordna opptak 2027, med realfag-, alders- og tilleggspoeng. Med de nye reglene fra 2028.',
  h1: 'Karakterpoeng kalkulator',
  breadcrumb: 'Karakterpoeng kalkulator',
  category: { name: 'Matematikk', url: `${site}/kategori/matematikk/` },
  shortAnswer: `Karakterpoeng er karaktersnittet ditt fra videregående med to desimaler, ganget med 10. Et snitt på ${nf(s.snitt)} gir ${nf(ung.karakterpoeng)} karakterpoeng. Legger du til realfag- og språkpoeng (maks ${A.realfagMaks}) får du skolepoeng, og med alderspoeng (maks 8) og tilleggspoeng (maks ${A.tilleggMaks}) får du konkurransepoeng. Fra opptaket i 2028 fjernes de fleste tilleggspoengene.`,
  calculator: {
    file: 'karakterpoeng', // data/calculators/karakterpoeng.{html,css,ui.js}
    math: 'lib/karakterpoeng.js',
    name: 'Karakterpoeng kalkulator',
    description: 'Regner ut karaktersnitt, karakterpoeng, skolepoeng og konkurransepoeng for opptak til høyere utdanning gjennom Samordna opptak, etter reglene for 2027 og 2028.',
    category: 'EducationalApplication',
  },

  sections: [
    {
      h2: 'Slik regner du ut karakterpoeng',
      html: `<p>Samordna opptak regner ut snittet av alle tallkarakterene på vitnemålet, både standpunkt og eksamen. Snittet tas med to desimaler og ganges med 10. Dette står i opptaksforskriften.</p>
<p>Eksempel: Du har ${kar[6]} seksere, ${kar[5]} femmere, ${kar[4]} firere og ${kar[3]} treere, til sammen ${s.n} karakterer. Summen er ${s.sum}, og ${s.sum} delt på ${s.n} gir et snitt på ${nf(s.snitt)}. Det gir <strong>${nf(ung.karakterpoeng)} karakterpoeng</strong>. Høyeste mulige karakterpoeng er 60 (bare seksere).</p>`,
    },
    {
      h2: 'Skolepoeng og konkurransepoeng',
      html: `<p>Poengsummen bygges opp i to trinn:</p>
<ul>
<li><strong>Skolepoeng</strong> = karakterpoeng + realfag- og språkpoeng + eventuelle kjønnspoeng. Skolepoeng brukes i kvoten for førstegangsvitnemål.</li>
<li><strong>Konkurransepoeng</strong> = skolepoeng + alderspoeng + tilleggspoeng. Konkurransepoeng brukes i ordinær kvote.</li>
</ul>
<p>I eksempelet over har eleven også tatt ${fagNavn(fag)}. Det gir ${nf(ung.realfagSprak)} realfagspoeng og ${nf(ung.skolepoeng)} skolepoeng. En søker med de samme karakterene som er født i 2004 og har avtjent førstegangstjeneste, får i 2027 i tillegg ${eldre.alder} alderspoeng og ${eldre.tilleggspoeng} tilleggspoeng, altså ${nf(eldre.konkurransepoeng)} konkurransepoeng.</p>`,
    },
    {
      h2: 'Kvote for førstegangsvitnemål og ordinær kvote',
      html: `<p>I opptaket for 2027 går ${A.fgvAndel} % av studieplassene til kvoten for førstegangsvitnemål. Den gjelder søkere som er ${A.fgvAlder} år eller yngre i opptaksåret og har vitnemål uten forbedringer eller ekstra fag. Her teller bare skolepoeng. Alle søkere konkurrerer også i ordinær kvote med konkurransepoeng, og der erstatter forbedrede karakterer de gamle.</p>
<p>Fra opptaket i 2028 gjelder førstegangskvoten søkere til og med ${B.fgvAlder} år, og den får ${B.fgvAndel} % av plassene.</p>`,
    },
    {
      h2: 'Realfagspoeng og språkpoeng',
      html: `<p>Programfag i realfag og fremmedspråk gir ekstra poeng. Du kan få maks ${A.realfagMaks} realfag- og språkpoeng til sammen i 2027, og maks 1,5 poeng for samme fag eller fag som overlapper. S1 + S2 + R2 gir for eksempel 1,5 poeng, ikke 2. Fra 2028 halveres realfagspoengene (maks ${B.realfagMaks}), og språkpoeng og poeng for naturbruk fjernes.</p>`,
      table: {
        caption: 'Realfagspoeng per fag (Kunnskapsløftet)',
        head: ['Fag', 'Opptak 2027', 'Opptak 2028'],
        rows: REALFAG.map(([, navn, p, gr]) => [navn, nf(p), gr === 'nat' ? 'Fjernes' : nf(p * B.faktor)]),
      },
      after: `<p>Fremmedspråk som programfag gir 0,5 poeng for nivå I og nivå II og 1 poeng for nivå III i 2027, men maks 1,5 poeng per språk. Fremmedspråk som fellesfag, engelsk og skandinaviske språk gir ikke språkpoeng.</p>`,
    },
    {
      h2: 'Alderspoeng',
      html: `<p>I ordinær kvote får du 2 alderspoeng per år fra og med det året du fyller 20, maks 8 poeng. Du må ha fullført og bestått videregående. Alderspoengene fjernes fra opptaket i 2028.</p>`,
      table: {
        caption: 'Alderspoeng ved opptak i 2027',
        head: ['Født', 'Alder i 2027', 'Alderspoeng'],
        rows: [2008, 2007, 2006, 2005, 2004].map((f) => [f === 2004 ? '2004 eller tidligere' : String(f), f === 2004 ? '23 år eller mer' : `${2027 - f} år`, String(alderspoeng(f, 2027))]),
      },
      after: '<p>Søkere som poengberegnes etter 23/5-regelen (23/6-regelen fra 2027) får alderspoeng fra og med det året de fyller 24, ifølge Samordna opptak. Det regner ikke kalkulatoren med.</p>',
    },
    {
      h2: 'Tilleggspoeng og kjønnspoeng',
      html: '<p>Tilleggspoengene teller bare i ordinær kvote, og du kan få maks 2 til sammen i 2027.</p>',
      table: {
        caption: 'Tilleggspoeng',
        head: ['Hva', 'Opptak 2027', 'Opptak 2028'],
        rows: [
          ['Militær førstegangstjeneste eller siviltjeneste', String(A.militaer), String(B.militaer)],
          ['Ett år på folkehøgskole', '2', 'Fjernes'],
          ['60 studiepoeng høyere utdanning eller fagskole', '2', 'Fjernes'],
          ['30–59 studiepoeng høyere utdanning eller fagskole', '1', 'Fjernes'],
          ['Samisk som førstespråk i videregående', '–', String(B.samisk)],
        ],
      },
      after: `<p>For militærtjeneste må dimmedatoen være senest 30. september det året du søker. Folkehøgskolen må ha et skoleår på minst 33 uker, og du må ha hatt minst 90 % oppmøte.</p>
<p>Kjønnspoeng gis automatisk til noen få studier der ett kjønn er klart underrepresentert, og de teller med i skolepoengene. For studieåret 2026/2027 fikk for eksempel menn 2 poeng på sykepleie ved Universitetet i Agder og veterinærmedisin ved NMBU, og kvinner 2 poeng på flere ingeniørstudier ved NTNU. Kjønnspoengene fjernes fra 2028. Sjekk studieoversikten hos Samordna opptak for studiet du søker.</p>`,
    },
    {
      h2: 'Hvor mange poeng kan du få?',
      html: `<p>Med bare seksere, fulle realfagspoeng, 2 kjønnspoeng, 8 alderspoeng og 2 tilleggspoeng er høyeste mulige konkurransepoeng ${nf(maks27.konkurransepoeng)} i 2027, før eventuelle poeng for opptaksprøver. Det vanligste er likevel at karakterpoengene avgjør: hver tiendedel på snittet er verdt ett poeng.</p>
<p>Fra 2028 blir forskjellen mellom de to kvotene mye mindre, fordi alderspoeng og de fleste tilleggspoeng forsvinner. Eleven i eksempelet over får ${nf(ung28.skolepoeng)} skolepoeng med 2028-reglene (mot ${nf(ung.skolepoeng)} i 2027), fordi realfagspoengene halveres.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om karakterpoeng',
  faqs: [
    { q: 'Hvordan regner jeg ut karakterpoeng?', a: `Legg sammen alle tallkarakterene på vitnemålet, del på antall karakterer og gang med 10. Snittet tas med to desimaler. Et snitt på ${nf(s.snitt)} gir ${nf(ung.karakterpoeng)} karakterpoeng.` },
    { q: 'Hva er forskjellen på skolepoeng og konkurransepoeng?', a: 'Skolepoeng er karakterpoeng pluss realfag-, språk- og kjønnspoeng, og brukes i kvoten for førstegangsvitnemål. Konkurransepoeng er skolepoeng pluss alderspoeng og tilleggspoeng, og brukes i ordinær kvote.' },
    { q: 'Hvor mange realfagspoeng kan jeg få?', a: `Maks ${A.realfagMaks} realfag- og språkpoeng til sammen ved opptak i 2027. Matematikk R2 og Fysikk 2 gir 1 poeng, de andre realfagene 0,5. Fra 2028 halveres poengene, med maks ${B.realfagMaks}.` },
    { q: 'Når får jeg alderspoeng?', a: 'Fra og med det året du fyller 20 får du 2 poeng per år, maks 8. Alderspoeng teller bare i ordinær kvote, og de fjernes fra opptaket i 2028.' },
    { q: 'Gir folkehøgskole tilleggspoeng?', a: 'Ja, ett år på folkehøgskole gir 2 tilleggspoeng ved opptak i 2027. Fra 2028 fjernes poengene for folkehøgskole.' },
    { q: 'Hva endres i opptaket fra 2028?', a: `Alderspoeng, språkpoeng, kjønnspoeng og poeng for folkehøgskole, høyere utdanning og fagskole fjernes. Realfagspoengene halveres, militærtjeneste gir 1 poeng i stedet for 2, og kvoten for førstegangsvitnemål gjelder til og med ${B.fgvAlder} år med ${B.fgvAndel} % av plassene.` },
    { q: 'Hva skjer hvis to søkere har like mange poeng?', a: 'Fra opptaket i 2027 avgjøres det ved loddtrekning, ikke etter alder som før.' },
  ],

  sources: [
    { name: 'Lovdata: Forskrift om opptak til høgare utdanning (opptaksforskrifta), FOR-2025-09-11-1850', url: LOV_NY },
    { name: 'Lovdata: Forskrift om opptak til høgare utdanning, FOR-2017-01-06-13 (§§ 7-5 til 7-11)', url: LOV_GML },
    { name: 'Samordna opptak: Poengberegning', url: SO },
    { name: 'Samordna opptak: Nye regler fra 2027 for opptak til høyere utdanning', url: SO_NY },
    { name: 'Samordna opptak: Opptakskvoter', url: SO_KVOTE },
  ],

  next: ['snitt-kalkulator-universitet', 'gjennomsnittlig-kalkulator', 'alderskalkulator'], // "Neste steg" under the result
  more: ['snitt-kalkulator-ungdomsskolen', 'prosentkalkulator-enkel-prosentregning-pa-nett', 'matteregner', 'brok-kalkulator', 'gangetabell', 'ukekalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Snitt kalkulator universitet', text: 'Karaktersnitt for studiet.', url: `${site}/snitt-kalkulator-universitet/` },
    { name: 'Snitt kalkulator ungdomsskolen', text: 'Snitt fra ungdomsskolen.', url: `${site}/snitt-kalkulator-ungdomsskolen/` },
    { name: 'Gjennomsnitt kalkulator', text: 'Snittet av en rekke tall.', url: `${site}/gjennomsnittlig-kalkulator/` },
  ],
};

export default page;

// All content of https://norskalkulator.com/tabelltrekk-kalkulator/, rendered by components/ToolPage.jsx.
// Amounts are calculated here with the same function as the calculator (lib/tabelltrekk.js), never typed in,
// so text and calculator cannot disagree. tests/tabelltrekk-page.mjs checks every number on the built page.
// NEW TAX YEAR: update RATES in lib/tabelltrekk.js, the official values in tests/golden/ and the year in the texts here.
import { beregn, RATES } from '../../lib/tabelltrekk.js';

const kr = (n) => `${Math.round(n).toLocaleString('nb-NO')} kr`.replace(/[\s ]/g, ' ');
const pst = (n) => `${String(n).replace('.', ',')} %`;
const tall = (n) => kr(n).replace(/ kr$/, '');
const site = 'https://norskalkulator.com';
const skatt = 'https://www.skatteetaten.no';

const ex1 = beregn(8000, 40000);
const ex2 = beregn(8100, 55000);
const ex2uten = beregn(8000, 55000);
const steg = beregn(8000, 40000).trekk - beregn(8010, 40000).trekk; // effect of 10 000 kr more fradrag
const lonner = [40000, 50000, 60000];
const tabeller = Array.from({ length: 41 }, (_, i) => 8000 + i * 10); // every standard table, as in Skatteetaten's overview
const kort = beregn(8000, 45000);
const des = beregn(8000, 50000);
const prosent = (r) => pst((Math.round((r.trekk / r.brutto) * 1000) / 10).toFixed(1));
const lonner8000 = [25000, 30000, 35000, 40000, 45000, 50000, 55000, 60000, 70000, 80000, 100000];
const trinn = RATES.trinn;
const t8070 = lonner.map((l) => beregn(8070, l).trekk); // FAQ: tabell 8070
const tillegg = Array.from({ length: 10 }, (_, i) => 9010 + i * 10); // 9010–9100, the most searched tilleggstabeller

const KILDE_TREKK = `${skatt}/person/skatt/skattekort/om-skattekortet/tabelltrekk-og-prosenttrekk-for-skattekort/`;
const KILDE_TRINN = `${skatt}/bedrift-og-organisasjon/arbeidsgiver/skattekort-og-skattetrekk/forskuddstrekk/oversikt-over-tabelltrinnene-for-trekktabeller-fra-og-med-2025/`;
const KILDE_GUIDE = `${skatt}/bedrift-og-organisasjon/arbeidsgiver/skattekort-og-skattetrekk/slik-trekker-du-riktig-skatt/`;
const KILDE_FORSKUDD = `${skatt}/bedrift-og-organisasjon/arbeidsgiver/skattekort-og-skattetrekk/forskuddstrekk/`;

const page = {
  slug: 'tabelltrekk-kalkulator',
  published: '2026-05-09T06:47:13+02:00',
  updated: '2026-12-21T16:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Tabelltrekk kalkulator 2026: skattetabell 8000 per måned',
  description: `Tabell 8000 trekker ${kr(kort.trekk)} av ${kr(45000)} i måneden i 2026. Se trekk og nettolønn for alle tabeller 8000–8400 og 9010–9400.`,
  h1: 'Tabelltrekk kalkulator 2026: skatt og nettolønn per måned',
  breadcrumb: 'Tabelltrekk Kalkulator',
  category: { name: 'Skatt', url: `${site}/kategori/skatt/` },
  // shown as the "Kort svar" box under the H1 (in place of an intro)
  shortAnswer: `Tabell 8000 trekker ${kr(kort.trekk)} av ${kr(45000)} i måneden i 2026, så du får ${kr(kort.netto)} utbetalt. Skriv inn månedslønnen og tabellnummeret fra skattekortet (tabellkortet) for å se ditt eget trekk. Kalkulatoren er kontrollert mot Skatteetatens offisielle trekktabeller for 2026.`,
  calculator: {
    file: 'tabelltrekk', // data/calculators/tabelltrekk.{html,css,ui.js}
    math: 'lib/tabelltrekk.js',
    name: 'Tabelltrekk kalkulator 2026',
    description: 'Beregner månedlig skattetrekk og nettolønn ut fra bruttolønn og tabellnummer på skattekortet.',
  },

  sections: [
    {
      h2: 'Hvordan beregne tabelltrekk',
      html: `<p>Kalkulatoren over er en skattetabell-kalkulator for lønn. Vil du beregne skatt etter tabell, trenger du to ting: bruttolønnen per måned og tabellnummeret ditt. Tabellnummeret står på skattekortet og på lønnsslippen. Har du et tabellkort, betyr det at arbeidsgiveren trekker skatt etter en slik tabell.</p>
<ol>
<li><strong>Skriv inn månedslønnen</strong> før skatt.</li>
<li><strong>Velg tabellkategori.</strong> De fleste lønnstakere bruker en standardtabell (8000–8400). Har du et nummer fra 9010 til 9400, velger du tilleggstabell.</li>
<li><strong>Velg tabellnummeret</strong> fra skattekortet.</li>
<li><strong>Les av resultatet:</strong> skattetrekk og utbetalt lønn per måned, og beløpene for hele året.</li>
</ol>
<p>Vet du bare årslønnen, kan du bruke <a href="${site}/lonnskalkulator/">lønnskalkulatoren</a> for å finne månedslønnen først.</p>`,
      sub: [
        {
          h3: 'Tabela 8000 kalkulator og tax table 8000 Norway',
          html: `<p lang="pl">Kalkulator podatku tabela 8000 (Norwegia): wpisz miesięczną pensję brutto i numer tabeli z karty podatkowej (skattekort). Przy pensji ${kr(45000)} miesięcznie tabela 8000 pobiera ${kr(kort.trekk)} podatku, a wypłata wynosi ${kr(kort.netto)}.</p>
<p lang="en">Tax table 8000 Norway calculator: enter your monthly gross salary and the table number from your tax card (skattekort). With ${kr(45000)} a month, table 8000 deducts ${kr(kort.trekk)} in tax and you are paid ${kr(kort.netto)}.</p>`,
        },
      ],
    },
    {
      h2: 'Satser i skattetabellene 2026',
      html: `<p>Trekktabellene for 2026 er regnet ut med disse satsene:</p>
<ul>
<li><strong>Personfradrag:</strong> ${kr(RATES.personfradrag)}</li>
<li><strong>Skatt på alminnelig inntekt:</strong> ${pst(RATES.kommune + RATES.felles)}</li>
<li><strong>Trygdeavgift på lønn:</strong> ${pst(RATES.trygdeavgift)}</li>
<li><strong>Trinnskatt:</strong> fra ${pst(trinn[0][1])} over ${kr(trinn[0][0])} til ${pst(trinn[trinn.length - 1][1])} over ${kr(trinn[trinn.length - 1][0])}</li>
<li><strong>Minstefradrag i tabellene:</strong> ${pst(RATES.minstefradrag)}, maks ${kr(RATES.minstefradragMaks)}</li>
<li><strong>Trekkmåneder:</strong> skatten for året fordeles på 10,5 måneder</li>
</ul>
<p>Se hvordan trinnskatten fordeler seg på trinnene i <a href="${site}/trinnskattekalkulator/">trinnskattkalkulatoren</a>.</p>`,
    },
    {
      h2: 'Skattetabell 2026: hva betyr tabellnummeret?',
      html: `<p>Tabellnummeret forteller hvor mye fradrag eller tillegg Skatteetaten har lagt inn for deg. De tre siste sifrene er beløpet i hele tusen kroner per år. Tabell 8050 betyr altså ${kr(50000)} i fradrag. Minstefradrag og personfradrag er allerede med i alle tabellene. I Skatteetatens oversikt står dette beløpet i kolonnen «Fradrag hensyntatt i tabellen».</p>`,
      sub: [
        {
          h3: 'Standardtabeller: 8000 til 8400',
          html: `<p>Tabell 8000 har ingen ekstra fradrag og gir det høyeste trekket i serien. Hvert steg opp gir ${kr(10000)} mer i årlig fradrag. Ved ${kr(40000)} i månedslønn senker ett steg trekket med omtrent ${kr(steg)} i måneden. Slike fradrag kan for eksempel være renter på lån eller <a href="${site}/pendlerfradrag-kalkulator/">pendlerfradrag</a>.</p>`,
        },
        {
          h3: 'Tilleggstabeller: 9010 til 9400',
          html: '<p>Disse gjelder når inntektstilleggene dine er større enn fradragene, for eksempel på grunn av kapitalinntekt. Da blir trekket høyere enn i tabell 8000. I Skatteetatens oversikt står beløpet i kolonnen «Tillegg hensyntatt i tabellen».</p>',
        },
        {
          h3: 'Spesialtabeller',
          html: '<p>Noen grupper har egne tabeller. 7150, 7160 og 7170 er spesialtabeller uten fradrag og med ulik trygdeavgift. 7300–7700 gjelder for den som er skattepliktig etter petroleumsskatteloven, og 6300–6700 det samme med opphold i Finnmark. 0100 og 0101 er sjøtabeller for sjøfolk bosatt i utlandet. Kalkulatoren har alle disse tabellene.</p>',
        },
        {
          h3: 'Gamle 7100-tabeller',
          html: `<p>Tabellene i 7100-serien ble brukt fra 2020 til 2024. Der betydde hvert steg 10 000 kr i fradrag: tabell 7100 hadde 0 kr, og tabell 7110 hadde 100 000 kr. Skatteetaten innførte nye tabellnummer i 2025, så i 2026 skal du bruke tabellnummeret på skattekortet ditt for 2026. Tabell 7109 hadde altså ${kr(90000)}, 7111 hadde ${kr(110000)}, 7112 hadde ${kr(120000)}, 7113 hadde ${kr(130000)} og 7114 hadde ${kr(140000)} i fradrag. Velger du en gammel 7100-tabell i kalkulatoren, regner den som tabell 8000, og resultatet blir bare et anslag.</p>`,
        },
      ],
    },
    {
      h2: 'Tabelltrekk oversikt per måned: tabell 8000 til 8400',
      html: `<p>Tabellen viser skattetrekket per måned i 2026 for alle standardtabellene, ved tre månedslønner. Alle beløp er i kroner. Med tabelltrekk-kalkulatoren regner du ut trekket per måned for akkurat din lønn.</p>`,
      table: {
        caption: 'Skattetrekk per måned ved ulike månedslønner, 2026',
        head: ['Tabell', 'Fradrag per år', ...lonner.map((l) => `Lønn ${tall(l)}`)],
        rows: tabeller.map((t) => [String(t), tall((t - 8000) * 1000), ...lonner.map((l) => tall(beregn(t, l).trekk))]),
      },
      after: `<p>Finner du ikke lønnen din her, bruker du kalkulatoren øverst på siden.</p>
<p>Har du en tilleggstabell, blir trekket høyere enn i tabell 8000. Slik er trekket per måned for tabell 9010 til 9100:</p>
<figure class="wp-block-table nk-table"><table><caption>Tilleggstabeller: skattetrekk per måned, 2026</caption><thead><tr><th scope="col">Tabell</th><th scope="col">Tillegg per år</th>${lonner.map((l) => `<th scope="col">Lønn ${tall(l)}</th>`).join('')}</tr></thead><tbody>${tillegg.map((t) => `<tr><th scope="row">${t}</th><td>${tall((t - 9000) * 1000)}</td>${lonner.map((l) => `<td>${tall(beregn(t, l).trekk)}</td>`).join('')}</tr>`).join('')}</tbody></table></figure>`,
    },
    {
      h2: 'Tabell 8000 skatt: trekk ved ulike lønninger',
      html: '<p>Tabell 8000 er den vanligste tabellen. Den har ingen fradrag utover minstefradrag og personfradrag. Slik blir trekket i en vanlig måned i 2026. Vil du se trekket for en annen lønn, velger du tabell 8000 i kalkulatoren:</p>',
      table: {
        caption: 'Tabell 8000: trekk, trekkprosent og utbetalt per måned, 2026',
        head: ['Månedslønn', 'Skattetrekk', 'Trekkprosent', 'Utbetalt'],
        rows: lonner8000.map((l) => { const r = beregn(8000, l); return [kr(l), kr(r.trekk), prosent(r), kr(r.netto)]; }),
      },
      after: '<p>Trekkprosenten øker med lønnen, fordi trinnskatten øker og fradragene blir en mindre del av inntekten.</p>',
    },
    {
      h2: 'Skattetrekk i desember og om sommeren',
      html: `<p>Med tabelltrekk har du trekkfritak én måned om sommeren og en halv måned før jul. Det er derfor skatten for året fordeles på 10,5 måneder. I desember trekkes det bare halv skatt.</p>
<p>Eksempel: Med ${kr(50000)} i måneden og tabell 8000 er det vanlige trekket ${kr(des.trekk)}. I desember blir trekket ${kr(des.trekk / 2)}, så du får utbetalt ${kr(50000 - des.trekk / 2)} den måneden.</p>
<p>Trekkfritaket gjelder ikke hvis du mangler skattekort, og det gjelder heller ikke sjøtabellene 0100 og 0101, som trekker likt gjennom 12 måneder. Hva du får i feriepenger, ser du i <a href="${site}/feriepengekalkulator/">feriepengekalkulatoren</a>.</p>`,
    },
    {
      h2: 'Eksempel: slik regner du ut tabelltrekk på 40 000 kr',
      html: `<p>Du tjener ${kr(40000)} i måneden og har tabell 8000. Slik blir trekket regnet ut:</p>
<ol>
<li><strong>Årsinntekt:</strong> Tabellen går i trinn på ${kr(100)} og bruker midten av trinnet, ${kr(40050)}. Ganget med 12,12 blir det ${kr(ex1.arsinntekt)}.</li>
<li><strong>Alminnelig inntekt:</strong> Trekk fra minstefradraget på ${kr(ex1.minstefradrag)} og personfradraget på ${kr(RATES.personfradrag)}. Da står du igjen med ${kr(ex1.alminnelig)}.</li>
<li><strong>Skatt på alminnelig inntekt:</strong> ${pst(RATES.kommune + RATES.felles)} av dette er ${kr(ex1.skattAlminnelig)}.</li>
<li><strong>Trinnskatt</strong> av årsinntekten: ${kr(ex1.trinnskatt)}.</li>
<li><strong>Trygdeavgift:</strong> ${pst(RATES.trygdeavgift)} av årsinntekten er ${kr(ex1.trygdeavgift)}.</li>
<li><strong>Skattetrekk:</strong> Summen er ${kr(ex1.arsskatt)}. Delt på 10,5 blir det <strong>${kr(ex1.trekk)} i måneden</strong>, og du får utbetalt ${kr(ex1.netto)}.</li>
</ol>`,
      sub: [
        {
          h3: `Eksempel 2: ${tall(55000)} kr i lønn og tabell 8100`,
          html: `<p>Tabell 8100 gir ${kr(ex2.fradrag)} i fradrag. Med ${kr(55000)} i månedslønn er alminnelig inntekt ${kr(ex2.alminnelig)}, og skatten for året blir ${kr(ex2.arsskatt)}. Trekket er <strong>${kr(ex2.trekk)} i måneden</strong>, og du får utbetalt ${kr(ex2.netto)}. Med tabell 8000 ville trekket vært ${kr(ex2uten.trekk)}.</p>`,
        },
        {
          h3: 'Hvorfor deles skatten på 10,5 måneder?',
          html: '<p>Skattetrekket er tilpasset slik at det er trekkfritt én måned om sommeren og bare halvt trekk før jul. Skatten for hele året fordeles derfor på 10,5 måneder i stedet for 12.</p>',
        },
        {
          h3: 'Hvorfor er minstefradraget lavere enn i skattemeldingen?',
          html: `<p>Minstefradraget for lønn er 46 % i 2026, men maks ${kr(RATES.minstefradragSjoMaks)}. Når Skatteetaten lager skattekort og tabeller, reduseres satsene med 12 prosent. Derfor bruker tabellen ${pst(RATES.minstefradrag)} og maks ${kr(RATES.minstefradragMaks)}.</p>`,
        },
      ],
    },
    {
      h2: 'Tabelltrekk vs prosenttrekk',
      html: `<p>Med tabelltrekk følger trekket lønnen: tjener du mer en måned, øker også andelen som trekkes. Med prosenttrekk trekkes samme prosent av hver utbetaling. <a href="${KILDE_TREKK}" target="_blank" rel="noopener">Skatteetaten forklarer begge trekkmåtene</a> slik:</p>`,
      table: {
        caption: 'Når passer tabelltrekk, og når passer prosenttrekk?',
        head: ['Situasjon', 'Passer best'],
        rows: [
          ['Én fast arbeidsgiver', 'Tabelltrekk'],
          ['Flere arbeidsgivere', 'Prosenttrekk'],
          ['Store variasjoner i inntekten gjennom året', 'Prosenttrekk'],
          ['Fastlønn kombinert med provisjon eller bonus', 'Prosenttrekk'],
          ['Sommerjobb med høy månedslønn i en kort periode', 'Prosenttrekk'],
          ['Store fradrag, for eksempel renter eller reisefradrag', 'Prosenttrekk'],
        ],
      },
      after: '<p>Får du arbeidsavklaringspenger eller dagpenger fra Nav, og tabellen står på skattekortet for ytelsen, trekker Nav etter tabellen. Får du flere ytelser fra Nav samtidig, skal tabelltrekk bare brukes på én av dem.</p>',
    },
    {
      h2: 'Vanlige feil med tabelltrekk',
      html: `<ul>
<li><strong>To arbeidsgivere bruker samme tabell.</strong> Bare én utbetaler skal trekke etter tabellen. Den andre skal bruke prosenten på skattekortet, ellers kan du få restskatt.</li>
<li><strong>Du ganger trekket med 12.</strong> Med en standardtabell trekkes det skatt i 10,5 måneder, ikke 12.</li>
<li><strong>Skattekortet har gamle tall.</strong> Sjekk inntekt og fradrag når du bytter jobb, får nytt lån eller går opp i lønn.</li>
<li><strong>Du vil trekke mer skatt, men endrer ikke skattekortet.</strong> Du kan be arbeidsgiveren trekke mer skatt enn skattekortet viser. Det har arbeidsgiveren plikt til å gjøre.</li>
<li><strong>Du tror trekket er den endelige skatten.</strong> Trekket er et forskudd. Vil du anslå skatten for hele året, bruker du <a href="${site}/skattekalkulator/">skattekalkulatoren</a>.</li>
</ul>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om tabelltrekk og tabellkort',
  faqs: [
    { q: 'Hva betyr tabell 8000 på skattekortet?', a: 'Tabell 8000 betyr at du ikke har fradrag eller tillegg utover minstefradrag og personfradrag. Den gir det høyeste trekket av standardtabellene fra 8000 til 8400.' },
    { q: 'Hva er forskjellen på tabell 8100 og 9100?', a: `Tabell 8100 gir ${kr(100000)} i fradrag, mens tabell 9100 gir ${kr(100000)} i tillegg til inntekten. Ved ${kr(40000)} i månedslønn er trekket ${kr(beregn(8100, 40000).trekk)} med tabell 8100 og ${kr(beregn(9100, 40000).trekk)} med tabell 9100.` },
    { q: 'Kan jeg velge prosenttrekk i stedet for tabelltrekk?', a: 'Ja, det kan du velge når du endrer skattekortet hos Skatteetaten. Får du forslag om tabelltrekk, kan du krysse av for at du ønsker prosenttrekk.' },
    { q: 'Hvorfor fikk jeg prosentkort da jeg endret skattekortet?', a: 'Et tabellkort blir alltid gjort om til prosentkort hvis du endrer det etter utgangen av mai. Endrer du det før, får du et nytt tabellkort.' },
    { q: 'Er tabelltrekk-kalkulatoren lik Skatteetatens tabeller?', a: 'Ja. Beregningen er kontrollert mot Skatteetatens offisielle trekktabeller for 2026 og mot Skatteetatens trekkrutine for 2026 og 2027, for alle trekkperioder. Lønnsslippen kan likevel vise et annet trekk hvis arbeidsgiveren bruker et annet trekkgrunnlag eller prosenten på skattekortet.' },
    { q: 'Hva betyr «fradrag hensyntatt i tabellen»?', a: `Det er fradraget som allerede er regnet inn i tabellen, i tillegg til minstefradrag og personfradrag. Tabell 8100 har ${kr(100000)} i fradrag hensyntatt, og tabell 8000 har 0 kr.` },
    { q: 'Hvilket tabelltrekk skal jeg ha?', a: 'Det bestemmer Skatteetaten ut fra opplysningene i skattekortet ditt. Har du flere fradrag, får du en høyere tabell i 8000-serien. Stemmer ikke inntekt eller fradrag, endrer du skattekortet hos Skatteetaten og får et nytt tabellnummer eller prosentkort.' },
    { q: `Hvor mye trekkes i desember ${RATES.year}?`, a: `I desember trekkes det halv skatt med tabelltrekk. Med ${kr(50000)} i lønn og tabell 8000 blir trekket ${kr(des.trekk / 2)} i stedet for ${kr(des.trekk)}.` },
    { q: 'Kan jeg bruke tabell 7100 i 2026?', a: 'Nei. 7100-tabellene ble brukt fra 2020 til 2024. Fra 2025 er standardtabellene 8000–8400 og tilleggstabellene 9010–9400. Bruk tabellnummeret på skattekortet for 2026.' },
    { q: 'Hvorfor er trekket ulikt fra måned til måned?', a: 'Overtid, bonus, etterbetaling og naturalytelser øker trekkgrunnlaget, og tabelltrekket øker med inntekten. I desember og i én måned om sommeren er trekket lavere på grunn av trekkfritaket.' },
    { q: 'Hvor mye trekkes med tabell 8070?', a: `Tabell 8070 har ${kr(70000)} i fradrag. I 2026 er trekket ${kr(t8070[0])} i måneden med ${kr(40000)} i lønn, ${kr(t8070[1])} med ${kr(50000)} og ${kr(t8070[2])} med ${kr(60000)}. Trekket for alle tabeller fra 8000 til 8400 står i oversikten over.` },
    { q: 'Hvor mye skatt trekkes uten skattekort?', a: 'Uten skattekort skal arbeidsgiveren trekke 50 prosent skatt av lønnen. Da gjelder heller ikke trekkfritaket om sommeren og før jul.' },
  ],

  sources: [
    { name: 'Skatteetaten: Tabell- eller prosenttrekk i skattekortet', url: KILDE_TREKK },
    { name: 'Skatteetaten: Oversikt over tabelltrinnene for trekktabeller', url: KILDE_TRINN },
    { name: 'Skatteetaten: Slik trekker du riktig skatt', url: KILDE_GUIDE },
    { name: 'Skatteetaten: Foreta forskuddstrekk', url: KILDE_FORSKUDD },
  ],

  related: [
    { name: 'Trinnskatt kalkulator', text: 'Se hvor mye trinnskatt du betaler på hvert trinn.', url: `${site}/trinnskattekalkulator/` },
    { name: 'Skattefradrag kalkulator', text: 'Få oversikt over fradrag som kan senke skatten.', url: `${site}/skattefradragskalkulator/` },
    { name: 'Marginalskatt kalkulator', text: 'Se hvor mye skatt du betaler av den neste kronen.', url: `${site}/marginalskatt-kalkulator/` },
    { name: 'Rentefradrag kalkulator', text: 'Beregn hva rentene på lånet gir i fradrag.', url: `${site}/rentefradrag-kalkulator/` },
    { name: 'Brutto vs netto', text: 'Se forskjellen på lønn før og etter skatt.', url: `${site}/brutto-vs-netto/` },
    { name: 'Skattekalkulator for pensjonister', text: 'Beregn skatt på pensjon og andre inntekter.', url: `${site}/skattekalkulator-pensjonist/` },
  ],
};

export default page;

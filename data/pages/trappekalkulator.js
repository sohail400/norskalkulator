// All content of https://norskalkulator.com/trappekalkulator/ (rewritten at the owner's request 2026-12-15),
// rendered by components/ToolPage.jsx. Measurements are calculated with lib/trapp.js, the same functions as the
// calculator, never typed in. Rules are from DiBK's guidance to TEK17 § 12-14 and § 12-15 (checked 2026-12-15).
// tests/trapp.mjs checks the maths; tests/trapp-page.mjs checks every number on the built page.
import { beregn, farrestTrinn, KRAV, OPPTRINN_MAKS, OPPTRINN_620 } from '../../lib/trapp.js';

const site = 'https://norskalkulator.com';
const DIBK_TRAPP = 'https://www.dibk.no/regelverk/byggteknisk-forskrift-tek17/12/iii/12-14';
const DIBK_REKKVERK = 'https://www.dibk.no/regelverk/byggteknisk-forskrift-tek17/12/iii/12-15';
const LOVDATA = 'https://lovdata.no/dokument/SF/forskrift/2017-06-19-840';

const tall = (v) => (Math.round(v * 10) / 10).toLocaleString('nb-NO', { maximumFractionDigits: 1 }).replace(/[\s ]/g, ' ');
const mm = (v) => `${tall(v)} mm`;
const m = (v) => `${String(v / 1000).replace('.', ',')} m`;
const grad = (v) => `${v.toFixed(1).replace('.', ',')}°`;
const trapp = (h, n = farrestTrinn(h)) => beregn({ hoyde: h, antall: n });

const ex = trapp(2700); // 15 opptrinn, 180 mm, 260 mm
const ex14 = trapp(2700, 14); // fails the formula
const ex16 = trapp(2700, 16);
const tre = trapp(3000);
const hoyder = [2400, 2500, 2600, 2700, 2800, 2900, 3000, 3200];
const lengdeEx = 3500;
const medLengde = beregn({ hoyde: 2700, antall: 15, lengde: lengdeEx });
const lTrapp = beregn({ hoyde: 2700, antall: 15, type: 'l' });
const b = KRAV.bruk;
const iMin = (o) => Math.max(KRAV.inntrinnMin, KRAV.formel - KRAV.formelTol - 2 * o);
const iMaks = (o) => KRAV.formel + KRAV.formelTol - 2 * o;

const page = {
  slug: 'trappekalkulator',
  published: '2025-12-30T17:25:41+01:00',
  updated: '2026-12-15T18:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Trappekalkulator: trappeformel, trinn og mål etter TEK17',
  description: `Regn ut antall trinn, opptrinn og inntrinn med trappeformelen 2 × opptrinn + inntrinn = 620 mm. ${m(2700)} gir ${ex.n} trinn på ${mm(ex.o)}. Med krav fra TEK17.`,
  h1: 'Trappekalkulator – trappeformel etter TEK17',
  breadcrumb: 'Trappekalkulator',
  category: { name: 'Hus & Hjem', url: `${site}/kategori/hus-hjem/` },
  shortAnswer: `Trappeformelen er 2 × opptrinn + inntrinn = 620 mm ± 20 mm. Med ${mm(2700)} etasjehøyde gir ${ex.n} opptrinn på ${mm(ex.o)} et inntrinn på ${mm(ex.i)}, og trappen blir ${mm(ex.lengde)} lang. Skriv inn høyden din under for å finne antall trinn, inntrinn og lengde, og se om trappen oppfyller kravene i TEK17.`,
  calculator: {
    file: 'trapp', // data/calculators/trapp.{html,css,ui.js}
    math: 'lib/trapp.js',
    name: 'Trappekalkulator',
    description: 'Beregner antall trinn, opptrinn, inntrinn, trappelengde og stigningsvinkel med trappeformelen, for rett trapp, L-trapp og U-trapp, og sjekker kravene i TEK17.',
    category: 'UtilitiesApplication',
  },

  sections: [
    {
      h2: 'Trappeformelen',
      html: `<p>Trappeformelen sier at to opptrinn pluss ett inntrinn skal være 620 mm, med 20 mm slingringsmonn hver vei. Summen skal altså ligge mellom 600 og 640 mm. Direktoratet for byggkvalitet (DiBK) oppgir formelen som preakseptert ytelse i veiledningen til TEK17 § 12-14, og den måles langs ganglinjen.</p>
<p><strong>2 × opptrinn + inntrinn = 620 mm ± 20 mm</strong></p>
<ul>
<li><strong>Opptrinn</strong> er høyden på hvert trinn, fra overkant av ett trinn til overkant av det neste.</li>
<li><strong>Inntrinn</strong> er dybden du setter foten på, målt fra forkant til forkant av trinnene.</li>
</ul>
<p>Eksempel: Med opptrinn på ${mm(ex.o)} blir inntrinnet 620 − 2 × ${tall(ex.o)} = ${mm(ex.i)}. Med slingringsmonnet kan inntrinnet være fra ${mm(iMin(ex.o))} til ${mm(iMaks(ex.o))}, fordi inntrinnet aldri kan være under ${mm(KRAV.inntrinnMin)}.</p>`,
    },
    {
      h2: 'Slik regner du ut en trapp',
      html: `<ol>
<li><strong>Mål etasjehøyden</strong> fra ferdig gulv nede til ferdig gulv oppe.</li>
<li><strong>Finn antall opptrinn:</strong> del høyden på et opptrinn du ønsker, og rund opp. Alle opptrinn skal være like høye.</li>
<li><strong>Regn ut opptrinnet:</strong> etasjehøyden delt på antall opptrinn.</li>
<li><strong>Regn ut inntrinnet:</strong> 620 − 2 × opptrinn. Det må være minst ${mm(KRAV.inntrinnMin)}.</li>
<li><strong>Antall inntrinn</strong> er ett mindre enn antall opptrinn, fordi gulvet oppe er det siste trinnet.</li>
<li><strong>Trappelengden</strong> er antall inntrinn ganger inntrinnet.</li>
</ol>
<p><strong>Eksempel med ${mm(2700)}:</strong> ${mm(2700)} ÷ ${ex.n} = ${mm(ex.o)} i opptrinn. Inntrinnet blir 620 − ${tall(2 * ex.o)} = ${mm(ex.i)}. ${ex.tTot} inntrinn × ${mm(ex.i)} gir ${mm(ex.lengde)} i lengde, og stigningsvinkelen blir ${grad(ex.vinkel)}.</p>
<p>Med ${ex14.n} opptrinn blir opptrinnet ${mm(ex14.o)} og inntrinnet bare ${mm(ex14.i)}. Det er under minstekravet, så ${ex.n} er det laveste antallet som går. Med ${ex16.n} opptrinn blir trappen slakere (${mm(ex16.o)} og ${mm(ex16.i)}), men også lengre: ${mm(ex16.lengde)}.</p>`,
    },
    {
      h2: 'Antall trinn for vanlige etasjehøyder',
      html: `<p>Tabellen viser det laveste antallet opptrinn som følger trappeformelen med 620 mm og et inntrinn på minst ${mm(KRAV.inntrinnMin)}. Det gir den korteste trappen. Vil du ha en slakere trapp, velger du flere trinn i tabellen «Sammenlign antall trinn» i kalkulatoren.</p>`,
      table: {
        caption: 'Rett trapp der gulvet oppe er siste trinn',
        head: ['Etasjehøyde', 'Opptrinn', 'Opptrinn (mm)', 'Inntrinn (mm)', 'Lengde (mm)', 'Vinkel'],
        rows: hoyder.map((h) => { const r = trapp(h); return [mm(h), String(r.n), tall(r.o), tall(r.i), tall(Math.round(r.lengde)), grad(r.vinkel)]; }),
      },
    },
    {
      h2: 'Krav til trapper i TEK17',
      html: `<p>Kravene står i byggteknisk forskrift (TEK17) § 12-14 om trapper og § 12-15 om rekkverk. DiBKs veiledning forklarer hvordan de kan oppfylles. Dette er de viktigste målene:</p>
<ul>
<li><strong>Jevn stigning:</strong> alle opptrinn i trappen skal ha samme høyde.</li>
<li><strong>Inntrinn:</strong> minst ${m(KRAV.inntrinnMin)} i ganglinjen. Trapper med rette løp skal ha like dype inntrinn.</li>
<li><strong>Bredde og fri høyde:</strong> inne i en boenhet minst ${m(b.bolig.bredde)} bred og ${m(b.bolig.hoyde)} fri høyde. Andre trapper med rette løp minst ${m(b.annen.bredde)} og ${m(b.annen.hoyde)}. Hovedtrapp for mer enn én boenhet minst ${m(b.felles.bredde)} bred.</li>
<li><strong>Trapper uten rette løp</strong>, som svingte trapper, skal være minst ${m(KRAV.svingtBredde)} bredere.</li>
<li><strong>Repos</strong> kreves ved høydeforskjeller på mer enn ${m(KRAV.reposOver)}. Reposet bør være minst like dypt som trappeløpet er bredt.</li>
<li><strong>Håndløper</strong> på begge sider. Minst én skal ha overkant mellom ${m(KRAV.hoandloperMin)} og ${m(KRAV.hoandloperMaks)} over trinnet.</li>
<li><strong>Rekkverk</strong> i trapper skal være minst ${m(KRAV.rekkverk)} høyt. Åpninger i rekkverket kan være maksimum ${m(KRAV.apning)}.</li>
<li><strong>Sklisikker overflate</strong> og god belysning.</li>
</ul>
<p>TEK17 har ingen fast grense for hvor høyt et opptrinn kan være. Men med et inntrinn på ${mm(KRAV.inntrinnMin)} kan opptrinnet være høyst ${mm(OPPTRINN_MAKS)} for å holde seg innenfor trappeformelen, og høyst ${mm(OPPTRINN_620)} hvis summen skal bli nøyaktig 620 mm.</p>
<p>Trapper, leidere og stiger som bare brukes til driften av bygget, til areal som ikke er måleverdig, er unntatt fra flere av kravene.</p>`,
    },
    {
      h2: 'L-trapp og U-trapp med repos',
      html: `<p>En L-trapp svinger 90 grader og en U-trapp snur 180 grader på et repos. Kalkulatoren deler opptrinnene jevnt på de to løpene, eller slik du velger under «Flere valg». Reposet blir like dypt som trappen er bred.</p>
<p>Eksempel: En L-trapp med ${mm(2700)} høyde og ${lTrapp.n} opptrinn får ${lTrapp.n1} opptrinn før reposet og ${lTrapp.n2} etter. Med ${mm(lTrapp.bredde)} bredde tar trappen ${mm(lTrapp.fotavtrykk[0])} × ${mm(lTrapp.fotavtrykk[1])} i gulvflate.</p>
<p>Svingte trapper med vinklede trinn og spindeltrapper regner kalkulatoren ikke på. De har egne regler for inntrinn i ganglinjen, og skal være minst ${m(KRAV.svingtBredde)} bredere enn en rett trapp. Slike trapper bør dimensjoneres av en fagperson.</p>`,
    },
    {
      h2: 'Har du begrenset plass?',
      html: `<p>Slå på «Begrenset plass i lengden» og skriv inn lengden du har. Da finner kalkulatoren antallet trinn som gir en trappeformel nærmest 620 mm, med inntrinn på minst ${mm(KRAV.inntrinnMin)}.</p>
<p>Eksempel: Med ${mm(2700)} høyde og ${mm(lengdeEx)} lengde gir ${medLengde.n} opptrinn et opptrinn på ${mm(medLengde.o)} og et inntrinn på ${mm(medLengde.i)}. Summen blir ${mm(medLengde.sum)}, som er innenfor kravet. Finnes det ikke noe antall trinn som passer, er plassen for kort for en rett trapp. Da kan en L-trapp eller U-trapp være et alternativ.</p>`,
    },
    {
      h2: 'Slik tar du mål til trappen',
      html: `<ul>
<li><strong>Mål fra ferdig gulv til ferdig gulv.</strong> Skal det legges nytt gulv, parkett eller flis, må tykkelsen tas med. Ellers blir første eller siste trinn feil.</li>
<li><strong>Mål lengden</strong> på gulvet der trappen skal stå, fra startpunktet til åpningen eller veggen.</li>
<li><strong>Sjekk fri høyde</strong> over trappen: minst ${m(b.bolig.hoyde)} inne i en boenhet.</li>
<li><strong>Mål åpningen</strong> i etasjeskillet hvis trappen går gjennom gulvet.</li>
</ul>`,
    },
    {
      h2: 'Vanlige feil',
      html: `<ul>
<li><strong>Ulikt opptrinn øverst eller nederst.</strong> Skjer ofte når gulvtykkelsen ikke er tatt med. Alle opptrinn skal være like.</li>
<li><strong>For lite inntrinn.</strong> En kort trapp med få trinn blir fort for bratt. Inntrinnet må være minst ${mm(KRAV.inntrinnMin)}.</li>
<li><strong>Glemt repos.</strong> Er høyden over ${m(KRAV.reposOver)}, må trappen deles med et repos.</li>
<li><strong>For lav fri høyde</strong> under bjelker eller etasjeskillet over trappen.</li>
</ul>
<p>Trappeformelen gjelder både inne og ute. Trapper i uteområder som ikke er bygget sammen med huset, omfattes av kravene til uteareal i TEK17 § 8-9 i stedet for § 12-14.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om trapper',
  faqs: [
    { q: 'Hva er trappeformelen?', a: `Trappeformelen er 2 × opptrinn + inntrinn = 620 mm ± 20 mm, målt langs ganglinjen. Summen skal ligge mellom 600 og 640 mm. DiBK oppgir den som preakseptert ytelse i veiledningen til TEK17 § 12-14.` },
    { q: 'Hva er forskjellen på opptrinn og inntrinn?', a: 'Opptrinn er høyden på hvert trinn. Inntrinn er dybden du setter foten på, målt fra forkant til forkant av trinnene.' },
    { q: 'Hvor høyt kan et opptrinn være?', a: `TEK17 har ingen fast grense. Med inntrinn på minst ${mm(KRAV.inntrinnMin)} kan opptrinnet være høyst ${mm(OPPTRINN_MAKS)} for å oppfylle trappeformelen. Alle opptrinn i trappen skal være like høye.` },
    { q: 'Hvor dypt må et inntrinn være?', a: `Minst ${m(KRAV.inntrinnMin)} i ganglinjen, etter TEK17 § 12-14. I en trapp med rette løp skal alle inntrinn være like dype.` },
    { q: `Hvor mange trinn trenger jeg for ${m(2700)} høyde?`, a: `Minst ${ex.n} opptrinn. Da blir opptrinnet ${mm(ex.o)}, inntrinnet ${mm(ex.i)} og trappen ${mm(ex.lengde)} lang.` },
    { q: `Hvor mange trinn trenger jeg for ${m(3000)} høyde?`, a: `Minst ${tre.n} opptrinn. Da blir opptrinnet ${mm(tre.o)}, inntrinnet ${mm(tre.i)} og trappen ${mm(tre.lengde)} lang.` },
    { q: 'Hvor bred må en trapp i en bolig være?', a: `Inne i en boenhet minst ${m(b.bolig.bredde)}, med ${m(b.bolig.hoyde)} fri høyde. Andre trapper med rette løp skal være minst ${m(b.annen.bredde)} brede, og trapper uten rette løp ${m(KRAV.svingtBredde)} bredere.` },
    { q: 'Når må trappen ha repos?', a: `Ved høydeforskjeller på mer enn ${m(KRAV.reposOver)}. Da må trappen deles i to løp med et repos mellom.` },
    { q: 'Hvor høyt skal rekkverket i en trapp være?', a: `Minst ${m(KRAV.rekkverk)} over trinnet, etter TEK17 § 12-15. Håndløperen skal ha overkant mellom ${m(KRAV.hoandloperMin)} og ${m(KRAV.hoandloperMaks)}, og trappen skal ha håndløper på begge sider.` },
    { q: 'Hvordan regner jeg ut stigningsvinkelen?', a: `Vinkelen er arctan(opptrinn ÷ inntrinn). Med ${mm(ex.o)} og ${mm(ex.i)} blir den ${grad(ex.vinkel)}. Kalkulatoren regner den ut for deg.` },
  ],

  sources: [
    { name: 'DiBK: Veiledning til TEK17 § 12-14 Trapp', url: DIBK_TRAPP },
    { name: 'DiBK: Veiledning til TEK17 § 12-15 Utforming av rekkverk', url: DIBK_REKKVERK },
    { name: 'Lovdata: Byggteknisk forskrift (TEK17)', url: LOVDATA },
  ],

  related: [
    { name: 'Takvinkel kalkulator', text: 'Regn ut vinkel og takfall med samme trigonometri som trappen.', url: `${site}/takvinkel-kalkulator/` },
    { name: 'Terrassebord kalkulator', text: 'Beregn terrassebord til terrassen trappen går opp til.', url: `${site}/terrassebordkalkulator/` },
    { name: 'Tømmermannskledning kalkulator', text: 'Beregn kledning når trappen skal kles inn.', url: `${site}/tommermannskledning-kalkulator/` },
    { name: 'H-bjelke kalkulator', text: 'Finn dimensjon og vekt på bjelker til trappeåpningen.', url: `${site}/h-bjelke-kalkulator/` },
    { name: 'Pytagoras kalkulator', text: 'Regn ut skrå lengder, som vangen i en trapp.', url: `${site}/pytagoras-kalkulator/` },
    { name: 'Areal kalkulator', text: 'Regn ut gulvflaten trappen tar.', url: `${site}/areal-kalkulator/` },
  ],
};

export default page;

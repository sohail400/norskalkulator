// All content of https://norskalkulator.com/laneevne-kalkulator/ (new page, owner's request 2026-12-21), rendered by
// components/ToolPage.jsx. Every amount is calculated with lib/laneevne.js (same code as the calculator).
// Sources checked 2026-12-21: utlånsforskriften (Lovdata), SIFOs referansebudsjett 2026 (OsloMet), Skatteetaten 2026.
// New year: update SIFO and SKATT in lib/laneevne.js, the years in the texts below and `updated`.
import { REGLER, SIFO, SKATT, beregn, livsopphold, skatt, terminbelop } from '../../lib/laneevne.js';

const site = 'https://norskalkulator.com';
const LOVDATA = 'https://lovdata.no/dokument/SF/forskrift/2020-12-09-2648';
const SIFO_URL = 'https://www.oslomet.no/om/sifo/referansebudsjettet';
const SKE = 'https://www.skatteetaten.no/satser/';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const pst = (v) => `${(Math.round(v * 100) / 100).toLocaleString('nb-NO')} %`;
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;

const { stress, minRente, gjeldsgrad, belaning } = REGLER;
const ekPst = 100 - belaning;
const rente = 5;
const stressRente = Math.max(rente + stress, minRente);

// Example 1: one applicant, 650 000 kr, 300 000 kr egenkapital, 3 000 kr boutgifter
const e1In = { inntekter: [650000], egenkapital: 300000, boutgifter: 3000, rente, aar: 30 };
const e1 = beregn(e1In);
const e1Mer = beregn({ ...e1In, egenkapital: 1000000 });
// Example 2: couple 600 000 + 550 000, two children (3 and 8 years), petrol car, 500 000 kr egenkapital, 4 000 kr boutgifter
const e2 = beregn({ inntekter: [600000, 550000], egenkapital: 500000, boutgifter: 4000, barn: { b0: 1, b6: 1 }, bil: 'bensin', rente, aar: 30 });

const liv1 = livsopphold(1), liv2 = livsopphold(2), liv4 = livsopphold(2, { b0: 1, b6: 1 }), liv4bil = livsopphold(2, { b0: 1, b6: 1 }, 'bensin');
const termin1m = terminbelop(1000000, rente, 30), termin1mStress = terminbelop(1000000, stressRente, 30);
const skatt650 = skatt(650000);

const NAVN = { gjeld: `${gjeldsgrad} ganger inntekten`, egenkapital: 'egenkapitalen', betjening: 'betjeningsevnen' };

const page = {
  slug: 'laneevne-kalkulator',
  published: '2026-12-21T09:00:00+01:00',
  updated: '2026-12-21T09:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Låneevne kalkulator 2026 – hvor mye kan jeg låne?',
  description: `Se hvor mye du kan låne til bolig: ${gjeldsgrad} × inntekt, ${ekPst} % egenkapital og stresstest med ${minRente} % rente, med SIFOs budsjett for 2026.`,
  h1: 'Låneevne kalkulator',
  breadcrumb: 'Låneevne kalkulator',
  category: { name: 'Lån og kreditt', url: `${site}/kategori/lan-kreditt/` },
  shortAnswer: `Banken kan låne deg høyst ${gjeldsgrad} ganger brutto årsinntekt, og du må ha minst ${ekPst} % egenkapital. I tillegg må du tåle ${stress} prosentpoeng høyere rente, og minst ${minRente} %, etter skatt og vanlige levekostnader. Med ${kr(650000)} i inntekt og ${kr(300000)} i egenkapital kan du låne omtrent ${kr(e1.lan)} og kjøpe bolig for ${kr(e1.boligpris)}.`,
  calculator: {
    file: 'laneevne', // data/calculators/laneevne.{html,css,ui.js}
    math: 'lib/laneevne.js',
    name: 'Låneevne kalkulator',
    description: 'Regner ut hvor mye du kan låne til bolig etter utlånsforskriften: gjeldsgrad, egenkapitalkrav og betjeningsevne med stresstest og SIFOs referansebudsjett.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Tre krav bestemmer hvor mye du kan låne',
      html: `<p>Bankene må følge utlånsforskriften når de gir boliglån. Kalkulatoren regner ut hvor mye du kan låne etter hvert av de tre kravene. Det laveste beløpet er låneevnen din.</p>
<ul>
<li><strong>Gjeldsgrad:</strong> samlet gjeld kan være høyst ${gjeldsgrad} ganger brutto årsinntekt (§ 6). Studielån, billån og kredittkort regnes med. Har du ${kr(650000)} i inntekt og ingen annen gjeld, er grensen ${kr(5 * 650000)}.</li>
<li><strong>Egenkapital:</strong> lånet kan være høyst ${belaning} % av boligens verdi (§ 7). Du må altså ha minst ${ekPst} % selv. Med ${kr(300000)} i egenkapital kan du låne opptil ${kr(e1.grenser.egenkapital)}.</li>
<li><strong>Betjeningsevne:</strong> du må ha nok til «normale utgifter til livsopphold» om renten stiger ${stress} prosentpoeng, og banken skal uansett regne med minst ${minRente} % rente (§ 5). Med ${pst(rente)} rente blir stresstesten ${pst(stressRente)}.</li>
</ul>`,
    },
    {
      h2: 'Eksempel: én søker med 650 000 kr i inntekt',
      html: `<p>Ola tjener ${kr(650000)} i året og har ${kr(300000)} i egenkapital. Han har ingen annen gjeld, ingen bil og regner med ${kr(3000)} i måneden til strøm, forsikring og kommunale avgifter. Renten er ${pst(rente)} og lånet går over 30 år.</p>`,
      table: {
        caption: `Låneevne for ${kr(650000)} i inntekt og ${kr(300000)} i egenkapital`,
        head: ['Krav', 'Største lån'],
        rows: [
          [`${gjeldsgrad} × inntekt`, kr(e1.grenser.gjeld)],
          [`${ekPst} % egenkapital`, kr(e1.grenser.egenkapital)],
          [`Betjeningsevne (${pst(stressRente)})`, kr(e1.grenser.betjening)],
          ['Låneevne (laveste)', kr(e1.lan)],
        ],
      },
      after: `<p>Her er det ${NAVN[e1.begrenses]} som setter grensen. Ola kan låne ${kr(e1.lan)} og kjøpe bolig for opptil ${kr(e1.boligpris)}. Terminbeløpet blir ${kr(e1.terminMnd)} i måneden. Hadde han hatt ${kr(1000000)} i egenkapital, ville grensen vært ${NAVN[e1Mer.begrenses]}, og han kunne lånt ${kr(e1Mer.lan)}.</p>
<p>Utbetalt lønn er ${kr(e1.nettoMnd)} i måneden etter ${kr(skatt650)} i skatt i året. SIFOs budsjett for én voksen er ${kr(liv1.total)} i måneden.</p>`,
    },
    {
      h2: 'Eksempel: par med to barn',
      html: `<p>Kari og Per tjener ${kr(600000)} og ${kr(550000)}. De har to barn på 3 og 8 år, en bensinbil og ${kr(500000)} i egenkapital, og regner med ${kr(4000)} i boutgifter. Samlet gjeld kan være ${kr(e2.grenser.gjeld)}, og egenkapitalen holder til et lån på ${kr(e2.grenser.egenkapital)}.</p>
<p>SIFO regner ${kr(e2.liv.total)} i måneden til livsopphold for familien. Etter skatt, livsopphold og boutgifter tåler de et lån på ${kr(e2.grenser.betjening)} med ${pst(stressRente)} rente. Låneevnen er ${kr(e2.lan)}, og det er ${NAVN[e2.begrenses]} som avgjør. Med egenkapitalen kan de kjøpe bolig for ${kr(e2.boligpris)}.</p>`,
    },
    {
      h2: `SIFOs referansebudsjett ${SIFO.aar}`,
      html: `<p>Bankene bruker ofte SIFOs referansebudsjett for å anslå hva det koster å leve. Budsjettet dekker mat, klær, hygiene, fritid, reiser, dagligvarer og møbler, men ikke bolig, strøm og barnehage. Derfor bør du legge inn boutgiftene selv.</p>`,
      table: {
        caption: `Livsopphold per måned etter SIFOs referansebudsjett ${SIFO.aar} (voksne 25–50 år)`,
        head: ['Husholdning', 'Per måned'],
        rows: [
          ['Én voksen', kr(liv1.total)],
          ['To voksne', kr(liv2.total)],
          ['To voksne og to barn (3 og 8 år)', kr(liv4.total)],
          ['Samme familie med bensinbil', kr(liv4bil.total)],
        ],
      },
      after: `<p>For voksne bruker kalkulatoren snittet av kvinne og mann på 25–50 år. Barn regnes som 3, 8 og 15 år i de tre aldersgruppene. Bil koster ${kr(SIFO.bil.el[0])} (elbil) eller ${kr(SIFO.bil.bensin[0])} (bensinbil) i måneden for 1–4 personer. Bankene kan bruke egne satser, som ofte er høyere.</p>`,
    },
    {
      h2: 'Hva betyr stresstesten?',
      html: `<p>Stresstesten sjekker at du klarer lånet om renten stiger. Banken legger ${stress} prosentpoeng til renten du får, men bruker aldri mindre enn ${minRente} %. Et lån på ${kr(1000000)} over 30 år koster ${kr(termin1m)} i måneden med ${pst(rente)} rente, og ${kr(termin1mStress)} med ${pst(stressRente)}.</p>
<p>Renteøkningen gjelder all gjeld, også studielån og billån. Kredittkort og andre rammekreditter regnes som fullt brukt. Har du mye annen gjeld, går låneevnen ned både etter gjeldsgraden og etter stresstesten.</p>`,
    },
    {
      h2: 'Slik regner kalkulatoren',
      html: `<ol>
<li>Skatt for hver søker etter Skatteetatens satser for ${SKATT.aar}: minstefradrag ${pst(SKATT.minstefradrag * 100)} (høyst ${kr(SKATT.minstefradragMaks)}), personfradrag ${kr(SKATT.personfradrag)}, ${pst(SKATT.alminnelig * 100)} skatt på alminnelig inntekt, trygdeavgift ${pst(SKATT.trygdeavgift * 100)} og trinnskatt. Rentefradrag er ikke med.</li>
<li>Utbetalt lønn per måned minus livsopphold (SIFO), boutgifter, betaling på annen gjeld og ${stress} prosentpoeng rente på den andre gjelden.</li>
<li>Det som er igjen, er det største terminbeløpet du kan ha. Det gjøres om til lån med stresstestrenten og nedbetalingstiden du velger.</li>
<li>Låneevnen er det laveste av dette lånet, ${gjeldsgrad} ganger inntekten minus annen gjeld, og ${belaning / ekPst} ganger egenkapitalen (lånet er da ${belaning} % av boligprisen).</li>
</ol>
<p>Husk at egenkapitalen også skal dekke omkostninger, for eksempel 2,5 % dokumentavgift når du kjøper en selveierbolig. Se ${a('egenkapital-kalkulator', 'egenkapitalkalkulatoren')} og ${a('belaningsgrad-kalkulator', 'belåningsgradkalkulatoren')}.</p>`,
    },
    {
      h2: 'Kan banken gi mer enn kravene?',
      html: `<p>Ja, i noen tilfeller. Hvert kvartal kan en bank gi inntil 10 % av boliglånene sine utenfor ett eller flere av kravene. I Oslo er grensen 8 % eller 15 millioner kroner (§ 12). Banken kan også si nei selv om du er innenfor kravene. Kalkulatoren gir derfor et anslag, ikke et lånetilsagn.</p>
<p>Unge kjøpere med lav egenkapital kan søke om ${a('startlan-kalkulator', 'startlån')} fra kommunen. Med kausjon eller pant i en annen bolig kan du låne mer enn egenkapitalen alene tillater (§ 8).</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om låneevne',
  faqs: [
    { q: 'Hvor mye kan jeg låne til bolig?', a: `Høyst ${gjeldsgrad} ganger brutto årsinntekt minus annen gjeld, og høyst ${belaning} % av boligprisen. Du må også tåle ${stress} prosentpoeng høyere rente, minst ${minRente} %, etter skatt og levekostnader.` },
    { q: `Hvor mye kan jeg låne med ${kr(650000)} i inntekt?`, a: `Etter gjeldsgraden kan du låne opptil ${kr(5 * 650000)} hvis du ikke har annen gjeld. Med ${kr(300000)} i egenkapital blir grensen ${kr(e1.lan)}, fordi lånet høyst kan være ${belaning} % av boligprisen.` },
    { q: 'Hvor mye egenkapital trenger jeg?', a: `Minst ${ekPst} % av kjøpesummen. For en bolig til ${kr(4000000)} er det ${kr(400000)}, pluss omkostninger som dokumentavgift.` },
    { q: 'Hva er stresstesten for boliglån?', a: `Banken sjekker at du har nok til livsopphold om renten stiger ${stress} prosentpoeng, og regner uansett med minst ${minRente} % rente. Det står i § 5 i utlånsforskriften.` },
    { q: 'Teller studielån med i gjeldsgraden?', a: `Ja. Gjeldsgraden gjelder samlet gjeld, og kalkulatoren trekker annen gjeld fra grensen på ${gjeldsgrad} ganger inntekten.` },
    { q: 'Hva er SIFOs referansebudsjett?', a: `Et budsjett fra forbruksforskningsinstituttet SIFO ved OsloMet for vanlige levekostnader. For én voksen er det ${kr(liv1.total)} i måneden i ${SIFO.aar}, uten bolig og strøm.` },
  ],

  sources: [
    { name: 'Lovdata: Forskrift om finansforetakenes utlånspraksis (utlånsforskriften)', url: LOVDATA },
    { name: `OsloMet SIFO: Referansebudsjett for forbruksutgifter ${SIFO.aar}`, url: SIFO_URL },
    { name: `Skatteetaten: Satser ${SKATT.aar}`, url: SKE },
  ],

  next: ['egenkapital-kalkulator', 'lanekalkulator-2026', 'belaningsgrad-kalkulator'], // "Neste steg" under the result
  more: ['annuitetslaan-kalkulator', 'serielan-kalkulator', 'startlan-kalkulator', 'refinansiere-kalkulator', 'lanekasse-kalkulator', 'ekstra-nedbetaling-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Egenkapital kalkulator', text: 'Hvor mye egenkapital trenger du?', url: `${site}/egenkapital-kalkulator/` },
    { name: 'Lånekalkulator', text: 'Månedlig betaling og renter.', url: `${site}/lanekalkulator-2026/` },
    { name: 'Belåningsgrad kalkulator', text: 'Sjekk belåningsgraden.', url: `${site}/belaningsgrad-kalkulator/` },
  ],
};

export default page;

// All content of https://norskalkulator.com/betong-kalkulator/ (new page, owner's request 2026-12-19), rendered by
// components/ToolPage.jsx. Every amount in the text is calculated with lib/betong.js, the same code as the calculator.
// Sources checked 2026-12-19: product data sheets for B20 tørrbetong (SOLID Støp B20, FXA tørrbetong B20) in NOBB
// (byggtjeneste.no): yield per 25 kg sack and water per sack. Change `updated` only when the content really changes.
import { beregn, LITER_PER_SEKK, VANN_PER_SEKK } from '../../lib/betong.js';

const site = 'https://norskalkulator.com';
const SOLID = 'https://cdn.byggtjeneste.no/nobb/3c0297d5-4008-4313-9c8c-7e1cfa78af18';
const FXA = 'https://cdn.byggtjeneste.no/nobb/d9be5a4d-98c3-44d2-b9b6-8ebc55993bdd';

const nf = (v, d = 0) => Number(v).toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/\s/g, ' ');
const m3 = (v) => `${nf(v, 2)} m³`;
const b = (x) => beregn({ svinn: 0, ...x });

const plate = b({ form: 'plate', mal: { lengde: 4, bredde: 3, hoyde: 10 } });
const plateSvinn = beregn({ form: 'plate', mal: { lengde: 4, bredde: 3, hoyde: 10 }, svinn: 5 });
const fundament = b({ form: 'fundament', mal: { lengde: 10, bredde: 30, hoyde: 20 } });
const pilarer = b({ form: 'rund', mal: { diameter: 20, hoyde: 100 }, antall: 6 });
const perM3 = b({ form: 'plate', mal: { lengde: 10, bredde: 10, hoyde: 1 } }); // 1 m³

const page = {
  slug: 'betong-kalkulator',
  published: '2026-12-20T00:30:00+01:00',
  updated: '2026-12-20T00:30:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Betong kalkulator – kubikk og antall sekker betong',
  description: 'Regn ut hvor mye betong du trenger til plate, fundament, såle eller søyler: kubikkmeter, antall sekker tørrbetong, vekt, vann og pris.',
  h1: 'Betong kalkulator',
  breadcrumb: 'Betong kalkulator',
  category: { name: 'Hus og hjem', url: `${site}/kategori/hus-hjem/` },
  shortAnswer: `Betongmengden er lengde × bredde × tykkelse. En plate på 4 × 3 meter og 10 cm tykkelse trenger ${m3(plate.m3)} betong, som er ${nf(plate.sekker)} sekker tørrbetong à 25 kg når én sekk gir ${nf(LITER_PER_SEKK, 1)} liter. Én kubikkmeter betong er ${nf(perM3.sekker)} slike sekker, eller ${nf(perM3.kg)} kg tørrbetong. Legg gjerne til litt ekstra for svinn.`,
  calculator: {
    file: 'betong', // data/calculators/betong.{html,css,ui.js}
    math: 'lib/betong.js',
    name: 'Betong kalkulator',
    description: 'Regner ut betongmengde i kubikkmeter og antall sekker tørrbetong for plate, stripefundament, runde søyler og punktfundament.',
    category: 'UtilitiesApplication',
  },

  sections: [
    {
      h2: 'Slik regner du ut hvor mye betong du trenger',
      html: `<p>Regn ut volumet i kubikkmeter (m³). Gjør om alle mål til meter først: 10 cm er 0,10 m.</p>
<ul>
<li><strong>Plate, gulv eller såle:</strong> lengde × bredde × tykkelse. 4 m × 3 m × 0,10 m = ${m3(plate.m3)}.</li>
<li><strong>Stripefundament:</strong> lengde × bredde × høyde. 10 m × 0,30 m × 0,20 m = ${m3(fundament.m3)}.</li>
<li><strong>Rund søyle:</strong> π × radius² × høyde. En søyle med diameter 20 cm og høyde 1 m: 3,14 × 0,10 m × 0,10 m × 1 m = ${m3(pilarer.m3 / 6)}. Seks slike er ${m3(pilarer.m3)}.</li>
</ul>
<p>1 m³ er 1 000 liter. Antall sekker finner du ved å dele antall liter på hvor mange liter én sekk gir, og runde opp.</p>`,
    },
    {
      h2: 'Hvor mange sekker betong går det på en kubikk?',
      html: `<p>Produktdatablad for vanlig tørrbetong B20 oppgir at en sekk på 25 kg gir ca. 12,5–13 liter ferdig betong. Kalkulatoren bruker 12,5 liter, så du ikke kommer til kort. Sjekk sekken du kjøper, og endre tallet under «Svinn, sekk og pris» hvis det står noe annet.</p>`,
      table: {
        caption: 'Sekker tørrbetong (25 kg) per mengde betong',
        head: ['Betong', 'Sekker ved 12,5 l per sekk', 'Sekker ved 13 l per sekk', 'Vekt ved 12,5 l per sekk'],
        rows: [0.05, 0.1, 0.25, 0.5, 1].map((v) => {
          const mal = { lengde: 10, bredde: 10, hoyde: v };
          const a = b({ form: 'plate', mal }), c = b({ form: 'plate', mal, literPerSekk: 13 });
          return [`${nf(v, 2)} m³ (${nf(v * 1000)} liter)`, nf(a.sekker), nf(c.sekker), `${nf(a.kg)} kg`];
        }),
      },
    },
    {
      h2: 'Betong per kvadratmeter ved ulik tykkelse',
      html: `<p>Tabellen viser hvor mye betong og hvor mange sekker du trenger per kvadratmeter plate, uten svinn.</p>`,
      table: {
        caption: 'Betong per m² plate',
        head: ['Tykkelse', 'Liter per m²', 'Sekker per m²'],
        rows: [5, 8, 10, 12, 15, 20].map((t) => { const r = b({ form: 'plate', mal: { lengde: 1, bredde: 1, hoyde: t } }); return [`${t} cm`, nf(r.liter), nf(r.liter / LITER_PER_SEKK, 1)]; }),
      },
      after: `<p>Sekker per m² er ikke rundet opp her. For hele støpen runder kalkulatoren opp til hele sekker.</p>`,
    },
    {
      h2: 'Runde søyler og pilarer',
      html: `<p>Til pilarer under terrasse eller platting brukes ofte forskalingsrør. Slik er mengden per meter høyde:</p>`,
      table: {
        caption: 'Betong i rund søyle, per meter høyde',
        head: ['Diameter', 'Liter per meter', 'Sekker per meter'],
        rows: [15, 20, 25, 30, 40].map((d) => { const r = b({ form: 'rund', mal: { diameter: d, hoyde: 100 } }); return [`${d} cm`, nf(r.liter, 1), nf(r.liter / LITER_PER_SEKK, 1)]; }),
      },
    },
    {
      h2: 'Svinn: hvor mye ekstra bør du kjøpe?',
      html: `<p>Underlaget er sjelden helt jevnt, forskalingen kan bule litt, og noe betong blir igjen i blanderen og trillebåra. Derfor er det lurt å kjøpe litt mer enn volumet tilsier. Kalkulatoren legger til 5 % som standard, men du velger selv. Med 5 % ekstra blir plata på 4 × 3 meter ${m3(plateSvinn.m3)}, eller ${nf(plateSvinn.sekker)} sekker.</p>`,
    },
    {
      h2: 'Vann og blanding',
      html: `<p>Databladene for tørrbetong B20 oppgir ca. ${VANN_PER_SEKK[0]}–${VANN_PER_SEKK[1]} liter vann per 25 kg sekk, avhengig av produkt og hvor fuktig blandingen skal være. Mer vann enn anbefalt gir svakere betong. Følg alltid anvisningen på sekken du bruker.</p>
<p>Til store støper blir det mange sekker å blande. Da kan det være enklere å bestille ferdigblandet betong levert med bil, eller tørrbetong i storsekk på 1 000 kg. Kalkulatoren viser hvor mange storsekker mengden tilsvarer.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om betong',
  faqs: [
    { q: 'Hvor mange sekker betong går det på en kubikk?', a: `Med sekker på 25 kg som gir 12,5 liter hver, går det ${nf(perM3.sekker)} sekker på 1 m³. Gir sekken 13 liter, trenger du ${nf(b({ form: 'plate', mal: { lengde: 10, bredde: 10, hoyde: 1 }, literPerSekk: 13 }).sekker)} sekker.` },
    { q: 'Hvor mye veier en kubikk tørrbetong?', a: `Ved 12,5 liter per 25 kg sekk trenger du ${nf(perM3.kg)} kg tørrbetong for å få 1 m³ ferdig betong.` },
    { q: 'Hvordan regner jeg ut betong til en plate?', a: `Gang lengde med bredde og tykkelse, alt i meter. En plate på 4 × 3 m og 10 cm tykkelse er 4 × 3 × 0,10 = ${m3(plate.m3)}.` },
    { q: 'Hvor mye betong trenger jeg til en pilar?', a: `En rund søyle med diameter 20 cm trenger ${nf(pilarer.liter / 6, 1)} liter per meter høyde, altså ${nf(pilarer.liter / 6 / LITER_PER_SEKK, 1)} sekker. Bruk kalkulatoren med «Rund søyle» og antall pilarer.` },
    { q: 'Hvor mye vann skal i en sekk betong?', a: `Databladene for tørrbetong B20 oppgir ca. ${VANN_PER_SEKK[0]}–${VANN_PER_SEKK[1]} liter per 25 kg sekk. Følg anvisningen på sekken.` },
    { q: 'Hvorfor runder kalkulatoren opp antall sekker?', a: 'Du kan ikke kjøpe en halv sekk, og det er bedre med litt til overs enn å gå tom midt i støpen.' },
  ],

  sources: [
    { name: 'Produktdatablad: SOLID Støp B20 Tørrbetong (NOBB)', url: SOLID },
    { name: 'Produktdatablad: FXA tørrbetong B20 – 25 kg (NOBB)', url: FXA },
  ],

  next: ['kubikk-kalkulator', 'kubikk-til-tonn-kalkulator', 'terrassebordkalkulator'], // "Neste steg" under the result
  more: ['sylindervolumkalkulator', 'garasje-pris-kalkulator', 'trappekalkulator', 'malingskalkulator', 'h-bjelke-kalkulator', 'snoelastkalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Kubikk kalkulator', text: 'Regn ut volum i kubikkmeter.', url: `${site}/kubikk-kalkulator/` },
    { name: 'Kubikk til tonn', text: 'Fra volum til vekt.', url: `${site}/kubikk-til-tonn-kalkulator/` },
    { name: 'Terrassebord kalkulator', text: 'Bord og skruer til terrassen.', url: `${site}/terrassebordkalkulator/` },
  ],
};

export default page;

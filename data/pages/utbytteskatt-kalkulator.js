// All content of https://norskalkulator.com/utbytteskatt-kalkulator/ (new page, owner's request 2026-12-21),
// rendered by components/ToolPage.jsx. Every amount is calculated with lib/utbytte.js (same code as the calculator).
// Sources checked 2026-12-21 (Skatteetaten). New year: lib/utbytte.js, the years below and `updated`.
import { AAR, SATS, OPPJUSTERING, EFFEKTIV, SKJERMINGSRENTE, SISTE_RENTE_AAR, FRITAK_ANDEL, KONSERN_GRENSE, person, selskap } from '../../lib/utbytte.js';

const site = 'https://norskalkulator.com';
const SKJERMINGSRENTE_URL = 'https://www.skatteetaten.no/satser/skjermingsrente-for-aksjer-og-enkeltpersonforetak/';
const FAKTOR_URL = 'https://www.skatteetaten.no/satser/faktor-for-oppjustering-av-eierinntekter/';
const REGLER_URL = 'https://www.skatteetaten.no/person/skatt/hjelp-til-riktig-skatt/aksjer-og-verdipapirer/om/skatteregler-for-gevinsttap-ved-realisasjoner-og-aksjeutbytte/';
const MODELL_URL = 'https://www.skatteetaten.no/person/skatt/hjelp-til-riktig-skatt/aksjer-og-verdipapirer/om/aksjonarmodellen/';
const ASK_URL = 'https://www.skatteetaten.no/person/skatt/hjelp-til-riktig-skatt/aksjer-og-verdipapirer/om/aksjesparekonto-ask/';
const FRITAK_URL = 'https://www.skatteetaten.no/bedrift-og-organisasjon/skatt/skattemelding-naringsdrivende/fradrag/aksjer/aksjer-i-naring-selskapets-aksjer/';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const pst = (v) => `${(Math.round(v * 100) / 100).toLocaleString('nb-NO')} %`;
const tall = (v) => String(v).replace('.', ',');
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;

const rente = SKJERMINGSRENTE[SISTE_RENTE_AAR];
const uten = person({ utbytte: 10000 });
const med = person({ utbytte: 10000, inngang: 100000 });
const lite = person({ utbytte: 2000, inngang: 200000 });
const utland = person({ utbytte: 10000, kildeskatt: 15 });
const as = selskap({ utbytte: 100000 });
const asUt = person({ utbytte: as.netto });

const page = {
  slug: 'utbytteskatt-kalkulator',
  published: '2026-12-21T18:00:00+01:00',
  updated: '2026-12-21T18:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: `Utbytteskatt kalkulator ${AAR} – skatt på aksjeutbytte`,
  description: `Regn ut skatt på utbytte for ${AAR}: ${tall(EFFEKTIV)} % for personer, med skjermingsfradrag, kildeskatt og ASK. Se også skatten når et AS får utbytte.`,
  h1: 'Utbytteskatt kalkulator',
  breadcrumb: 'Utbytteskatt kalkulator',
  category: { name: 'Skatt', url: `${site}/kategori/skatt/` },
  shortAnswer: `Utbytte til personer skattes med ${tall(EFFEKTIV)} % i ${AAR}: ${SATS} % skatt av utbyttet ganget med ${tall(OPPJUSTERING)}. Skjermingsfradraget gjør en del av utbyttet skattefritt. ${kr(10000)} i utbytte gir ${kr(uten.skatt)} i skatt uten skjerming, og ${kr(med.skatt)} hvis aksjene kostet ${kr(100000)}. Et aksjeselskap betaler bare ${pst(FRITAK_ANDEL * SATS / 100)} av utbyttet.`,
  calculator: {
    file: 'utbytte', // data/calculators/utbytte.{html,css,ui.js}
    math: 'lib/utbytte.js',
    name: 'Utbytteskatt kalkulator',
    description: `Regner ut skatt på aksjeutbytte for ${AAR} for privatpersoner (med skjermingsfradrag, kildeskatt og aksjesparekonto) og for aksjeselskap (fritaksmetoden).`,
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: `Skatt på utbytte i ${AAR}`,
      html: `<p>Utbytte du får som person, er alminnelig inntekt med ${SATS} % skatt. Før skatten regnes, ganges utbyttet med en oppjusteringsfaktor. Faktoren er ${tall(OPPJUSTERING)} for ${AAR}, så den effektive skatten blir ${SATS} % × ${tall(OPPJUSTERING)} = ${tall(EFFEKTIV)} %.</p>
<p>Skjermingsfradraget trekkes fra før oppjusteringen. Det er utbytte opp til en risikofri avkastning av det aksjene kostet, og den delen er skattefri.</p>`,
      table: {
        caption: `Skatt på ${kr(10000)} i utbytte, ${AAR}`,
        head: ['', 'Uten skjerming', `Aksjene kostet ${kr(100000)}`],
        rows: [
          ['Utbytte', kr(10000), kr(10000)],
          [`Skjermingsfradrag (${tall(rente)} %)`, kr(uten.fradrag), kr(med.fradrag)],
          ['Skattepliktig', kr(uten.skattepliktig), kr(med.skattepliktig)],
          [`Oppjustert (× ${tall(OPPJUSTERING)})`, kr(uten.oppjustert), kr(med.oppjustert)],
          [`Skatt (${SATS} %)`, kr(uten.skatt), kr(med.skatt)],
          ['Netto utbytte', kr(uten.netto), kr(med.netto)],
        ],
      },
    },
    {
      h2: 'Skjermingsfradrag',
      html: `<p>Skjermingen for et år er inngangsverdien (det aksjene kostet, med kurtasje) pluss ubenyttet skjerming fra tidligere år, ganget med skjermingsrenten. Du får skjerming for aksjer du eier 31. desember. Skjermingsrenten for ${SISTE_RENTE_AAR} er ${tall(rente)} %. Renten for ${AAR} kommer i januar ${AAR + 1}.</p>
<p>Blir skjermingen større enn utbyttet, kan resten brukes mot utbytte eller gevinst på de samme aksjene senere år. Eksempel: aksjer til ${kr(200000)} gir ${kr(lite.skjerming)} i skjerming. Et utbytte på ${kr(2000)} blir skattefritt, og ${kr(lite.nesteUbenyttet)} tas med som ubenyttet skjerming.</p>`,
      table: {
        caption: 'Skjermingsrente for aksjer (Skatteetaten)',
        head: ['År', 'Skjermingsrente'],
        rows: Object.keys(SKJERMINGSRENTE).sort((x, y) => y - x).map((y) => [y, `${tall(SKJERMINGSRENTE[y])} %`]),
      },
    },
    {
      h2: 'Utbytte fra utenlandske aksjer',
      html: `<p>Mange land trekker kildeskatt av utbytte. Ifølge Skatteetaten kan du få kreditfradrag for skatten du har betalt i utlandet, men høyst den norske skatten på det samme utbyttet. Får du ${kr(10000)} fra et land med 15 % kildeskatt og har ingen skjerming, er den norske skatten ${kr(utland.norskSkatt)}. Fradraget er ${kr(utland.kredit)}, så du betaler ${kr(utland.norskSkatt - utland.kredit)} i Norge og ${kr(utland.kilde)} i utlandet.</p>
<p>Har utlandet trukket mer kildeskatt enn skatteavtalen tillater, får du ikke fradrag for det overskytende i Norge. Det må du kreve tilbake fra det andre landet.</p>`,
    },
    {
      h2: 'Utbytte på aksjesparekonto (ASK)',
      html: `<p>Utbytte på aksjer i en aksjesparekonto skattes ikke når det betales ut. Pengene blir stående på kontoen, og du skatter først når du tar ut mer enn du har satt inn. Da regnes skjermingen av innskuddet, ikke av hver aksje.</p>`,
    },
    {
      h2: 'Utbytte til aksjeselskap (fritaksmetoden)',
      html: `<p>Får et aksjeselskap utbytte, er bare ${FRITAK_ANDEL} % av utbyttet skattepliktig. Med ${SATS} % skatt blir det ${pst(FRITAK_ANDEL * SATS / 100)} av utbyttet. Eier selskapet ${KONSERN_GRENSE} % eller mer av selskapet som betaler, er utbyttet skattefritt.</p>
<p>Eksempel: Holdingselskapet ditt får ${kr(100000)} og betaler ${kr(as.skatt)} i skatt. Tar du senere ut de ${kr(as.netto)} til deg selv uten skjerming, blir skatten ${kr(asUt.skatt)}.</p>`,
    },
    {
      h2: 'Slik regner kalkulatoren',
      html: `<ol>
<li>Skjerming = (inngangsverdi + ubenyttet skjerming) × skjermingsrenten. Den og den ubenyttede skjermingen trekkes fra utbyttet.</li>
<li>Resten ganges med ${tall(OPPJUSTERING)} og skattes med ${SATS} %.</li>
<li>Kildeskatt fra utlandet gir kreditfradrag, høyst den norske skatten.</li>
<li>For aksjeselskap: ${FRITAK_ANDEL} % av utbyttet × ${SATS} %, eller 0 ved ${KONSERN_GRENSE} % eierskap.</li>
</ol>
<p>Selger du aksjene, bruk ${a('aksjegevinst-skatt-kalkulator', 'kalkulatoren for aksjegevinst')}. Utbytte og gevinst samlet finner du i ${a('aksje-skatt-kalkulator', 'aksjeskattkalkulatoren')}.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om utbytteskatt',
  faqs: [
    { q: `Hvor mye skatt betaler man på utbytte i ${AAR}?`, a: `${tall(EFFEKTIV)} % av utbyttet over skjermingsfradraget. Det er ${SATS} % skatt etter at utbyttet er ganget med ${tall(OPPJUSTERING)}.` },
    { q: 'Hvordan regner jeg ut utbytteskatt?', a: `Trekk skjermingsfradraget fra utbyttet, gang resten med ${tall(OPPJUSTERING)} og ta ${SATS} % av det. ${kr(10000)} uten skjerming gir ${kr(uten.skatt)}.` },
    { q: 'Hva er skjermingsrenten?', a: `Skjermingsrenten for ${SISTE_RENTE_AAR} er ${tall(rente)} %. Den bestemmer hvor stor del av utbyttet som er skattefritt. Renten for ${AAR} kommer i januar ${AAR + 1}.` },
    { q: 'Må jeg betale skatt på utbytte på aksjesparekonto?', a: 'Ikke når utbyttet betales ut. Du betaler skatt først når du tar ut mer enn du har satt inn på kontoen.' },
    { q: 'Hvor mye skatt betaler et AS på utbytte?', a: `${pst(FRITAK_ANDEL * SATS / 100)} av utbyttet etter fritaksmetoden, og 0 hvis selskapet eier ${KONSERN_GRENSE} % eller mer av selskapet som betaler.` },
    { q: 'Får jeg fradrag for kildeskatt på utenlandsk utbytte?', a: 'Ja, du kan få kreditfradrag for skatt betalt i utlandet, men høyst den norske skatten på det samme utbyttet.' },
  ],

  sources: [
    { name: 'Skatteetaten: Faktor for oppjustering av eierinntekter', url: FAKTOR_URL },
    { name: 'Skatteetaten: Skjermingsrente for aksjer', url: SKJERMINGSRENTE_URL },
    { name: 'Skatteetaten: Skatteregler for gevinst og aksjeutbytte', url: REGLER_URL },
    { name: 'Skatteetaten: Aksjonærmodellen', url: MODELL_URL },
    { name: 'Skatteetaten: Aksjesparekonto (ASK)', url: ASK_URL },
    { name: 'Skatteetaten: Aksjer i næring (fritaksmetoden)', url: FRITAK_URL },
  ],

  next: ['aksje-skatt-kalkulator', 'aksjegevinst-skatt-kalkulator', 'gevinstskatt-kalkulator'],
  more: ['sparekalkulator', 'formuesskatt-kalkulator', 'skattekalkulator', 'marginalskatt-kalkulator', 'enkeltmannsforetak-skatt-kalkulator', 'arbeidsgiveravgift-kalkulator'],

  related: [
    { name: 'Aksje skatt kalkulator', text: 'Skatt på utbytte og gevinst.', url: `${site}/aksje-skatt-kalkulator/` },
    { name: 'Aksjegevinst skatt kalkulator', text: 'Skatt når du selger aksjer.', url: `${site}/aksjegevinst-skatt-kalkulator/` },
    { name: 'Formuesskatt kalkulator', text: 'Skatt på formue og aksjer.', url: `${site}/formuesskatt-kalkulator/` },
  ],
};

export default page;

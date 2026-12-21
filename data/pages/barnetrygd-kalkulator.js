// All content of https://norskalkulator.com/barnetrygd-kalkulator/ (new page, owner's request 2026-12-20), rendered by
// components/ToolPage.jsx. Every amount is calculated with lib/barnetrygd.js (same code as the calculator). Rates from
// nav.no/barnetrygd and nav.no/utvidet-barnetrygd (valid from 1.2.2026, checked 2026-12-20); the 2027 proposal from
// Stortinget Innst. 2 S (2026–2027). New rates: update SATS and HISTORIKK in lib/barnetrygd.js and `updated`.
import { SATS, HISTORIKK, maanederIgjen } from '../../lib/barnetrygd.js';

const site = 'https://norskalkulator.com';
const NAV = 'https://www.nav.no/barnetrygd';
const NAV_UTV = 'https://www.nav.no/utvidet-barnetrygd';
const INNST = 'https://www.stortinget.no/no/Saker-og-publikasjoner/Publikasjoner/Innstillinger/Stortinget/2026-2027/inns-202627-002s/';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const perAar = SATS.ordinar * 12;
const helt = maanederIgjen(2026, 0, 2026 * 12); // born January 2026: months from birth to 18
const tilAtten = helt * SATS.ordinar;
const toBarn = SATS.ordinar * 2;
const alene = SATS.ordinar + SATS.utvidet;
const aleneSma = alene + SATS.smabarn;

const page = {
  slug: 'barnetrygd-kalkulator',
  published: '2026-12-20T21:00:00+01:00',
  updated: '2026-12-20T21:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Barnetrygd kalkulator 2026 – hvor mye barnetrygd får du?',
  description: `Regn ut barnetrygd per måned og år. Ordinær barnetrygd er ${kr(SATS.ordinar)} per barn, utvidet barnetrygd ${kr(SATS.utvidet)}. Med småbarnstillegg og Finnmarkstillegg.`,
  h1: 'Barnetrygd kalkulator',
  breadcrumb: 'Barnetrygd kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Barnetrygden er ${kr(SATS.ordinar)} i måneden per barn under 18 år fra 1. februar 2026, altså ${kr(perAar)} i året. Er du alene med barn, kan du i tillegg få utvidet barnetrygd på ${kr(SATS.utvidet)} i måneden. Barnetrygd er skattefri. Regjeringen har foreslått samme sats, ${kr(SATS.ordinar)}, i statsbudsjettet for 2027.`,
  calculator: {
    file: 'barnetrygd', // data/calculators/barnetrygd.{html,css,ui.js}
    math: 'lib/barnetrygd.js',
    name: 'Barnetrygd kalkulator',
    description: 'Regner ut barnetrygd per måned og år for alle barna, med delt bosted, utvidet barnetrygd, småbarnstillegg og Finnmark- og Svalbardtillegg, etter Navs satser.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Satser for barnetrygd 2026',
      html: '<p>Barnetrygden er et fast beløp per barn, uavhengig av inntekt. Disse satsene gjelder fra 1. februar 2026, ifølge Nav:</p>',
      table: {
        caption: 'Barnetrygd per måned fra 1. februar 2026',
        head: ['Ytelse', 'Per måned', 'Per år'],
        rows: [
          ['Ordinær barnetrygd, per barn 0–18 år', kr(SATS.ordinar), kr(SATS.ordinar * 12)],
          ['Finnmark- og Svalbardtillegg, per barn', kr(SATS.finnmark), kr(SATS.finnmark * 12)],
          ['Utvidet barnetrygd (alene med barn)', kr(SATS.utvidet), kr(SATS.utvidet * 12)],
          ['Utvidet barnetrygd ved delt bosted', kr(SATS.utvidet / 2), kr(SATS.utvidet / 2 * 12)],
          ['Småbarnstillegg', kr(SATS.smabarn), kr(SATS.smabarn * 12)],
        ],
      },
      after: `<p>Med to barn får du ${kr(toBarn)} i måneden. Er du alene med ett barn, får du ${kr(alene)} i måneden med utvidet barnetrygd, og ${kr(aleneSma)} hvis du også får småbarnstillegg.</p>`,
    },
    {
      h2: 'Hvor lenge får du barnetrygd?',
      html: `<p>Barnetrygden betales fra måneden etter at barnet er født, til og med måneden før barnet fyller 18 år. Det blir ${helt} måneder. Med dagens sats er det ${kr(tilAtten)} per barn fra fødsel til 18 år. Nav kan etterbetale barnetrygd for opptil tre måneder tilbake.</p>
<p>Kalkulatoren regner ut hvor mange måneder som er igjen for hvert barn, og hva det blir med dagens satser. Satsene kan endres i senere statsbudsjetter.</p>`,
    },
    {
      h2: 'Utvidet barnetrygd og småbarnstillegg',
      html: `<p>Bor du alene med barn, kan du få utvidet barnetrygd i tillegg til den ordinære. Det gjelder blant annet hvis du er ugift og ikke bor sammen med den andre forelderen, eller er separert, skilt eller enke eller enkemann. Utvidet barnetrygd er ${kr(SATS.utvidet)} i måneden, og du kan bare få én, uansett hvor mange barn du bor sammen med. Den må du søke om.</p>
<p>Har du barn mellom 0 og 3 år og får full overgangsstønad, kan du i tillegg få småbarnstillegg på ${kr(SATS.smabarn)} i måneden.</p>`,
    },
    {
      h2: 'Delt barnetrygd ved delt fast bosted',
      html: `<p>Har barnet skriftlig avtale om delt fast bosted, kan foreldrene dele barnetrygden. Den deles alltid likt, uansett hvor mye tid barnet er hos hver av dere, så hver forelder får ${kr(SATS.ordinar / 2)} i måneden per barn. Finnmark- og Svalbardtillegget deles også, og utvidet barnetrygd halveres til ${kr(SATS.utvidet / 2)}.</p>
<p>Har dere flere barn, kan dere også fordele barna slik at hver forelder får full barnetrygd for ett eller flere barn. Nav skriver at det kan lønne seg hvis dere får utvidet barnetrygd.</p>`,
    },
    {
      h2: 'Finnmark- og Svalbardtillegg',
      html: `<p>Bor både du og barnet i Finnmark, på Svalbard eller i kommunene Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy eller Storfjord i Nord-Troms, får du ${kr(SATS.finnmark)} ekstra per barn i måneden. Tillegget gis automatisk ut fra folkeregistrert adresse.</p>`,
    },
    {
      h2: 'Barnetrygd tilbake i tid',
      html: '<p>Før september 2024 var barnetrygden høyere for barn under 6 år enn for eldre barn. Tabellen viser satsene per måned, ifølge Nav.</p>',
      table: {
        caption: 'Ordinær barnetrygd per måned',
        head: ['Periode', 'Barn under 6 år', 'Barn over 6 år'],
        rows: HISTORIKK.map(([fra, til, u6, o6]) => [til ? `${fra} – ${til}` : `Fra ${fra}`, kr(u6), kr(o6)]),
      },
      after: `<p>I statsbudsjettet for 2027 har regjeringen foreslått at barnetrygden fortsatt skal være ${kr(SATS.ordinar)} per måned per barn. Satsene for 2027 vedtas av Stortinget.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om barnetrygd',
  faqs: [
    { q: 'Hvor mye er barnetrygden i 2026?', a: `Ordinær barnetrygd er ${kr(SATS.ordinar)} i måneden per barn fra 1. februar 2026. Det blir ${kr(perAar)} i året.` },
    { q: 'Hvor mye er utvidet barnetrygd?', a: `Utvidet barnetrygd er ${kr(SATS.utvidet)} i måneden, eller ${kr(SATS.utvidet / 2)} ved delt bosted. Du får bare én utvidet barnetrygd, uansett antall barn.` },
    { q: 'Er barnetrygd skattepliktig?', a: 'Nei. Du betaler ikke skatt av barnetrygd.' },
    { q: 'Når slutter barnetrygden?', a: 'Barnetrygden betales til og med måneden før barnet fyller 18 år.' },
    { q: 'Hvor mye barnetrygd får man for to barn?', a: `For to barn får du ${kr(toBarn)} i måneden, eller ${kr(toBarn * 12)} i året.` },
    { q: 'Blir barnetrygden høyere i 2027?', a: `Regjeringen har foreslått at barnetrygden blir ${kr(SATS.ordinar)} i måneden også i 2027. Stortinget vedtar satsene.` },
  ],

  sources: [
    { name: 'Nav: Barnetrygd', url: NAV },
    { name: 'Nav: Utvidet barnetrygd', url: NAV_UTV },
    { name: 'Stortinget: Innst. 2 S (2026–2027), nasjonalbudsjettet og statsbudsjettet for 2027', url: INNST },
  ],

  next: ['kontantstotte-kalkulator', 'barnebidrag-kalkulator', 'foreldrepenger-kalkulator'], // "Neste steg" under the result
  more: ['referansebudsjettet-kalkulator', 'barnetillegg-kalkulator', 'samlivsbrudd-kalkulator', 'lonnskalkulator', 'grunnbelop-kalkulator', 'terminkalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Barnebidrag kalkulator', text: 'Bidrag når foreldrene ikke bor sammen.', url: `${site}/barnebidrag-kalkulator/` },
    { name: 'Foreldrepenger kalkulator', text: 'Foreldrepenger fra Nav.', url: `${site}/foreldrepenger-kalkulator/` },
    { name: 'Budsjett kalkulator', text: 'Sett opp familiebudsjettet.', url: `${site}/budsjett-kalkulator/` },
  ],
};

export default page;

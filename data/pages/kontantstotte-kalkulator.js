// All content of https://norskalkulator.com/kontantstotte-kalkulator/ (new page, owner's request 2026-12-21),
// rendered by components/ToolPage.jsx. Every amount is calculated with lib/kontantstotte.js (same code as the
// calculator). Sources checked 2026-12-21: nav.no/kontantstotte, kontantstøtteloven §§ 7–8 (Lovdata).
// New rate: lib/kontantstotte.js and `updated`.
import { FULL, SATS_FRA, TRINN, MAKS_MND, beregn, perMnd } from '../../lib/kontantstotte.js';

const site = 'https://norskalkulator.com';
const NAV = 'https://www.nav.no/kontantstotte';
const LOV = 'https://lovdata.no/dokument/NL/lov/1998-06-26-41';
const SATSER = 'https://www.nav.no/satser';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;

// Worked examples: a child born in January 2026 (month numbers = year × 12 + month 0–11)
const JAN26 = 2026 * 12;
const full = beregn({ fodt: JAN26 });
const del = beregn({ fodt: JAN26, timer: '16' });
const aug = beregn({ fodt: 2026 * 12 + 2, start: 2027 * 12 + 7 }); // born March 2026, full-time from August 2027
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const navn = (m) => `${MND[m % 12]} ${Math.floor(m / 12)}`;

const page = {
  slug: 'kontantstotte-kalkulator',
  published: '2026-12-21T21:00:00+01:00',
  updated: '2026-12-21T21:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Kontantstøtte kalkulator 2026 – hvor mye og hvor lenge?',
  description: `Regn ut kontantstøtte: ${kr(FULL)} i måneden uten barnehageplass, mindre med deltidsplass. Se hvilke måneder du får støtte og hva du får i alt.`,
  h1: 'Kontantstøtte kalkulator',
  breadcrumb: 'Kontantstøtte kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Kontantstøtten er ${kr(FULL)} i måneden per barn når barnet ikke har barnehageplass. Med deltidsplass får du 80, 60, 40 eller 20 prosent, og med 33 timer eller mer i uken får du ingenting. Støtten gis fra måneden barnet fyller 13 måneder til og med måneden det fyller 19 måneder, høyst ${MAKS_MND} måneder. Det er ${kr(full.total)} i alt.`,
  calculator: {
    file: 'kontantstotte', // data/calculators/kontantstotte.{html,css,ui.js}
    math: 'lib/kontantstotte.js',
    name: 'Kontantstøtte kalkulator',
    description: 'Regner ut kontantstøtte per måned og i alt etter barnets fødselsmåned, avtalt tid i barnehage, barnehagestart og delt bosted, med Navs satser.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Satser for kontantstøtte',
      html: `<p>Satsene fastsettes av Stortinget. Full kontantstøtte har vært ${kr(FULL)} i måneden per barn siden ${SATS_FRA}. Har barnet deltidsplass i barnehage, avhenger støtten av hvor mange timer i uken dere har fått tildelt (kontantstøtteloven § 7).</p>`,
      table: {
        caption: 'Kontantstøtte per barn per måned (Nav)',
        head: ['Avtalt tid i barnehage per uke', 'Andel', 'Per måned', `${MAKS_MND} måneder`],
        rows: TRINN.map((t) => [t.navn, `${t.andel} %`, kr(perMnd(t.id)), kr(perMnd(t.id) * MAKS_MND)]),
      },
      after: '<p>Det er tiden dere har fått tildelt som teller, ikke hvor mye barnet faktisk er i barnehagen. Har barnet fulltidsplass, men bruker den bare én dag i uken, får dere ikke kontantstøtte.</p>',
    },
    {
      h2: 'Hvor lenge får du kontantstøtte?',
      html: `<p>Ifølge Nav får du kontantstøtte fra og med måneden barnet fyller 13 måneder til og med måneden barnet fyller 19 måneder. Det er høyst ${MAKS_MND} måneder.</p>
<p>Eksempel: Et barn født i januar 2026 får kontantstøtte fra ${navn(full.forste)} til og med ${navn(full.siste)}. Uten barnehageplass blir det ${MAKS_MND} × ${kr(FULL)} = ${kr(full.total)}. Med 9–16 timer i barnehagen blir det ${kr(del.perMnd)} i måneden og ${kr(del.total)} i alt.</p>`,
    },
    {
      h2: 'Når barnet begynner i barnehagen',
      html: `<p>Kontantstøtten gis til og med måneden før retten faller bort (kontantstøtteloven § 8). Begynner barnet på fulltid i barnehagen, stopper støtten derfor måneden før.</p>
<p>Eksempel: Et barn født i mars 2026 kan få støtte fra ${navn(aug.forste)}. Begynner barnet på fulltid i august 2027, er ${navn(aug.siste)} siste måned. Da blir det ${aug.antall} måneder og ${kr(aug.total)} i alt.</p>`,
    },
    {
      h2: 'Delt bosted og søknad',
      html: `<p>Har foreldrene avtale om delt fast bosted, kan de søke om å dele kontantstøtten 50/50. Begge må søke, og den signerte avtalen må legges ved. Da får hver av dere ${kr(perMnd('ingen', true))} i måneden ved full støtte.</p>
<p>Du kan søke tidligst fra måneden barnet fyller ett år. Nav etterbetaler for høyst 3 måneder før måneden du søkte, så det lønner seg ikke å vente. Har du adoptert, gjelder egne regler. Se Navs side om kontantstøtte.</p>`,
    },
    {
      h2: 'Slik regner kalkulatoren',
      html: `<ol>
<li>Første måned er måneden barnet fyller 13 måneder, siste måned er måneden barnet fyller 19 måneder.</li>
<li>Begynner barnet på fulltid i barnehagen, er siste måned måneden før.</li>
<li>Beløpet per måned er ${kr(FULL)} ganget med andelen for den avtalte tiden i barnehagen, og halvparten ved delt bosted.</li>
<li>Totalen er beløpet per måned ganget med antall måneder.</li>
</ol>
<p>Nav trekker ikke skatt av kontantstøtten. Se også ${a('barnetrygd-kalkulator', 'barnetrygdkalkulatoren')} og ${a('foreldrepenger-kalkulator', 'foreldrepengekalkulatoren')}.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om kontantstøtte',
  faqs: [
    { q: 'Hvor mye er kontantstøtten i 2026?', a: `${kr(FULL)} i måneden per barn uten barnehageplass. Med deltidsplass får du 80, 60, 40 eller 20 prosent av dette.` },
    { q: 'Hvor lenge får man kontantstøtte?', a: `Fra måneden barnet fyller 13 måneder til og med måneden det fyller 19 måneder, høyst ${MAKS_MND} måneder.` },
    { q: 'Hvor mye får man i kontantstøtte totalt?', a: `Høyst ${kr(full.total)} per barn: ${MAKS_MND} måneder × ${kr(FULL)}.` },
    { q: 'Får jeg kontantstøtte hvis barnet har deltidsplass i barnehage?', a: `Ja, hvis den avtalte tiden er 32 timer eller mindre i uken. 25–32 timer gir 20 prosent, eller ${kr(perMnd('32'))} i måneden.` },
    { q: 'Når stopper kontantstøtten hvis barnet begynner i barnehage?', a: 'Støtten gis til og med måneden før barnet begynner på fulltid i barnehagen.' },
    { q: 'Trekkes det skatt av kontantstøtten?', a: 'Nei. Nav skriver at det ikke blir trukket skatt av kontantstøtten.' },
  ],

  sources: [
    { name: 'Nav: Kontantstøtte', url: NAV },
    { name: 'Nav: Satser', url: SATSER },
    { name: 'Lovdata: Kontantstøtteloven §§ 7–8', url: LOV },
  ],

  next: ['barnetrygd-kalkulator', 'foreldrepenger-kalkulator', 'budsjett-kalkulator'],
  more: ['barnebidrag-kalkulator', 'sykepenger-kalkulator', 'feriepengekalkulator', 'lonnskalkulator', 'stillingsprosent-kalkulator', 'sparekalkulator'],

  related: [
    { name: 'Barnetrygd kalkulator', text: 'Barnetrygd per måned og år.', url: `${site}/barnetrygd-kalkulator/` },
    { name: 'Foreldrepenger kalkulator', text: 'Foreldrepenger før kontantstøtten.', url: `${site}/foreldrepenger-kalkulator/` },
    { name: 'Barnebidrag kalkulator', text: 'Bidrag når foreldrene bor hver for seg.', url: `${site}/barnebidrag-kalkulator/` },
  ],
};

export default page;

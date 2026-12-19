// All content of https://norskalkulator.com/yrkesskade-erstatning-kalkulator/ (new page, owner's request 2026-12-19),
// rendered by components/ToolPage.jsx. Every amount is calculated with lib/yrkesskade.js, the same functions as the
// calculator. Rules: standardiseringsforskriften FOR-1990-12-21-1027 and amendment FOR-2026-11-27-2507 (from 1.7.2027),
// yrkesskadeforsikringsloven (LOV-1989-06-16-65); Lovdata, checked 2026-12-19. G from nav.no.
// NEW G (1 May): update G_HISTORIKK in lib/yrkesskade.js and `updated` below.
import { G, SATSER, beregn, alderInntekt, alderMen, gJanuar } from '../../lib/yrkesskade.js';

const site = 'https://norskalkulator.com';
const FORSKRIFT = 'https://lovdata.no/dokument/SF/forskrift/1990-12-21-1027';
const ENDRING = 'https://lovdata.no/dokument/LTI/forskrift/2026-11-27-2507';
const LOV = 'https://lovdata.no/dokument/NL/lov/1989-06-16-65';
const NAV_G = 'https://www.nav.no/grunnbelopet';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/[\s\u00a0\u202f]/g, ' ')} kr`;
const t = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('nb-NO', { maximumFractionDigits: d }).replace(/[\s\u00a0\u202f]/g, ' ');
const { na, ny } = SATSER;

// Example: 40 years old, 600 000 kr in 2025, 50 % ervervsmessig ufør, 30 % medisinsk invaliditet (gruppe 2)
const exIn = { inntekt: 600000, inntektsaar: 2025, ufore: 50, invaliditet: 30, alder: 40 };
const ex = beregn(exIn);
const exNy = beregn({ ...exIn, satser: 'ny' });
const inntektRader = ['Til og med 7 G', 'Over 7 G til og med 8 G', 'Over 8 G til og med 9 G', 'Over 9 G til og med 10 G', 'Over 10 G'];
const menRader = ['15–24 %', '25–34 %', '35–44 %', '45–54 %', '55–64 %', '65–74 %', '75–84 %', '85–100 %'];
const utgRader = ['Under 35 år', '35–49 år', '50–59 år', '60–69 år', '70 år og eldre'];
const aldre = [25, 35, 40, 45, 50, 55, 60];

const page = {
  slug: 'yrkesskade-erstatning-kalkulator',
  published: '2026-12-19T14:00:00+01:00',
  updated: '2026-12-19T14:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Yrkesskade erstatning kalkulator – mén og inntektstap',
  description: 'Regn ut standardisert yrkesskadeerstatning for tap av framtidig inntekt, ménerstatning og utgifter. Med G 2026 og de nye satsene fra 1. juli 2027.',
  h1: 'Yrkesskade erstatning kalkulator',
  breadcrumb: 'Yrkesskade erstatning kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Yrkesskadeerstatning regnes ut i G etter en fast tabell. Er du 40 år, tjente ${kr(exIn.inntekt)} og blir 50 % ufør, er erstatningen for tap av framtidig inntekt ${kr(ex.inntektTap)}. 30 % medisinsk invaliditet gir ${kr(ex.men)} i ménerstatning. Med de nye satsene fra 1. juli 2027 blir summen ${kr(exNy.sum)} i stedet for ${kr(ex.sum)}.`,
  calculator: {
    file: 'yrkesskade', // data/calculators/yrkesskade.{html,css,ui.js}
    math: 'lib/yrkesskade.js',
    name: 'Yrkesskade erstatning kalkulator',
    description: 'Beregner standardisert erstatning etter yrkesskadeforsikringsloven: tap av framtidig inntekt, ménerstatning og framtidige utgifter, med gjeldende satser og satsene fra 1. juli 2027.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Hva er yrkesskadeerstatning?',
      html: `<p>Alle arbeidsgivere må ha yrkesskadeforsikring for de ansatte (yrkesskadeforsikringsloven § 3). Forsikringen gir rett til erstatning ved yrkesskade og yrkessykdom, uten hensyn til om noen har skyld i skaden. Kravet rettes mot forsikringsselskapet til arbeidsgiveren du hadde da skaden ble konstatert. Staten er unntatt, og statsansatte krever erstatningen direkte fra arbeidsgiveren.</p>
<p>Erstatningen regnes ut etter faste regler i forskrift om standardisert erstatning. De største postene er erstatning for <strong>tap av framtidig inntekt</strong> og <strong>ménerstatning</strong>. Begge regnes i G, folketrygdens grunnbeløp, på tidspunktet for oppgjøret. G er ${kr(G)} fra 1. mai 2026. Utgifter og tapt inntekt fram til oppgjøret erstattes etter det du faktisk har tapt.</p>`,
    },
    {
      h2: 'Erstatning for tap av framtidig inntekt',
      html: `<p>Grunnlaget er den pensjonsgivende inntekten året før skaden ble konstatert, eller et senere år hvis det gir et høyere grunnlag. Inntekten måles i G per 1. januar i inntektsåret. For inntekt i 2025 er det ${kr(gJanuar(2025))}. Grunnerstatningen ved 100 % uførhet følger tabellen:</p>`,
      table: {
        caption: 'Grunnerstatning for tap av framtidig inntekt (§ 3-2)',
        head: ['Inntekt', 'Nå', 'Fra 1.7.2027'],
        rows: inntektRader.map((r, i) => [r, `${t(na.inntekt[i][1], 1)} G`, `${t(ny.inntekt[i][1], 1)} G`]),
      },
    },
    {
      h2: 'Alder og uføregrad',
      html: `<p>Grunnerstatningen justeres for alderen ved oppgjøret (§ 3-3). Er du 45 eller 46 år, får du 100 %. For hvert år over 46 trekkes 5 % fra, men erstatningen blir aldri lavere enn 10 %. Mellom 35 og 44 år legges 3,5 % til for hvert år under 45, og under 35 år legges 2,5 % til for hvert år under 35, pluss 35 %.</p>
<p>Er du delvis ufør, får du en tilsvarende del (§ 3-4). Erstatningen = grunnerstatning × G × aldersfaktor × ervervsmessig uføregrad.</p>
<p>Eksempel: Du er 40 år, tjente ${kr(exIn.inntekt)} i 2025 og blir 50 % ufør. Inntekten er ${t(ex.inntektG)} G, som gir ${t(ex.grunnG, 1)} G. Aldersfaktoren er ${t(ex.alderInntekt, 1)} %. Erstatningen blir ${t(ex.grunnG, 1)} × ${kr(G)} × ${t(ex.alderInntekt / 100, 3)} × 0,5 = ${kr(ex.inntektTap)}. Med de nye satsene blir det ${kr(exNy.inntektTap)}.</p>`,
      table: {
        caption: 'Aldersfaktor ved oppgjøret, prosent av grunnerstatningen',
        head: ['Alder', 'Inntektstap (§ 3-3)', 'Ménerstatning (§ 4-2)'],
        rows: aldre.map((a) => [`${a} år`, `${t(alderInntekt(a), 1)} %`, `${t(alderMen(a), 0)} %`]),
      },
    },
    {
      h2: 'Ménerstatning ved yrkesskade',
      html: `<p>Ménerstatning er erstatning for varig skade på helsen, uavhengig av inntekt. Den bygger på den medisinske invaliditetsgraden, og du må ha minst 15 % for å få ménerstatning etter tabellen (§ 4-1). Erstatningen justeres for alderen da skaden ble konstatert: 2 % mer for hvert år under 45, og 2 % mindre for hvert år over 46, men aldri under 50 % (§ 4-2).</p>
<p>I eksempelet over gir 30 % medisinsk invaliditet gruppe 2, ${t(na.men[1][1])} G. Med aldersfaktor ${t(ex.alderMen, 0)} % blir ménerstatningen ${kr(ex.men)}. Med de nye satsene blir det ${kr(exNy.men)}.</p>`,
      table: {
        caption: 'Grunnerstatning for mén (§ 4-1)',
        head: ['Medisinsk invaliditet', 'Nå', 'Fra 1.7.2027'],
        rows: [...menRader.map((r, i) => [r, `${t(na.men[i][1])} G`, `${t(ny.men[i][1])} G`]), ['Betydelig over 100 %', `${t(na.menOver100)} G`, `${t(ny.menOver100)} G`]],
      },
    },
    {
      h2: 'Nye satser fra 1. juli 2027',
      html: `<p>De nye satsene ble fastsatt ved kongelig resolusjon 27. november 2026 (FOR-2026-11-27-2507). De gjelder fra 1. juli 2027, og for alle oppgjør som ikke er helt avsluttet da. Et oppgjør er avsluttet når partene er enige, eller det foreligger en rettskraftig avgjørelse.</p>
<ul>
<li>Grunnerstatningen for tap av framtidig inntekt øker fra ${na.inntekt[0][1]}–${na.inntekt[4][1]} G til ${ny.inntekt[0][1]}–${t(ny.inntekt[4][1], 1)} G.</li>
<li>Ménerstatningen øker fra ${t(na.men[0][1])}–${t(na.menOver100)} G til ${t(ny.men[0][1])}–${t(ny.menOver100)} G.</li>
<li>Engangserstatningen for framtidige utgifter øker, for eksempel fra ${na.utgifter[0][1]} til ${ny.utgifter[0][1]} ganger årlige utgifter for dem under 35 år.</li>
<li>Ektefelle eller samboer får ${t(ny.ektefelle.utenBarn, 1)} G uten barn og ${t(ny.ektefelle.medBarn, 1)} G med barn, mot ${na.ektefelle.utenBarn} G i dag.</li>
</ul>
<p>Har du en sak som ikke er avsluttet, viser kalkulatoren både gjeldende og nye satser.</p>`,
    },
    {
      h2: 'Framtidige utgifter og tapt inntekt fram til oppgjøret',
      html: '<p>Utgifter og tapt inntekt fram til oppgjøret erstattes med det du faktisk har tapt, og du har krav på renter. Framtidige utgifter som følge av skaden erstattes med et engangsbeløp: gjennomsnittlige årlige utgifter ganget med en faktor som avhenger av alderen ved oppgjøret (§ 2-2).</p>',
      table: {
        caption: 'Framtidige utgifter: ganger årlige utgifter (§ 2-2)',
        head: ['Alder ved oppgjøret', 'Nå', 'Fra 1.7.2027'],
        rows: utgRader.map((r, i) => [r, String(na.utgifter[i][1]), String(ny.utgifter[i][1])]),
      },
    },
    {
      h2: 'Erstatning ved dødsfall',
      html: `<p>Dør noen av en yrkesskade, får ektefelle eller samboer ${na.ektefelle.utenBarn} G (§ 6-1). Beløpet reduseres med 5 % for hvert år avdøde var over 46 år, men aldri med mer enn 80 %. Fra 1. juli 2027 blir det ${t(ny.ektefelle.utenBarn, 1)} G uten barn og ${t(ny.ektefelle.medBarn, 1)} G med barn.</p>
<p>Barn som mister en forsørger, får fra ${na.barn[0]} G (under 1 år) ned til ${na.barn[19]} G (19 år), etter alderen da forsørgeren døde (§ 6-2). Var avdøde eneforsørger, dobles beløpet. Fra 1. juli 2027 er satsen ${t(ny.barn[0], 1)} G for barn under 1 år.</p>`,
    },
    {
      h2: 'Etteroppgjør og frister',
      html: '<p>Blir uføregraden eller den medisinske invaliditeten vesentlig endret etter oppgjøret, kan du kreve etteroppgjør innen fem år etter at oppgjøret ble avsluttet (§ 5-1). Kravet mot forsikringsselskapet foreldes etter tre år, regnet fra utløpet av året da du fikk eller burde fått nødvendig kunnskap om kravet (yrkesskadeforsikringsloven § 15).</p><p>Kalkulatoren gir et anslag. Uføregrad, medisinsk invaliditet og inntektsgrunnlag fastsettes i saken din.</p>',
    },
  ],

  faqTitle: 'Spørsmål og svar om yrkesskadeerstatning',
  faqs: [
    { q: 'Hvordan beregnes yrkesskadeerstatning?', a: 'Erstatning for tap av framtidig inntekt og ménerstatning regnes i G etter faste tabeller i forskrift om standardisert erstatning. Beløpet justeres for alder, uføregrad og medisinsk invaliditet. Utgifter og tapt inntekt fram til oppgjøret erstattes etter faktisk tap.' },
    { q: 'Hvor mye får jeg i ménerstatning?', a: `Det avhenger av den medisinske invaliditeten og alderen. Med gjeldende satser er grunnerstatningen fra ${t(na.men[0][1])} G ved 15–24 % til ${t(na.men[7][1])} G ved 85–100 %. Under 15 % gis det ingen ménerstatning etter tabellen.` },
    { q: 'Hvilken G brukes i yrkesskadeoppgjøret?', a: `G på tidspunktet for oppgjøret, som er ${kr(G)} fra 1. mai 2026. Inntektsgrunnlaget måles likevel mot G per 1. januar i det året inntekten ble tjent.` },
    { q: 'Når kommer de nye satsene for yrkesskade?', a: 'De nye satsene gjelder fra 1. juli 2027, også for saker som ikke er ferdig oppgjort da. Både inntektstap, ménerstatning, utgifter og erstatning ved dødsfall øker.' },
    { q: 'Hvem betaler yrkesskadeerstatning?', a: 'Forsikringsselskapet til arbeidsgiveren du hadde da skaden ble konstatert. Arbeidsgivere har plikt til å ha yrkesskadeforsikring. Staten er unntatt, og statsansatte krever erstatningen direkte fra arbeidsgiveren.' },
    { q: 'Hva er fristen for å kreve yrkesskadeerstatning?', a: 'Kravet foreldes etter tre år, regnet fra utløpet av det året du fikk eller burde fått kunnskap om kravet. Etteroppgjør ved vesentlig forverring må kreves innen fem år etter oppgjøret.' },
  ],

  sources: [
    { name: 'Lovdata: Forskrift om standardisert erstatning etter lov om yrkesskadeforsikring', url: FORSKRIFT },
    { name: 'Lovdata: Endring av forskriften fra 1. juli 2027 (FOR-2026-11-27-2507)', url: ENDRING },
    { name: 'Lovdata: Lov om yrkesskadeforsikring', url: LOV },
    { name: 'Nav: Grunnbeløpet i folketrygden', url: NAV_G },
  ],

  next: ['ufoeretrygd-kalkulator', 'aap-kalkulator', 'grunnbelop-kalkulator'], // "Neste steg" under the result (owner 2026-12-19)
  more: ['sykepenger-kalkulator', 'foreldrepenger-kalkulator', 'permittering-lonn-kalkulator', 'forsinkelsesrente-kalkulator', 'reiseforsikring-kalkulator', 'batforsikring-kalkulator'], // "Flere i <kategori>" under the FAQ, same category

  related: [
    { name: 'Uføretrygd kalkulator', text: 'Anslå uføretrygd fra Nav ut fra tidligere inntekt.', url: `${site}/ufoeretrygd-kalkulator/` },
    { name: 'AAP kalkulator', text: 'Regn ut arbeidsavklaringspenger.', url: `${site}/aap-kalkulator/` },
    { name: 'Sykepenger kalkulator', text: 'Regn ut sykepenger ut fra inntekten.', url: `${site}/sykepenger-kalkulator/` },
    { name: 'Grunnbeløp kalkulator', text: 'Se G og regn om beløp i G.', url: `${site}/grunnbelop-kalkulator/` },
    { name: 'Forsinkelsesrente kalkulator', text: 'Regn ut forsinkelsesrente på et krav.', url: `${site}/forsinkelsesrente-kalkulator/` },
  ],
};

export default page;

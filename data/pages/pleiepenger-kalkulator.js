// All content of https://norskalkulator.com/pleiepenger-kalkulator/ (new page, owner's request 2026-12-21),
// rendered by components/ToolPage.jsx. Every amount is calculated with lib/pleiepenger.js (same code as the
// calculator). Sources checked 2026-12-21: folketrygdloven §§ 8-10, 8-11, 9-3, 9-11, 9-13, 9-15, 9-17 (Lovdata),
// nav.no/pleiepenger-barn, nav.no/pleiepenger-sluttfase, nav.no/grunnbelopet. New G each 1 May: lib/pleiepenger.js.
import { G, G_FRA, TAK, MINSTE, DAGER_AAR, MIN_GRAD, SLUTTFASE_DAGER, FERIE_SATS, FERIE_UKER, beregn } from '../../lib/pleiepenger.js';

const site = 'https://norskalkulator.com';
const NAV_BARN = 'https://www.nav.no/pleiepenger-barn';
const NAV_SLUTT = 'https://www.nav.no/pleiepenger-sluttfase';
const NAV_G = 'https://www.nav.no/grunnbelopet';
const LOV = 'https://lovdata.no/dokument/NL/lov/1997-02-28-19/KAPITTEL_4-5-3';
const LOV8 = 'https://lovdata.no/dokument/NL/lov/1997-02-28-19/KAPITTEL_4-4-1';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;

const e = beregn({ inntekt: 600000, dager: 20 });
const halv = beregn({ inntekt: 600000, grad: 50, dager: 20 });
const hoy = beregn({ inntekt: 1000000, dager: 20 });
const slutt = beregn({ inntekt: 600000, dager: 80, sluttfase: true });
const rader = [400000, 500000, 600000, 700000, TAK].map((i) => [i, beregn({ inntekt: i })]);

const page = {
  slug: 'pleiepenger-kalkulator',
  published: '2026-12-21T23:00:00+01:00',
  updated: '2026-12-21T23:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Pleiepenger kalkulator 2026 – hvor mye får du per dag?',
  description: `Regn ut pleiepenger for sykt barn eller i livets sluttfase: 100 % av inntekten opp til 6 G (${kr(TAK)}), per dag, måned og for hele perioden.`,
  h1: 'Pleiepenger kalkulator',
  breadcrumb: 'Pleiepenger kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Pleiepenger dekker 100 % av inntekten din opp til 6 G, som er ${kr(TAK)} i året fra ${G_FRA}. Nav betaler for hverdager, og dagsatsen er årsinntekten delt på ${DAGER_AAR}. Med ${kr(600000)} i årsinntekt får du ${kr(e.dagsats)} per dag, eller om lag ${kr(e.perMnd)} i måneden før skatt.`,
  calculator: {
    file: 'pleiepenger', // data/calculators/pleiepenger.{html,css,ui.js}
    math: 'lib/pleiepenger.js',
    name: 'Pleiepenger kalkulator',
    description: 'Regner ut pleiepenger per dag, uke, måned og for en periode, for sykt barn og i livets sluttfase, med gradering, tak på 6 G og feriepenger.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Hvor mye får du i pleiepenger?',
      html: `<p>Pleiepenger skal dekke inntekten du taper når du må være hjemme for å pleie et sykt barn eller en nærstående i livets sluttfase. Ifølge Nav dekker pleiepengene inntekten du vanligvis har opptil 6 ganger grunnbeløpet. Det gjelder både arbeidstakere, frilansere og selvstendig næringsdrivende (folketrygdloven § 9-15).</p>
<p>Nav betaler for alle dager unntatt lørdag og søndag. Satsen per dag er 1/${DAGER_AAR} av årsinntekten (folketrygdloven §§ 8-10 og 8-11). Tabellen viser 100 % pleiepenger før skatt.</p>`,
      table: {
        caption: `Pleiepenger etter årsinntekt (G = ${kr(G)})`,
        head: ['Årsinntekt', 'Per dag', 'Per uke', 'Per måned (snitt)'],
        rows: rader.map(([i, r]) => [i === TAK ? `${kr(i)} (6 G) eller mer` : kr(i), kr(r.dagsats), kr(r.perUke), kr(r.perMnd)]),
      },
      after: `<p>Tjener du mer enn 6 G, regnes inntekten over ${kr(TAK)} ikke med. Med ${kr(1000000)} i årsinntekt får du derfor ${kr(hoy.dagsats)} per dag, det samme som ved 6 G.</p>`,
    },
    {
      h2: 'Hvilken inntekt bruker Nav?',
      html: `<p>For arbeidstakere og frilansere bruker Nav vanligvis snittet av inntekten de 3 siste kalendermånedene før perioden starter, regnet om til årsinntekt. Er det mer enn 25 % forskjell fra årsinntekten, vurderer Nav hva som er mest riktig. For selvstendig næringsdrivende brukes vanligvis snittet av de 3 siste ferdiglignede årene.</p>
<p>Inntekten må være minst halvparten av grunnbeløpet, ${kr(MINSTE)} i året, og du må være under 70 år (folketrygdloven § 9-3).</p>`,
    },
    {
      h2: 'Graderte pleiepenger',
      html: `<p>Du kan jobbe litt og få pleiepenger for resten. Da graderes pleiepengene etter hvor mye du er borte fra jobb. Du må være borte minst ${MIN_GRAD} % av den vanlige arbeidstiden. Pleiepengene graderes også ned for hver time barnet har tilsyn av andre, målt mot en arbeidsuke på 37,5 timer (folketrygdloven § 9-11).</p>
<p>Eksempel: Med ${kr(600000)} i årsinntekt og 50 % pleiepenger får du ${kr(halv.dagsats)} per dag. Fire uker gir ${kr(halv.periode)}, mot ${kr(e.periode)} med 100 %.</p>`,
    },
    {
      h2: 'Pleiepenger i livets sluttfase',
      html: `<p>Pleier du en nærstående i livets sluttfase i hjemmet, kan du få pleiepenger i opptil ${SLUTTFASE_DAGER} dager per pasient (folketrygdloven § 9-13). Deler flere på pleien, har dere ${SLUTTFASE_DAGER} dager til sammen. Dagene trenger ikke tas ut sammenhengende. Satsen regnes på samme måte som for sykt barn.</p>
<p>Med ${kr(600000)} i årsinntekt gir ${SLUTTFASE_DAGER} dager ${kr(slutt.periode)} før skatt.</p>`,
    },
    {
      h2: 'Feriepenger av pleiepenger',
      html: `<p>Arbeidstakere får feriepenger av pleiepengene, men bare for de første ${FERIE_UKER} ukene i et opptjeningsår. Feriepengene er ${String(FERIE_SATS).replace('.', ',')} % av pleiepengene og betales ut året etter (folketrygdloven § 9-17). Fire uker med 100 % pleiepenger og ${kr(600000)} i inntekt gir ${kr(e.feriepenger)} i feriepenger.</p>`,
    },
    {
      h2: 'Slik regner kalkulatoren',
      html: `<ol>
<li>Beregningsgrunnlaget er årsinntekten, men høyst 6 G (${kr(TAK)}).</li>
<li>Dagsatsen er grunnlaget delt på ${DAGER_AAR}, ganget med prosenten du er borte fra jobb.</li>
<li>Antall dager er hverdagene (mandag til fredag) mellom datoene du velger, høyst ${SLUTTFASE_DAGER} i livets sluttfase.</li>
<li>Feriepenger er ${String(FERIE_SATS).replace('.', ',')} % av pleiepengene for de første ${FERIE_UKER} ukene.</li>
</ol>
<p>Beløpene er før skatt. Se også ${a('sykepenger-kalkulator', 'sykepengekalkulatoren')}, som bruker de samme reglene for grunnlag og dagsats.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om pleiepenger',
  faqs: [
    { q: 'Hvor mye får man i pleiepenger?', a: `100 % av inntekten opp til 6 G, som er ${kr(TAK)} i året. Med ${kr(600000)} i årsinntekt er det ${kr(e.dagsats)} per dag før skatt.` },
    { q: 'Hvordan regnes pleiepenger per dag?', a: `Årsinntekten, høyst 6 G, deles på ${DAGER_AAR}. Nav betaler for mandag til fredag.` },
    { q: 'Hvor lenge kan man få pleiepenger for sykt barn?', a: 'Ifølge Nav er det i utgangspunktet ingen tidsbegrensning, så lenge vilkårene er oppfylt og barnet er under 18 år.' },
    { q: 'Hvor lenge kan man få pleiepenger i livets sluttfase?', a: `I opptil ${SLUTTFASE_DAGER} dager per pasient. Deler flere på pleien, har dere ${SLUTTFASE_DAGER} dager til sammen.` },
    { q: 'Kan jeg jobbe og få pleiepenger samtidig?', a: `Ja. Pleiepengene graderes etter hvor mye du er borte, men du må være borte minst ${MIN_GRAD} % av arbeidstiden.` },
    { q: 'Får jeg feriepenger av pleiepenger?', a: `Arbeidstakere får ${String(FERIE_SATS).replace('.', ',')} % feriepenger av pleiepengene for de første ${FERIE_UKER} ukene i et opptjeningsår.` },
  ],

  sources: [
    { name: 'Nav: Pleiepenger for sykt barn', url: NAV_BARN },
    { name: 'Nav: Pleiepenger i livets sluttfase', url: NAV_SLUTT },
    { name: 'Nav: Grunnbeløpet i folketrygden', url: NAV_G },
    { name: 'Lovdata: Folketrygdloven kapittel 9 (§§ 9-3, 9-11, 9-13, 9-15, 9-17)', url: LOV },
    { name: 'Lovdata: Folketrygdloven §§ 8-10 og 8-11', url: LOV8 },
  ],

  next: ['sykepenger-kalkulator', 'feriepengekalkulator', 'lonnskalkulator'],
  more: ['kontantstotte-kalkulator', 'barnetrygd-kalkulator', 'foreldrepenger-kalkulator', 'grunnbelop-kalkulator', 'permittering-lonn-kalkulator', 'stillingsprosent-kalkulator'],

  related: [
    { name: 'Sykepenger kalkulator', text: 'Sykepenger etter inntekt.', url: `${site}/sykepenger-kalkulator/` },
    { name: 'Foreldrepenger kalkulator', text: 'Foreldrepenger og permisjon.', url: `${site}/foreldrepenger-kalkulator/` },
    { name: 'Grunnbeløp kalkulator', text: 'Regn med G.', url: `${site}/grunnbelop-kalkulator/` },
  ],
};

export default page;

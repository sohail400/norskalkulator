// All content of https://norskalkulator.com/stillingsprosent-kalkulator/ (new page, owner's request 2026-12-19), rendered
// by components/ToolPage.jsx. Every figure is calculated with lib/stillingsprosent.js, the same functions as the calculator.
// Sources checked 2026-12-19: arbeidsmiljøloven § 10-4, SFS 2213 (1.1.2026–31.12.2027) with vedlegg 1, opplæringslova § 14-1.
// NEW AGREEMENT: update ARSRAMMER in lib/stillingsprosent.js, the period in the texts and `updated`.
import { ARSRAMMER, UKER, beregn, beregnLaerer } from '../../lib/stillingsprosent.js';

const site = 'https://norskalkulator.com';
const AML = 'https://lovdata.no/lov/2005-06-17-62/%C2%A710-4';
const SFS = 'https://www.ks.no/contentassets/d0fdf9abf38c41dbbcf473efad6f4516/sfs-2213-protokoll-avtaletekst-og-vedlegg-1.pdf';
const KS = 'https://www.ks.no/fagomrader/lonn-og-tariff/avtaler-skolebarnehage/om-arbeidstidsavtalen-for-undervisningspersonalet/';
const OPPL = 'https://lovdata.no/lov/2023-06-09-30/%C2%A714-1';

const tall = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('nb-NO', { maximumFractionDigits: d }).replace(/[\s\u00a0\u202f]/g, ' ');
const pst = (v) => `${tall(v)} %`;
const kr = (v) => `${tall(Math.round(v), 0)} kr`;
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;
const ramme = (id) => ARSRAMMER.find((x) => x.id === id);

const ex = beregn({ timer: 22.5 });
const exL = beregn({ timer: 22.5, arslonn: 600000 });
const exP = beregn({ kjent: 'prosent', prosent: 80 });
const vanlige = [7.5, 15, 18.75, 22.5, 26.25, 30, 33.75, 37.5];
const barn = beregnLaerer({ rader: [{ id: 'barn', timer: 20 }] });
const us = beregnLaerer({ rader: [{ id: 'us-norsk', timer: 8 }, { id: 'us-ovrige', timer: 10 }] });
const B = ramme('barn');
const [usNorsk, usOvrige] = [ramme('us-norsk'), ramme('us-ovrige')];

const page = {
  slug: 'stillingsprosent-kalkulator',
  published: '2026-12-19T19:00:00+01:00',
  updated: '2026-12-19T19:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Stillingsprosent kalkulator – også for lærere',
  description: `Regn ut stillingsprosent fra timer per uke, eller timer fra prosent. Med lønn i deltid og egen kalkulator for lærere etter årsrammene i SFS 2213.`,
  h1: 'Stillingsprosent kalkulator',
  breadcrumb: 'Stillingsprosent kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Stillingsprosent = timene dine per uke ÷ timene i full stilling × 100. Med 37,5 timer som full stilling gir 22,5 timer i uka ${pst(ex.prosent)}. For lærere regnes stillingen ut fra årsrammene for undervisning i SFS 2213: på barnetrinnet er full stilling ${B.t45} undervisningstimer à 45 minutter i året, eller ${tall(B.t45 / UKER, 2)} timer i uka over ${UKER} uker.`,
  calculator: {
    file: 'stilling', // data/calculators/stilling.{html,css,ui.js}
    math: 'lib/stillingsprosent.js',
    name: 'Stillingsprosent kalkulator',
    description: 'Regner om mellom timer per uke og stillingsprosent, viser lønn i deltid, og regner ut stillingsprosent for lærere etter årsrammene i SFS 2213.',
    category: 'BusinessApplication',
  },

  sections: [
    {
      h2: 'Hva er stillingsprosent?',
      html: `<p>Stillingsprosent, eller stillingsstørrelse, viser hvor stor del av en full stilling du jobber. Jobber du like mange timer som en heltidsansatt, har du 100 prosent stilling. Jobber du halvparten, har du 50 prosent, ofte kalt en halv stilling eller deltid.</p>
<p>Stillingsprosenten står i arbeidsavtalen din. Den bestemmer blant annet lønnen, hvor mange timer du skal jobbe, og hvor mye du opptjener av pensjon og feriepenger.</p>`,
    },
    {
      h2: 'Slik regner du ut stillingsprosent',
      html: `<p><strong>Stillingsprosent = timer per uke ÷ timer i full stilling × 100</strong></p>
<p>Eksempel: Du jobber 22,5 timer i uka, og full stilling er 37,5 timer. Da er stillingsprosenten 22,5 ÷ 37,5 × 100 = ${pst(ex.prosent)}.</p>
<p>Andre veien: <strong>timer per uke = stillingsprosent ÷ 100 × timer i full stilling</strong>. En 80 prosent stilling gir 0,8 × 37,5 = ${tall(exP.timer, 2)} timer i uka, eller ${tall(exP.perDag, 2)} timer per dag over fem dager.</p>`,
      table: {
        caption: 'Timer per uke og stillingsprosent (full stilling 37,5 timer)',
        head: ['Timer per uke', 'Stillingsprosent', 'Timer per dag'],
        rows: vanlige.map((t) => { const r = beregn({ timer: t }); return [tall(t, 2), pst(r.prosent), tall(r.perDag, 2)]; }),
      },
    },
    {
      h2: 'Lønn i deltidsstilling',
      html: `<p>I en deltidsstilling får du som regel samme lønn per time som en heltidsansatt, men for færre timer. Lønnen regnes da ut som <strong>årslønn i 100 % stilling × stillingsprosent</strong>.</p>
<p>Eksempel: Årslønnen i full stilling er 600 000 kroner, og du har ${pst(exL.prosent)} stilling. Da blir årslønnen din ${kr(exL.arslonn)}, eller ${kr(exL.mndLonn)} i måneden. Vil du se hva du får utbetalt etter skatt, kan du bruke ${a('lonnskalkulator', 'lønnskalkulatoren')}. Har du timelønn, regner ${a('timelonn-kalkulator', 'timelønnskalkulatoren')} om til årslønn.</p>`,
    },
    {
      h2: 'Hva er full stilling?',
      html: `<p>Arbeidsmiljøloven § 10-4 setter grensen for den alminnelige arbeidstiden. Mange tariffavtaler har kortere arbeidstid enn loven, og 37,5 timer i uka er vanlig full stilling. Velg den arbeidstiden som gjelder for deg i kalkulatoren.</p>
<ul>
<li><strong>40 timer i uka:</strong> lovens hovedregel for alminnelig arbeidstid, høyst 9 timer per døgn.</li>
<li><strong>38 timer i uka:</strong> blant annet døgnkontinuerlig skiftarbeid, arbeid på to skift på søn- og helgedager, arbeid minst hver tredje søndag og arbeid som hovedsakelig er om natten.</li>
<li><strong>36 timer i uka:</strong> helkontinuerlig skiftarbeid og arbeid under jord i gruver og tunneler.</li>
</ul>
<p>Står det et annet antall timer i arbeidsavtalen din, kan du velge «Annet antall timer» og skrive det inn.</p>`,
    },
    {
      h2: 'Stillingsprosent for lærere',
      html: `<p>For lærere i kommunal og fylkeskommunal skole regnes ikke stillingen ut fra timer per uke på vanlig måte. Arbeidstidsavtalen SFS 2213 mellom KS og lærerorganisasjonene gir en <strong>årsramme</strong> for undervisning i hvert fag. Årsrammen er antall undervisningstimer i året i en full stilling, oppgitt i enheter på 60 og 45 minutter. Hele årsverket er 1687,5 timer (1650 timer for lærere som er 60 år og eldre).</p>
<p><strong>Stillingsprosent = undervisningstimer i faget ÷ årsrammen for faget × 100</strong>. Underviser du i flere fag, regner du ut prosenten for hvert fag og legger dem sammen.</p>
<p>Teller du undervisningstimer à 45 minutter per uke, ganger du med antall undervisningsuker. Skoleåret har minst ${UKER} skoleuker (opplæringslova § 14-1). Eksempel: 20 timer i uka på barnetrinnet gir 20 × ${UKER} = ${tall(20 * UKER, 0)} timer i året. Med årsrammen ${B.t45} blir det ${pst(barn.prosent)} stilling.</p>
<p>Eksempel fra ungdomstrinnet: 8 timer norsk (årsramme ${usNorsk.t45}) og 10 timer i andre fag (årsramme ${usOvrige.t45}) gir ${pst(us.linjer[0].prosent)} + ${pst(us.linjer[1].prosent)} = ${pst(us.prosent)} stilling.</p>`,
      table: {
        caption: `Årsrammer i SFS 2213 (2026–2027) og full stilling per uke med ${UKER} uker`,
        head: ['Fag og trinn', 'Årsramme (60/45 min)', 'Full stilling, 45 min per uke'],
        rows: ARSRAMMER.map((x) => [x.navn, `${tall(x.t60, 1)} / ${x.t45}`, tall(x.t45 / UKER, 2)]),
      },
    },
    {
      h2: 'Kontaktlærer og andre funksjoner',
      html: `<ul>
<li><strong>Kontaktlærer:</strong> Kontaktlærere får redusert årsrammen for undervisning med minst 28,5/38 årsrammetimer, og med 28,5/38 timer til hvis de er kontaktlærer for 21 elever eller flere.</li>
<li><strong>Ny årsramme ved redusert undervisning:</strong> For lærere med redusert undervisning på grunn av funksjon som kontaktlærer, sosiallærer eller rådgiver brukes årsrammen ${B.t60}/${B.t45} på barnetrinnet, ${usOvrige.t60}/${usOvrige.t45} på ungdomstrinnet og 607,5/810 i videregående.</li>
<li><strong>Små klasser i videregående:</strong> I noen fellesfag, blant annet norsk, engelsk, matematikk, naturfag og samfunnsfag, økes årsrammen med 52,5/70 timer når det er 1–15 elever i klassen.</li>
<li><strong>Ulike årsrammer i samme time:</strong> Underviser du elever fra ulike programmer eller nivåer i samme time, brukes den laveste årsrammen.</li>
<li><strong>Nyutdannede og seniorer:</strong> Lærere har rett til inntil 6 prosent redusert undervisning det første året etter utdanningen og fra året de fyller 57 år, og inntil 12,5 prosent fra året de fyller 60.</li>
</ul>
<p>Årsrammene kan endres lokalt ved enighet. Sjekk derfor arbeidsplanen din og spør tillitsvalgt eller rektor hvis tallene ikke stemmer.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om stillingsprosent',
  faqs: [
    { q: 'Hvordan regner jeg ut stillingsprosent?', a: `Del timene dine per uke på timene i full stilling, og gang med 100. 22,5 timer av 37,5 timer gir ${pst(ex.prosent)}.` },
    { q: 'Hvor mange timer er 80 prosent stilling?', a: `Med 37,5 timer som full stilling er 80 prosent ${tall(exP.timer, 2)} timer i uka, eller ${tall(exP.perDag, 2)} timer per dag over fem dager.` },
    { q: 'Hvor mange timer er en 50 prosent stilling?', a: `${tall(beregn({ kjent: 'prosent', prosent: 50 }).timer, 2)} timer i uka når full stilling er 37,5 timer, og 20 timer når full stilling er 40 timer.` },
    { q: 'Hvordan regner lærere ut stillingsprosent?', a: `Del undervisningstimene i hvert fag på årsrammen for faget i SFS 2213, og legg sammen. Teller du timer à 45 minutter per uke, ganger du først med antall undervisningsuker, vanligvis ${UKER}.` },
    { q: 'Hva er full stilling for en lærer på barnetrinnet?', a: `Årsrammen på barnetrinnet er ${B.t60} timer à 60 minutter eller ${B.t45} timer à 45 minutter. Over ${UKER} uker tilsvarer det ${tall(B.t45 / UKER, 2)} undervisningstimer à 45 minutter i uka.` },
    { q: 'Hvordan regner jeg ut lønn i deltid?', a: `Gang årslønnen i full stilling med stillingsprosenten. 600 000 kroner i ${pst(exL.prosent)} stilling gir ${kr(exL.arslonn)} i året, eller ${kr(exL.mndLonn)} i måneden.` },
  ],

  sources: [
    { name: 'Lovdata: Arbeidsmiljøloven § 10-4 Alminnelig arbeidstid', url: AML },
    { name: 'KS: SFS 2213 avtaletekst og vedlegg 1 (årsrammer), 2026–2027', url: SFS },
    { name: 'KS: Om arbeidstidsavtalen for undervisningspersonalet', url: KS },
    { name: 'Lovdata: Opplæringslova § 14-1 Skolerute og lengda på skoleåret', url: OPPL },
  ],

  next: ['manedslonn-kalkulator', 'timelonn-kalkulator', 'lonnskalkulator'], // "Neste steg" under the result
  more: ['feriepengekalkulator', 'turnuskalkulator', 'ansiennitet-kalkulator', 'loennsutvikling-kalkulator', 'brutto-vs-netto', 'permittering-lonn-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Månedslønn kalkulator', text: 'Gjør om årslønn til månedslønn.', url: `${site}/manedslonn-kalkulator/` },
    { name: 'Timelønn kalkulator', text: 'Gjør om mellom timelønn og årslønn.', url: `${site}/timelonn-kalkulator/` },
    { name: 'Lønnskalkulator', text: 'Se hva du får utbetalt etter skatt.', url: `${site}/lonnskalkulator/` },
  ],
};

export default page;

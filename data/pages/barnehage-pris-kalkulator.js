// All content of https://norskalkulator.com/barnehage-pris-kalkulator/ (new page, owner's request 2026-12-22),
// rendered by components/ToolPage.jsx. Every amount is calculated with lib/barnehage.js (same code as the
// calculator); sources are listed there. New prices: lib/barnehage.js, the text and `updated`.
import { beregn, PERIODER, ANDEL_INNTEKT, MND } from '../../lib/barnehage.js';

const site = 'https://norskalkulator.com';
const UDIR = 'https://www.udir.no/regelverk-og-tilsyn/barnehage/foreldrebetaling/';
const LOV = 'https://lovdata.no/dokument/SF/forskrift/2005-12-16-1478';
const XLSX = 'https://www.udir.no/contentassets/f71d2f763c2c42e1ac94d7b32785a62d/regneeksempel_makspris_2025.xlsx';
const SSB = 'https://www.ssb.no/klass/klassifikasjoner/128';

const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;
const [NAA, NESTE] = PERIODER;
const ja = { kjernetid: true };
const calc = (inntekt, n = 1, extra = {}) => beregn({ inntekt, barn: Array(n).fill(ja), ...extra });
const hoy1 = calc(800000), hoy2 = calc(800000, 2), hoy3 = calc(800000, 3);
const lav1 = calc(400000), lav2 = calc(400000, 2);
const liten = calc(200000, 1);
const grense6 = (NAA.makspris.vanlig * MND) / ANDEL_INNTEKT;

const page = {
  slug: 'barnehage-pris-kalkulator',
  published: '2026-12-22T23:30:00+01:00',
  updated: '2026-12-22T23:30:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Barnehage pris kalkulator – makspris og søskenrabatt',
  description: `Barnehage pris kalkulator: makspris ${kr(NAA.makspris.vanlig)} i måneden, ${kr(hoy2.mnd)} for to barn. Regn ut søskenrabatt, redusert pris og gratis kjernetid.`,
  h1: 'Barnehage pris kalkulator: hva koster barnehagen?',
  breadcrumb: 'Barnehage pris kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Maks barnehagepris er ${kr(NAA.makspris.vanlig).replace(/ /g, '\u00a0')} i måneden, og to barn koster høyst ${kr(hoy2.mnd).replace(/ /g, '\u00a0')}.`,
  calculator: {
    file: 'barnehage', // data/calculators/barnehage.{html,css,ui.js}
    math: 'lib/barnehage.js',
    name: 'Barnehage pris kalkulator',
    description: 'Regner ut foreldrebetaling i barnehage per måned og år med makspris, søskenmoderasjon, 6-prosentregelen og gratis kjernetid.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Makspris i barnehagen',
      html: `<p>Barnehage pris kalkulatoren regner ut hva du skal betale for heltidsplass. Stortinget fastsetter maksprisen, som gjelder både kommunale og private barnehager. Kommunen kan velge å ta mindre. Matpenger kan komme i tillegg.</p>`,
      table: {
        caption: 'Makspris per måned for heltidsplass (Utdanningsdirektoratet)',
        head: ['Hvor', 'Nå', 'Fra 1. august 2027'],
        rows: [
          ['De fleste kommuner', kr(NAA.makspris.vanlig), kr(NESTE.makspris.vanlig)],
          ['Minst sentrale kommuner (sentralitet 5 og 6)', kr(NAA.makspris.distrikt), kr(NESTE.makspris.distrikt)],
          ['Tiltakssonen i Finnmark og Nord-Troms', 'Gratis', 'Gratis'],
        ],
      },
      after: `<p>Du betaler for ${MND} måneder i året. Med makspris blir det ${kr(NAA.makspris.vanlig * MND)} i året for ett barn.</p>`,
    },
    {
      h2: 'Søskenrabatt og lav inntekt: eksempler',
      html: '<p>Har du flere barn i barnehage i samme kommune, får barn nummer to minst 30 prosent rabatt, og barn nummer tre og flere går gratis. Barn nummer to er det nest eldste barnet i barnehagen. Tabellen gjelder barn fra 2 til 5 år i en vanlig kommune.</p>',
      table: {
        caption: 'Pris per måned nå, uten matpenger',
        head: ['Barn i barnehage', 'Inntekt 800 000 kr', 'Inntekt 400 000 kr'],
        rows: [1, 2, 3].map((n) => [`${n} barn`, kr(calc(800000, n).mnd), kr(calc(400000, n).mnd)]),
      },
    },
    {
      h2: 'Redusert foreldrebetaling og gratis kjernetid',
      html: `<p>En barnehageplass skal ikke koste mer enn ${ANDEL_INNTEKT * 100} prosent av husholdningens inntekt. Med dagens makspris får du redusert pris når inntekten er under ${kr(grense6)}. Med 200 000 kr i inntekt blir prisen for ett barn fra 2 til 5 år ${kr(liten.mnd)} i måneden.</p>
<p>Barn fra 2 til 5 år har rett til 20 timer gratis per uke når inntekten er lavere enn ${kr(NAA.grense)}. Fra 1. august 2027 øker grensen til ${kr(NESTE.grense)}. Kalkulatoren bruker Udirs regnemåte: da betaler du 25/45 av prisen for en heltidsplass. Retten gjelder fra 1. august det året barnet fyller to.</p>
<p>Inntekten er samlet personinntekt og skattepliktig kapitalinntekt i husholdningen. Barnetrygd, kontantstøtte og barnebidrag teller ikke med. Du søker i kommunen der barnet er folkeregistrert.</p>`,
    },
    {
      h2: 'Slik regner barnehage pris kalkulatoren',
      html: `<ol>
<li>Prisen for én plass er maksprisen, eller ${ANDEL_INNTEKT * 100} prosent av inntekten delt på ${MND} hvis det er lavere.</li>
<li>Søskenrabatten trekkes fra etterpå: 30 prosent for barn nummer to, og gratis fra barn nummer tre.</li>
<li>Har husholdningen lav inntekt, betaler du 25/45 for barn fra 2 til 5 år.</li>
<li>Matpenger legges til, og årsprisen er månedsprisen ganger ${MND}.</li>
</ol>
<p>Deltidsplass har lavere pris, og den setter kommunen selv. Se også ${a('barnetrygd-kalkulator', 'barnetrygdkalkulatoren')} og ${a('kontantstotte-kalkulator', 'kontantstøttekalkulatoren')}.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om barnehagepris',
  faqs: [
    { q: 'Hva koster barnehage i måneden?', a: `Maksprisen er ${kr(NAA.makspris.vanlig)} i måneden for heltidsplass. I de minst sentrale kommunene er den ${kr(NAA.makspris.distrikt)}, og i tiltakssonen i Finnmark og Nord-Troms er barnehagen gratis.` },
    { q: 'Hva koster barnehage for 2 barn?', a: `Med makspris koster to barn ${kr(hoy2.mnd)} i måneden: ${kr(NAA.makspris.vanlig)} for det eldste og 70 prosent av det for det andre.` },
    { q: 'Hva koster barnehage for 3 barn?', a: `${kr(hoy3.mnd)} i måneden med makspris, fordi det tredje barnet går gratis.` },
    { q: 'Hvor mange måneder betaler man for barnehage?', a: `${MND} måneder i året.` },
    { q: 'Når får man gratis kjernetid i barnehagen?', a: `Barn fra 2 til 5 år får 20 timer gratis per uke når husholdningens inntekt er lavere enn ${kr(NAA.grense)}.` },
    { q: 'Hvem får redusert barnehagepris?', a: `Husholdninger der en plass ville kostet mer enn ${ANDEL_INNTEKT * 100} prosent av inntekten. Med dagens makspris gjelder det inntekter under ${kr(grense6)}.` },
    { q: 'Blir barnehagen billigere i 2027?', a: `Ja. Ifølge Utdanningsdirektoratet går maksprisen ned til ${kr(NESTE.makspris.vanlig)} fra 1. august 2027, og til ${kr(NESTE.makspris.distrikt)} i de minst sentrale kommunene.` },
    { q: 'Må jeg søke om redusert betaling?', a: 'Ja. Du søker kommunen der barnet er folkeregistrert om redusert foreldrebetaling og gratis kjernetid.' },
  ],

  sources: [
    { name: 'Utdanningsdirektoratet: Foreldrebetaling og moderasjonsordninger', url: UDIR },
    { name: 'Lovdata: Forskrift om foreldrebetaling i barnehager', url: LOV },
    { name: 'Utdanningsdirektoratet: Regneeksempel for foreldrebetaling (Excel)', url: XLSX },
    { name: 'SSB: Sentralitetsindeksen', url: SSB },
  ],

  next: ['barnetrygd-kalkulator', 'kontantstotte-kalkulator', 'budsjett-kalkulator'],
  more: ['foreldrepenger-kalkulator', 'barnebidrag-kalkulator', 'sykepenger-kalkulator', 'pleiepenger-kalkulator', 'lonnskalkulator', 'sparekalkulator'],

  related: [
    { name: 'Barnetrygd kalkulator', text: 'Barnetrygd per måned og år.', url: `${site}/barnetrygd-kalkulator/` },
    { name: 'Kontantstøtte kalkulator', text: 'Støtte uten barnehageplass.', url: `${site}/kontantstotte-kalkulator/` },
    { name: 'Budsjett kalkulator', text: 'Sett opp familiebudsjettet.', url: `${site}/budsjett-kalkulator/` },
  ],
};

export default page;

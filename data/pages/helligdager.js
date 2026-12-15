// All content of https://norskalkulator.com/helligdager/ (new page, owner's request 2026-12-15), rendered by
// components/ToolPage.jsx. Every date is calculated with lib/datoer.js, the same functions the calculator uses.
// NEW YEAR: change AAR below; the tables and examples follow.
import { leggTil, helligdager, friHverdager, inneklemteDager, arbeidsdager, paaskedag, ukedag, datoTekst, datoKort, ukedagNr } from '../../lib/datoer.js';

const site = 'https://norskalkulator.com';
const LOV = 'https://lovdata.no/dokument/NL/lov/1995-02-24-12';
const LOV_MAI = 'https://lovdata.no/dokument/NL/lov/1947-04-26-1';
const SNL = 'https://snl.no/p%C3%A5ske';
const AAR = 2026;
const NESTE = AAR + 1;

const stor = (s) => s[0].toUpperCase() + s.slice(1);
const tabell = (aar) => helligdager(aar).map((h) => [h.navn, stor(ukedag(h.dato)), datoKort(h.dato)]);
const liste = (ds) => ds.map((d) => `${ukedag(d)} ${datoTekst(d)}`).join(' og ');
const og = (a) => a.join(', ').replace(/, ([^,]*)$/, ' og $1');
const navn = (h) => h.navn.replace(/ \(.*\)$/, '').replace(/^Offentlig høytidsdag$/, '1. mai').replace(/^Grunnlovsdag$/, '17. mai');
// two holidays on the same date (17 May and 2. pinsedag in 2027), as "Grunnlovsdag og 2. pinsedag"
const samme = (aar) => { const l = helligdager(aar); const d = l.find((h, i) => l.some((k, j) => j !== i && +k.dato === +h.dato)); return d ? og(l.filter((k) => +k.dato === +d.dato).map(navn)) : ''; };
// holidays that land on a weekend this year (1. påskedag and 1. pinsedag are always Sundays, so not news)
const helg = (aar) => helligdager(aar).filter((h) => ukedagNr(h.dato) >= 6 && !/^1\. (påske|pinse)dag$/.test(h.navn)).map(navn);
const p = paaskedag(AAR);
const pn = paaskedag(NESTE);
const paaskeAar = Array.from({ length: 5 }, (_, i) => NESTE + i);

const page = {
  slug: 'helligdager',
  published: '2026-12-15T12:00:00+01:00',
  updated: '2026-12-15T12:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: `Helligdager ${AAR} og ${NESTE} – alle røde dager i Norge`,
  description: `Alle helligdager og røde dager i Norge i ${AAR} og ${NESTE}, med dato og ukedag. Se når påsken er, antall arbeidsdager og inneklemte dager.`,
  h1: `Helligdager ${AAR} og ${NESTE}`,
  breadcrumb: 'Helligdager',
  category: { name: 'Matematikk', url: `${site}/kategori/matematikk/` },
  intro: `Norge har 12 helligdager og offisielle høytidsdager i året, i tillegg til alle søndager. I ${AAR} faller ${friHverdager(AAR)} av dem på en hverdag, og året har ${arbeidsdager(AAR)} arbeidsdager. Velg et år under for å se alle de røde dagene, og hvor lenge det er til neste helligdag.`,
  calculator: {
    file: 'helligdager', // data/calculators/helligdager.{html,css,ui.js}
    math: 'lib/datoer.js',
    name: 'Helligdager i Norge',
    description: 'Viser alle helligdager i Norge for et valgt år, neste helligdag, antall arbeidsdager og inneklemte dager.',
    category: 'UtilitiesApplication',
  },

  sections: [
    {
      h2: `Helligdager i ${AAR}`,
      html: `<p>1. påskedag er ${datoTekst(p)} i ${AAR}. ${helg(AAR).length ? `${og(helg(AAR))} faller på en lørdag eller søndag.` : ''} Totalt får du ${friHverdager(AAR)} røde dager på hverdager.</p>`,
      table: { caption: `Alle helligdager i Norge i ${AAR}`, head: ['Helligdag', 'Ukedag', 'Dato'], rows: tabell(AAR) },
    },
    {
      h2: `Helligdager i ${NESTE}`,
      html: `<p>I ${NESTE} er 1. påskedag ${datoTekst(pn)}.${samme(NESTE) ? ` ${samme(NESTE)} faller på samme dag.` : ''} ${helg(NESTE).length ? `${og(helg(NESTE))} faller på en lørdag eller søndag. ` : ''}Derfor har ${NESTE} ${friHverdager(NESTE)} røde dager på hverdager, og ${arbeidsdager(NESTE)} arbeidsdager.</p>`,
      table: { caption: `Alle helligdager i Norge i ${NESTE}`, head: ['Helligdag', 'Ukedag', 'Dato'], rows: tabell(NESTE) },
    },
    {
      h2: 'Hvilke dager er helligdager i Norge?',
      html: `<p>Helligdagene står i helligdagsloven. Der er alle søndager helligdager, i tillegg til 1. nyttårsdag, skjærtorsdag, langfredag, 1. og 2. påskedag, Kristi himmelfartsdag, 1. og 2. pinsedag og 1. og 2. juledag. 1. mai og 17. mai er ikke helligdager, men offentlige høytidsdager etter en egen lov. I praksis er de røde dager på samme måte.</p>
<p><strong>Julaften og nyttårsaften er ikke helligdager.</strong> Mange har fri fra midt på dagen, men det følger av tariffavtaler og avtaler på arbeidsplassen, ikke av loven. Det samme gjelder påskeaften og pinseaften.</p>`,
    },
    {
      h2: 'Når er påsken?',
      html: `<p>Påsken flytter seg fra år til år. 1. påskedag er første søndag etter første fullmåne etter vårjevndøgn, og faller alltid mellom 22. mars og 25. april. Mange av de andre helligdagene følger påsken: skjærtorsdag er tre dager før, Kristi himmelfartsdag 39 dager etter og 1. pinsedag 49 dager etter 1. påskedag.</p>
<p>1. påskedag de neste årene: ${paaskeAar.map((y) => `${y}: ${datoTekst(paaskedag(y))}`).join(', ')}.</p>`,
    },
    {
      h2: `Arbeidsdager og inneklemte dager i ${AAR}`,
      html: `<p>${AAR} har ${arbeidsdager(AAR)} arbeidsdager når du jobber mandag til fredag. Det er alle hverdagene i året, minus de ${friHverdager(AAR)} helligdagene som faller på en hverdag.</p>
<p>En inneklemt dag er en arbeidsdag mellom en rød dag og en helg. I ${AAR} er det ${inneklemteDager(AAR).length === 1 ? 'én inneklemt dag' : `${inneklemteDager(AAR).length} inneklemte dager`}: ${liste(inneklemteDager(AAR))}. Tar du fri da, får du en langhelg med bare én feriedag. I ${NESTE} er ${liste(inneklemteDager(NESTE))} inneklemt.</p>
<p>Vil du telle dager mellom to datoer, kan du bruke <a href="${site}/dato-kalkulator/">datokalkulatoren</a>.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om helligdager',
  faqs: [
    { q: `Hvor mange helligdager er det i ${AAR}?`, a: `Det er 12 helligdager og offentlige høytidsdager i ${AAR}, i tillegg til alle søndager. ${friHverdager(AAR)} av dem faller på en hverdag.` },
    { q: `Når er påsken ${AAR}?`, a: `Skjærtorsdag er ${datoTekst(leggTil(p, -3))}, langfredag ${datoTekst(leggTil(p, -2))}, 1. påskedag ${datoTekst(p)} og 2. påskedag ${datoTekst(leggTil(p, 1))} ${AAR}.` },
    { q: 'Er julaften en helligdag?', a: 'Nei. Julaften og nyttårsaften er ikke helligdager etter loven. Mange har likevel fri hele eller deler av dagen etter tariffavtale eller avtale med arbeidsgiver.' },
    { q: 'Er 1. mai og 17. mai helligdager?', a: 'De er offentlige høytidsdager, ikke helligdager. De står i en egen lov, men i praksis er de røde dager på samme måte som helligdagene.' },
    { q: `Hvor mange arbeidsdager er det i ${AAR}?`, a: `${AAR} har ${arbeidsdager(AAR)} arbeidsdager fra mandag til fredag, når helligdagene er trukket fra. ${NESTE} har ${arbeidsdager(NESTE)}.` },
    { q: `Hvilke dager er inneklemte i ${AAR}?`, a: `${stor(liste(inneklemteDager(AAR)))} ${AAR} er inneklemte dager.` },
  ],

  sources: [
    { name: 'Lovdata: Lov om helligdager og helligdagsfred (helligdagsloven)', url: LOV },
    { name: 'Lovdata: Lov om 1. og 17. mai som høgtidsdager', url: LOV_MAI },
    { name: 'Store norske leksikon: Påske', url: SNL },
  ],

  related: [
    { name: 'Hvilken uke er det', text: 'Se dagens ukenummer og alle ukene i året.', url: `${site}/hvilken-uke-er-det/` },
    { name: 'Ukekalkulator', text: 'Finn antall uker mellom to datoer.', url: `${site}/ukekalkulator/` },
    { name: 'Hvor mange ukedager er det i et år', text: 'Se antall arbeidsdager og ukedager i året.', url: `${site}/hvor-mange-ukedager-er-det-i-et-ar/` },
    { name: 'Hvor mange uker er det til jul', text: 'Se hvor mange uker og dager det er igjen til julaften.', url: `${site}/hvor-mange-uker-er-det-til-jul/` },
    { name: 'Dato kalkulator', text: 'Legg til eller trekk fra dager, og finn dager mellom to datoer.', url: `${site}/dato-kalkulator/` },
    { name: 'Feriepengekalkulator', text: 'Regn ut feriepengene dine.', url: `${site}/feriepengekalkulator/` },
  ],
};

export default page;

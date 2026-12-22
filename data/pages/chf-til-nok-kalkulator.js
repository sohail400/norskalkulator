// All content of https://norskalkulator.com/chf-til-nok-kalkulator/ (new page, owner's request 2026-12-22), rendered
// by components/ToolPage.jsx. Rates: Norges Bank (data.norges-bank.no), which quotes CHF per 100 (lib/chf.js divides
// by 100). Every figure in the text comes from the snapshot data/chf.json (node scripts/make-chf.mjs) and carries its
// date; in the browser the calculator and the amount table switch to today's rate. Facts about the rates (midtkurs,
// ca. kl. 16, not binding) as on /valuta-kalkulator/; the 25 000 kr rule from toll.no/no/varer/valuta/ (checked
// 2026-12-22). Change `updated` only when the content really changes.
import fs from 'fs';
import path from 'path';

const site = 'https://norskalkulator.com';
const NB = 'https://www.norges-bank.no/tema/Statistikk/Valutakurser/';
const NBAPI = 'https://www.norges-bank.no/tema/Statistikk/apne-data/';

const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/chf.json'), 'utf8'));
const nf = (v, d) => v.toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[\s\u00a0\u202f]/g, ' ');
const kr = (v) => nf(v, v >= 100000 ? 0 : 2);
const k4 = (v) => nf(v, 4);
const datoTxt = (iso) => { const [a, m, d] = iso.split('-'); return `${Number(d)}.${Number(m)}.${a}`; };
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const mndTxt = (ym) => { const [a, m] = ym.split('-'); return `${MND[Number(m) - 1]} ${a}`; };
const dato = datoTxt(data.dato);
const chf = data.kurs;
const aar = data.aar;
const [forsteAar, forsteKurs] = aar[0];
const [sisteAar, sisteKurs] = aar[aar.length - 1];
const hoy = aar.reduce((m, r) => (r[1] > m[1] ? r : m));
const lav = aar.reduce((m, r) => (r[1] < m[1] ? r : m));
const mnd = data.maaned;
const CHF_RADER = [1, 10, 25, 50, 100, 150, 500, 1000, 5000, 50000];
const NOK_RADER = [10, 100, 500, 1000, 2000, 5000, 10000, 100000, 500000, 1000000];

const page = {
  slug: 'chf-til-nok-kalkulator',
  published: '2026-12-22T22:00:00+01:00',
  updated: '2026-12-22T22:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'CHF til NOK kalkulator – sveitsiske franc til kroner',
  description: `CHF til NOK: 1 sveitsisk franc var ${k4(chf)} kr per ${dato} (Norges Bank). Regn om franc og kroner med dagens kurs, og se tabeller og historikk.`,
  h1: 'CHF til NOK kalkulator – sveitsiske franc til kroner',
  breadcrumb: 'CHF til NOK kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `1 sveitsisk franc var ${k4(chf)} kroner per ${dato}, så 100 franc er ${kr(100 * chf).replace(/ /g, '\u00a0')}\u00a0kroner.`,
  calculator: {
    file: 'chf', // data/calculators/chf.{html,css,ui.js}
    math: 'lib/chf.js',
    data: 'data/chf.json',
    name: 'CHF til NOK kalkulator',
    description: 'Omregner mellom sveitsiske franc (CHF) og norske kroner (NOK) med dagens valutakurs fra Norges Bank, med endring siden forrige bankdag og valgfritt påslag.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Hva er en sveitsisk franc i kroner?',
      html: `<p>Kalkulatoren regner om CHF til NOK begge veier med kursen fra Norges Bank. Per ${dato} var 1 sveitsisk franc ${k4(chf)} kroner. Tabellen viser vanlige beløp. Når siden er lastet inn, oppdateres kalkulatoren og tabellen med den nyeste kursen.</p>`,
      table: {
        caption: `CHF til kroner ${dato} (Norges Bank)`,
        head: ['Franc', 'Kroner', 'Kroner', 'Franc'],
        rows: CHF_RADER.map((u, i) => [`${nf(u, 0)} CHF`, `${kr(u * chf)} kr`, `${nf(NOK_RADER[i], 0)} kr`, `${kr(NOK_RADER[i] / chf)} CHF`]),
      },
    },
    {
      h2: 'Slik regner du om franc til kroner',
      html: `<p>Norges Bank oppgir franckursen som antall kroner for 100 franc. Kalkulatoren deler på 100, så du ser prisen på 1 franc.</p>
<ul>
<li><strong>Franc til kroner:</strong> beløp × kurs. 250 franc × ${k4(chf)} = ${kr(250 * chf)} kroner.</li>
<li><strong>Kroner til franc:</strong> beløp ÷ kurs. 5 000 kroner ÷ ${k4(chf)} = ${kr(5000 / chf)} franc.</li>
</ul>
<p>Eksemplene bruker kursen fra ${dato}.</p>`,
    },
    {
      h2: 'Franckursen de siste 12 månedene',
      html: '<p>Tabellen viser gjennomsnittlig franckurs per måned, beregnet av Norges Bank.</p>',
      table: {
        caption: 'Gjennomsnittlig kurs for 1 CHF per måned (Norges Bank)',
        head: ['Måned', '1 CHF i kroner'],
        rows: [...mnd].reverse().map(([ym, v]) => [mndTxt(ym).replace(/^./, (c) => c.toUpperCase()), `${k4(v)} kr`]),
      },
    },
    {
      h2: `Franckursen fra ${forsteAar} til ${sisteAar}`,
      html: `<p>I ${forsteAar} kostet 1 franc i snitt ${k4(forsteKurs)} kroner. Høyest i perioden var snittet i ${hoy[0]}, med ${k4(hoy[1])} kroner, og lavest i ${lav[0]}, med ${k4(lav[1])} kroner. I ${sisteAar} var snittet ${k4(sisteKurs)} kroner.</p>`,
      table: {
        caption: 'Gjennomsnittlig kurs for 1 CHF per år (Norges Bank)',
        head: ['År', '1 CHF i kroner', '1 000 kr i franc'],
        rows: [...aar].reverse().map(([a, v]) => [a, `${k4(v)} kr`, `${kr(1000 / v)} CHF`]),
      },
    },
    {
      h2: 'Hvorfor får jeg en annen kurs i banken?',
      html: `<p>Norges Banks valutakurser er midtkurser, altså midtpunktet mellom kjøps- og salgskursen i markedet der bankene handler med hverandre. Kursene er ment som en indikasjon og er ikke bindende for Norges Bank eller bankene.</p>
<p>Når du veksler til franc, betaler med kort i Sveits eller sender penger dit, får du bankens eller kortselskapets kurs. Den har som regel et påslag, og noen tar gebyr i tillegg. Legg inn påslaget i kalkulatoren for å se omtrent hva du får.</p>
<p>Norges Bank publiserer nye kurser på bankdager, ca. kl. 16.00. I helger og på helligdager gjelder kursen fra siste bankdag. Skal du regne om andre valutaer, bruk <a href="${site}/valuta-kalkulator/">valutakalkulatoren</a> eller <a href="${site}/euro-til-kroner-kalkulator/">euro til kroner kalkulatoren</a>.</p>`,
    },
    {
      h2: 'Tar du med franc over grensen?',
      html: '<p>Har du med deg valuta eller andre betalingsmidler som til sammen er verdt mer enn 25 000 norske kroner, til eller fra Norge, må du melde fra til Tolletaten før du reiser. Det er ikke forbudt, og du skal ikke betale avgift av beløpet. Se Tolletatens side om valuta.</p>',
    },
  ],

  faqTitle: 'Spørsmål og svar om CHF til NOK',
  faqs: [
    { q: 'Hva er CHF?', a: 'CHF er valutakoden for sveitsiske franc, pengene i Sveits og Liechtenstein.' },
    { q: 'Hvor mye er 1 CHF i norske kroner?', a: `Per ${dato} var 1 sveitsisk franc ${k4(chf)} kroner, ifølge Norges Bank. Kalkulatoren viser alltid nyeste kurs.` },
    { q: 'Hvor mye er 100 franc i kroner?', a: `Med kursen fra ${dato} er 100 franc ${kr(100 * chf)} kroner.` },
    { q: 'Hvor mye er 1 000 sveitsiske franc i kroner?', a: `Med kursen fra ${dato} er 1 000 franc ${kr(1000 * chf)} kroner.` },
    { q: 'Hvor mange franc får jeg for 1 000 kroner?', a: `Med kursen fra ${dato} gir 1 000 kroner ${kr(1000 / chf)} franc, før påslag og gebyr.` },
    { q: 'Når oppdateres franckursen?', a: 'Norges Bank publiserer nye kurser på bankdager, ca. kl. 16.00. I helger og på helligdager gjelder kursen fra siste bankdag.' },
    { q: 'Hva var franckursen i snitt i fjor?', a: `I ${sisteAar} kostet 1 franc i snitt ${k4(sisteKurs)} kroner, ifølge Norges Bank.` },
    { q: 'Hvorfor står franc oppgitt per 100 hos Norges Bank?', a: `Norges Bank oppgir noen valutaer per 100 enheter. For franc betyr ${kr(100 * chf)} kroner per 100 franc det samme som ${k4(chf)} kroner for 1 franc.` },
    { q: 'Må jeg melde fra om jeg tar med franc til Sveits?', a: 'Bare hvis du har med deg valuta og andre betalingsmidler verdt mer enn 25 000 norske kroner. Da må du melde fra til Tolletaten før du reiser.' },
  ],

  sources: [
    { name: 'Norges Bank: Valutakurser', url: NB },
    { name: 'Norges Bank: Kursen for sveitsiske franc (CHF)', url: `${NB}?tab=currency&id=CHF` },
    { name: 'Norges Bank: Åpne data (valutakurser, API)', url: NBAPI },
    { name: 'Tolletaten: Grensen for å ta med valuta', url: 'https://www.toll.no/no/varer/valuta/' },
  ],

  next: ['valuta-kalkulator', 'euro-til-kroner-kalkulator', 'reiseforsikring-kalkulator'], // "Neste steg" under the result
  more: ['dollar-til-nok-kalkulator', 'pund-til-nok-kalkulator', 'sek-til-nok-kalkulator', 'gullkalkulator', 'iban-kalkulator', 'toll-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Valuta kalkulator', text: 'Alle valutaer fra Norges Bank.', url: `${site}/valuta-kalkulator/` },
    { name: 'Dollar til NOK kalkulator', text: 'Omregn amerikanske dollar.', url: `${site}/dollar-til-nok-kalkulator/` },
    { name: 'Euro til kroner kalkulator', text: 'Omregn euro og kroner.', url: `${site}/euro-til-kroner-kalkulator/` },
  ],
};

export default page;

// All content of https://norskalkulator.com/dollar-til-nok-kalkulator/ (new page, owner's request 2026-12-20), rendered
// by components/ToolPage.jsx. Rates: Norges Bank (data.norges-bank.no). Every figure in the text comes from the snapshot
// data/dollar.json (node scripts/make-dollar.mjs) and carries its date; in the browser the calculator and the
// amount table switch to today's rate. Facts about the rates (midtkurs, ca. kl. 16, not binding) as on
// /valuta-kalkulator/, checked on norges-bank.no 2026-12-19. Change `updated` only when the content really changes.
import fs from 'fs';
import path from 'path';

const site = 'https://norskalkulator.com';
const NB = 'https://www.norges-bank.no/tema/Statistikk/Valutakurser/';
const NBAPI = 'https://www.norges-bank.no/tema/Statistikk/apne-data/';

const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/dollar.json'), 'utf8'));
const nf = (v, d) => v.toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[\s\u00a0\u202f]/g, ' ');
const kr = (v) => nf(v, v >= 100000 ? 0 : 2);
const k4 = (v) => nf(v, 4);
const datoTxt = (iso) => { const [a, m, d] = iso.split('-'); return `${Number(d)}.${Number(m)}.${a}`; };
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const mndTxt = (ym) => { const [a, m] = ym.split('-'); return `${MND[Number(m) - 1]} ${a}`; };
const dato = datoTxt(data.dato);
const usd = data.kurs;
const aar = data.aar;
const [forsteAar, forsteKurs] = aar[0];
const [sisteAar, sisteKurs] = aar[aar.length - 1];
const hoy = aar.reduce((m, r) => (r[1] > m[1] ? r : m));
const lav = aar.reduce((m, r) => (r[1] < m[1] ? r : m));
const mnd = data.maaned;
const USD_RADER = [1, 10, 25, 50, 100, 150, 500, 1000, 5000, 50000];
const NOK_RADER = [10, 100, 500, 1000, 2000, 5000, 10000, 100000, 500000, 1000000];

const page = {
  slug: 'dollar-til-nok-kalkulator',
  published: '2026-12-20T07:00:00+01:00',
  updated: '2026-12-20T07:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Dollar til NOK kalkulator – dagens dollarkurs',
  description: `Regn om dollar til norske kroner og kroner til dollar med dagens kurs fra Norges Bank. 1 USD var ${k4(usd)} kr per ${dato}. Med tabeller og historikk.`,
  h1: 'Dollar til NOK kalkulator',
  breadcrumb: 'Dollar til NOK kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Ifølge Norges Bank var 1 amerikansk dollar ${k4(usd)} norske kroner per ${dato}. Da er 100 dollar ${kr(100 * usd)} kroner og 1 000 dollar ${kr(1000 * usd)} kroner. Kalkulatoren henter dagens kurs automatisk. Banker og vekslingskontor gir litt dårligere kurs enn Norges Banks midtkurs.`,
  calculator: {
    file: 'dollar', // data/calculators/dollar.{html,css,ui.js}
    math: 'lib/dollar.js',
    data: 'data/dollar.json',
    name: 'Dollar til NOK kalkulator',
    description: 'Omregner mellom amerikanske dollar (USD) og norske kroner (NOK) med dagens valutakurs fra Norges Bank, med endring siden forrige bankdag og valgfritt påslag.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Hvor mye er en dollar i norske kroner?',
      html: `<p>Per ${dato} var 1 dollar ${k4(usd)} kroner, ifølge Norges Bank. Tabellen viser vanlige beløp begge veier. Når siden er lastet inn, oppdateres kalkulatoren og tabellen med den nyeste kursen.</p>`,
      table: {
        caption: `Dollar til kroner ${dato} (Norges Bank)`,
        head: ['Dollar', 'Kroner', 'Kroner', 'Dollar'],
        rows: USD_RADER.map((u, i) => [`${nf(u, 0)} USD`, `${kr(u * usd)} kr`, `${nf(NOK_RADER[i], 0)} kr`, `${kr(NOK_RADER[i] / usd)} USD`]),
      },
    },
    {
      h2: 'Slik regner du om dollar til kroner',
      html: `<p>Norges Bank oppgir dollarkursen som antall kroner for 1 dollar.</p>
<ul>
<li><strong>Dollar til kroner:</strong> beløp × kurs. 250 dollar × ${k4(usd)} = ${kr(250 * usd)} kroner.</li>
<li><strong>Kroner til dollar:</strong> beløp ÷ kurs. 5 000 kroner ÷ ${k4(usd)} = ${kr(5000 / usd)} dollar.</li>
</ul>
<p>Eksemplene bruker kursen fra ${dato}. Handler du på en amerikansk nettbutikk, kommer det ofte frakt, toll og merverdiavgift i tillegg til prisen i dollar.</p>`,
    },
    {
      h2: 'Dollarkursen de siste 12 månedene',
      html: '<p>Tabellen viser gjennomsnittlig dollarkurs per måned, beregnet av Norges Bank.</p>',
      table: {
        caption: 'Gjennomsnittlig dollarkurs per måned (Norges Bank)',
        head: ['Måned', '1 USD i kroner'],
        rows: [...mnd].reverse().map(([ym, v]) => [mndTxt(ym).replace(/^./, (c) => c.toUpperCase()), `${k4(v)} kr`]),
      },
    },
    {
      h2: `Dollarkursen fra ${forsteAar} til ${sisteAar}`,
      html: `<p>I ${forsteAar} kostet en dollar i snitt ${k4(forsteKurs)} kroner. Høyest i perioden var snittet i ${hoy[0]}, med ${k4(hoy[1])} kroner, og lavest i ${lav[0]}, med ${k4(lav[1])} kroner. I ${sisteAar} var snittet ${k4(sisteKurs)} kroner.</p>`,
      table: {
        caption: 'Gjennomsnittlig dollarkurs per år (Norges Bank)',
        head: ['År', '1 USD i kroner', '1 000 kr i dollar'],
        rows: [...aar].reverse().map(([a, v]) => [a, `${k4(v)} kr`, `${kr(1000 / v)} USD`]),
      },
    },
    {
      h2: 'Hvorfor får jeg en annen kurs i banken?',
      html: `<p>Norges Banks valutakurser er midtkurser, altså midtpunktet mellom kjøps- og salgskursen i markedet der bankene handler med hverandre. Norges Bank skriver at kursene er ment som en indikasjon og ikke er bindende for Norges Bank eller bankene.</p>
<p>Når du veksler penger, betaler med kort i USA eller sender penger dit, får du bankens eller kortselskapets kurs. Den har som regel et påslag, og noen tar gebyr i tillegg. Legg inn påslaget i kalkulatoren for å se omtrent hva du får.</p>
<p>Norges Bank publiserer nye kurser på bankdager, ca. kl. 16.00. I helger og på helligdager gjelder kursen fra siste bankdag. Skal du regne om andre valutaer, bruk <a href="${site}/valuta-kalkulator/">valutakalkulatoren</a>.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om dollar og kroner',
  faqs: [
    { q: 'Hvor mye er 1 dollar i norske kroner?', a: `Per ${dato} var 1 amerikansk dollar ${k4(usd)} kroner, ifølge Norges Bank. Kalkulatoren viser alltid dagens kurs.` },
    { q: 'Hvor mye er 100 dollar i kroner?', a: `Med kursen fra ${dato} er 100 dollar ${kr(100 * usd)} kroner.` },
    { q: 'Hvor mye er 1 000 dollar i norske kroner?', a: `Med kursen fra ${dato} er 1 000 dollar ${kr(1000 * usd)} kroner.` },
    { q: 'Hvor mange dollar får jeg for 1 000 kroner?', a: `Med kursen fra ${dato} gir 1 000 kroner ${kr(1000 / usd)} dollar, før påslag og gebyr.` },
    { q: 'Når oppdateres dollarkursen?', a: 'Norges Bank publiserer nye kurser på bankdager, ca. kl. 16.00. I helger og på helligdager gjelder kursen fra siste bankdag.' },
    { q: 'Hva var dollarkursen i snitt i fjor?', a: `I ${sisteAar} kostet 1 dollar i snitt ${k4(sisteKurs)} kroner, ifølge Norges Bank.` },
  ],

  sources: [
    { name: 'Norges Bank: Valutakurser', url: NB },
    { name: 'Norges Bank: Åpne data (valutakurser, API)', url: NBAPI },
  ],

  next: ['valuta-kalkulator', 'toll-kalkulator', 'reiseforsikring-kalkulator'], // "Neste steg" under the result
  more: ['euro-til-kroner-kalkulator', 'pund-til-nok-kalkulator', 'sek-til-nok-kalkulator', 'bitcoin-kalkulator-nok', 'gullkalkulator', 'iban-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Valuta kalkulator', text: 'Alle valutaer fra Norges Bank.', url: `${site}/valuta-kalkulator/` },
    { name: 'Euro til kroner kalkulator', text: 'Omregn euro og kroner.', url: `${site}/euro-til-kroner-kalkulator/` },
    { name: 'Pund til NOK kalkulator', text: 'Omregn britiske pund.', url: `${site}/pund-til-nok-kalkulator/` },
  ],
};

export default page;

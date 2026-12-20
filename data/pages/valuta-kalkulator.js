// All content of https://norskalkulator.com/valuta-kalkulator/ (new page, owner's request 2026-12-19), rendered by
// components/ToolPage.jsx. Rates: Norges Bank (data.norges-bank.no). The figures in the text come from the snapshot
// data/valuta.json (node scripts/make-valuta.mjs) and always carry its date; in the browser the calculator and the rate
// table switch to today's rates. Facts about the rates (midtkurs, ca. kl. 16, not binding, BGN → euro) checked on
// norges-bank.no 2026-12-19. Change `updated` only when the content really changes.
import fs from 'fs';
import path from 'path';
import { POPULAER, kurs, omregn } from '../../lib/valuta.js';

const site = 'https://norskalkulator.com';
const NB = 'https://www.norges-bank.no/tema/Statistikk/Valutakurser/';
const NBAPI = 'https://www.norges-bank.no/tema/Statistikk/apne-data/';

const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/valuta.json'), 'utf8'));
const nf = (v, d) => v.toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[\s\u00a0\u202f]/g, ' ');
const kr = (v) => nf(v, 2);
const kursTxt = (v) => { const d = v >= 100 ? 2 : Math.min(8, Math.max(2, 3 - Math.floor(Math.log10(v)))); return nf(v, d); };
const [aa, mm, dd] = data.dato.split('-');
const dato = `${Number(dd)}.${Number(mm)}.${aa}`;
const K = (k) => data.kurser[k];
const usd = kurs(data, 'USD');
const eur = kurs(data, 'EUR');
const eurUsd = omregn(data, 1, 'EUR', 'USD');
const antall = Object.keys(data.kurser).length;
const tabell = POPULAER.filter((k) => K(k));

const page = {
  slug: 'valuta-kalkulator',
  published: '2026-12-19T22:00:00+01:00',
  updated: '2026-12-19T22:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Valuta kalkulator – dagens valutakurser fra Norges Bank',
  description: `Regn om mellom kroner, dollar, euro, pund, zloty og ${antall - 4} andre valutaer med dagens kurs fra Norges Bank. Se omvendt kurs, endring og påslag.`,
  h1: 'Valuta kalkulator',
  breadcrumb: 'Valuta kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `Skriv inn beløpet, velg valuta du har og valuta du vil ha. Kalkulatoren regner om med Norges Banks valutakurs for siste bankdag. Per ${dato} var 1 amerikansk dollar ${kursTxt(usd)} kroner og 1 euro ${kursTxt(eur)} kroner. Kursen er en midtkurs, så banker og vekslingskontor gir litt dårligere kurs.`,
  calculator: {
    file: 'valuta', // data/calculators/valuta.{html,css,ui.js}
    math: 'lib/valuta.js',
    data: 'data/valuta.json',
    name: 'Valuta kalkulator',
    description: `Omregner mellom norske kroner og ${antall} utenlandske valutaer med dagens valutakurs fra Norges Bank, med omvendt kurs, endring og valgfritt påslag.`,
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Valutakurser i dag',
      html: `<p>Tabellen viser hva 1 enhet av de mest brukte valutaene koster i norske kroner, og hva du får for 100 kroner. Kursene er Norges Banks midtkurser. Når siden er lastet inn, henter kalkulatoren og tabellen den nyeste kursen automatisk.</p>`,
      table: {
        caption: `Valutakurser ${dato} (Norges Bank)`,
        head: ['Valuta', '1 enhet i kroner', '100 kroner gir'],
        rows: tabell.map((k) => [`${K(k).navn} (${k})`, `${kursTxt(K(k).kurs)} kr`, `${kr(100 / K(k).kurs)} ${k}`]),
      },
    },
    {
      h2: 'Slik regner du om valuta',
      html: `<p>Norges Bank oppgir kursen som antall kroner for én enhet av valutaen. For noen valutaer, som svenske og danske kroner og japanske yen, oppgir Norges Bank kursen per 100 enheter. Kalkulatoren regner alltid om til kroner per 1 enhet.</p>
<ul>
<li><strong>Fra utenlandsk valuta til kroner:</strong> beløp × kurs. 100 dollar × ${kursTxt(usd)} = ${kr(100 * usd)} kroner.</li>
<li><strong>Fra kroner til utenlandsk valuta:</strong> beløp ÷ kurs. 1 000 kroner ÷ ${kursTxt(eur)} = ${kr(1000 / eur)} euro.</li>
<li><strong>Mellom to utenlandske valutaer:</strong> regn om via kroner. 1 euro er ${kursTxt(eur)} kroner, og ${kursTxt(eur)} ÷ ${kursTxt(usd)} = ${kursTxt(eurUsd.rate)} dollar.</li>
</ul>
<p>Eksemplene bruker kursene fra ${dato}.</p>`,
    },
    {
      h2: 'Hva er midtkurs, og hvorfor får jeg en annen kurs i banken?',
      html: `<p>Norges Banks valutakurser er midtkurser. Det vil si midtpunktet mellom kjøps- og salgskursen i markedet der bankene handler valuta med hverandre. Norges Bank skriver at kursene er ment som en indikasjon og ikke er bindende for Norges Bank eller bankene.</p>
<p>Når du veksler penger, bruker kort i utlandet eller sender penger til et annet land, får du bankens eller vekslingskontorets kurs. Den inneholder som regel et påslag, og noen tar i tillegg et gebyr. Vil du se omtrent hva du får, kan du legge inn påslaget i prosent under «Påslag fra bank eller vekslingskontor» i kalkulatoren. Sjekk kursen og gebyrene hos banken eller vekslingskontoret før du veksler.</p>`,
    },
    {
      h2: 'Når oppdateres valutakursene?',
      html: `<p>Norges Bank publiserer valutakursene på bankdager, ca. kl. 16.00. I helger og på helligdager er det ingen nye kurser, og kalkulatoren bruker da kursen fra siste bankdag. Kursdatoen står alltid i resultatet. «Endring siden forrige bankdag» viser hvor mye kursen har gått opp eller ned siden bankdagen før.</p>
<p>Kalkulatoren har med ${antall} valutaer som Norges Bank publiserer kurs for. Bulgarske lev er ikke med lenger: Bulgaria gikk over til euro 1. januar 2026, og Norges Bank oppdaterte kursen for lev siste gang 31. desember 2025.</p>`,
    },
    {
      h2: 'Euro, dollar, pund og svenske kroner',
      html: `<p>Har du bare én valuta å regne om, har vi egne kalkulatorer for de vanligste: <a href="${site}/dollar-til-nok-kalkulator/">dollar til kroner</a>, <a href="${site}/euro-til-kroner-kalkulator/">euro til kroner</a>, <a href="${site}/pund-til-nok-kalkulator/">pund til kroner</a> og <a href="${site}/sek-til-nok-kalkulator/">svenske kroner til norske kroner</a>. Med <a href="${site}/bitcoin-kalkulator-nok/">bitcoin-kalkulatoren</a> kan du regne om bitcoin til kroner.</p>
<p>I kalkulatoren over kan du også regne mellom polske zloty og kroner, eller mellom to utenlandske valutaer, for eksempel euro og dollar.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om valuta',
  faqs: [
    { q: 'Hvor kommer valutakursene fra?', a: 'Fra Norges Bank, som publiserer valutakurser for norske kroner hver bankdag. Kalkulatoren henter den nyeste kursen fra Norges Banks åpne data.' },
    { q: 'Hvor ofte oppdateres kursene?', a: 'Norges Bank publiserer nye kurser på bankdager, ca. kl. 16.00. I helger og på helligdager gjelder kursen fra siste bankdag.' },
    { q: 'Hvorfor får jeg en annen kurs i banken?', a: 'Norges Banks kurs er en midtkurs og ikke bindende for bankene. Banker og vekslingskontor bruker sin egen kurs, som ofte har et påslag, og noen tar også gebyr.' },
    { q: 'Hvor mye er 100 dollar i norske kroner?', a: `Med Norges Banks kurs fra ${dato} er 100 amerikanske dollar ${kr(100 * usd)} kroner. Kalkulatoren viser alltid dagens kurs.` },
    { q: 'Hvor mye er 1 000 kroner i euro?', a: `Med kursen fra ${dato} gir 1 000 kroner ${kr(1000 / eur)} euro.` },
    { q: 'Hva er kursen på polske zloty?', a: K('PLN') ? `Per ${dato} var 1 polsk zloty ${kursTxt(K('PLN').kurs)} kroner, så 100 kroner ga ${kr(100 / K('PLN').kurs)} zloty. Velg PLN i kalkulatoren for dagens kurs.` : 'Velg PLN i kalkulatoren for å se dagens kurs fra Norges Bank.' },
    { q: 'Kan jeg regne mellom to utenlandske valutaer?', a: 'Ja. Velg for eksempel euro i «Fra» og dollar i «Til». Kalkulatoren regner om via norske kroner med Norges Banks kurser.' },
  ],

  sources: [
    { name: 'Norges Bank: Valutakurser', url: NB },
    { name: 'Norges Bank: Åpne data (valutakurser, API)', url: NBAPI },
  ],

  next: ['reiseforsikring-kalkulator', 'diett-kalkulator', 'budsjett-kalkulator'], // "Neste steg" under the result
  more: ['dollar-til-nok-kalkulator', 'euro-til-kroner-kalkulator', 'pund-til-nok-kalkulator', 'sek-til-nok-kalkulator', 'iban-kalkulator', 'bitcoin-kalkulator-nok', 'gullkalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Euro til kroner kalkulator', text: 'Omregn euro og kroner.', url: `${site}/euro-til-kroner-kalkulator/` },
    { name: 'Pund til NOK kalkulator', text: 'Omregn britiske pund.', url: `${site}/pund-til-nok-kalkulator/` },
    { name: 'SEK til NOK kalkulator', text: 'Omregn svenske kroner.', url: `${site}/sek-til-nok-kalkulator/` },
  ],
};

export default page;

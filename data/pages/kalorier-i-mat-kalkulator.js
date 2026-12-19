// All content of https://norskalkulator.com/kalorier-i-mat-kalkulator/ (new page, owner's request 2026-12-19), rendered
// by components/ToolPage.jsx. Food values come from public/data/matvarer.json (scripts/make-matvarer.mjs, Matvaretabellen
// 2026, Mattilsynet, CC BY 4.0) and are calculated with lib/kalorier-mat.js, the same code as the calculator.
// Energy factors: Mattilsynet, "Definisjonar av næringsstoff" (checked 2026-12-19). Change `updated` only when the
// content really changes. New Matvaretabellen version: re-run scripts/make-matvarer.mjs and update the year in the texts.
import fs from 'fs';
import path from 'path';
import { FAKTOR, matvare, forMengde } from '../../lib/kalorier-mat.js';

const site = 'https://norskalkulator.com';
const MVT = 'https://www.matvaretabellen.no/';
const RETT = 'https://www.mattilsynet.no/mat-og-drikke/matvaretabellen/opphavsrett';
const DEF = 'https://www.mattilsynet.no/mat-og-drikke/matvaretabellen/om-dataene/definisjonar-av-naeringsstoff';

const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/data/matvarer.json'), 'utf8'));
const mat = new Map(data.matvarer.map((r) => [r[0], matvare(r)]));
const finn = (navn) => { const m = mat.get(navn); if (!m) throw new Error(`kalorier-i-mat: ${navn} is not in matvarer.json`); return m; };

const tall = (v, d = 0) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('nb-NO', { maximumFractionDigits: d }).replace(/[\s\u00a0\u202f]/g, ' ');
const antall = tall(data.matvarer.length);

// [food name in Matvaretabellen, portion name in its data, label shown in the table]
const VANLIGE = [
  ['Banan, rå', 'stk', '1 banan'],
  ['Eple, uspesifisert, rå', 'stk (middels)', '1 eple'],
  ['Appelsin, rå', 'stk', '1 appelsin'],
  ['Egg, kokt', 'stk', '1 egg'],
  ['Brød, grovt (50-75 %), kjøpt', 'skive', '1 skive'],
  ['Knekkebrød, lyst', 'stk', '1 stk'],
  ['Havregryn', 'desiliter', '1 dl'],
  ['Lettmelk, uspesifisert', 'glass', '1 glass'],
  ['Gulost, uspesifisert', 'skive', '1 skive'],
  ['Smør', 'pr brødskive', 'på 1 brødskive'],
  ['Potet, høstpotet, kokt', 'porsjon', '1 porsjon'],
  ['Ris, basmati, kokt', 'porsjon', '1 porsjon'],
  ['Pasta, naturell, kokt', 'porsjon', '1 porsjon'],
  ['Kylling, filet, stekt uten fett', 'porsjon', '1 porsjon'],
  ['Laks, oppdrett, rå', 'porsjon', '1 porsjon'],
  ['Avokado, rå', 'stk (liten)', '1 liten'],
  ['Peanøtter', 'neve', '1 neve'],
  ['Brus, cola, med sukker', 'boks', '1 boks'],
  ['Pizza, kjøpt', 'porsjon', '1 porsjon'],
].map(([navn, porsjon, vis]) => {
  const m = finn(navn);
  const p = m.porsjoner.find((x) => x.navn === porsjon);
  if (!p) throw new Error(`kalorier-i-mat: ${navn} has no portion ${porsjon}`);
  return { m, p, vis };
});

const egg = finn('Egg, kokt');
const eggFra = { protein: egg.protein * FAKTOR.protein, fett: egg.fett * FAKTOR.fett, karbo: egg.karbo * FAKTOR.karbo };
const eggSum = eggFra.protein + eggFra.fett + eggFra.karbo + egg.fiber * FAKTOR.fiber;
const banan = finn('Banan, rå');
const brod = VANLIGE.find((v) => v.m.navn.startsWith('Brød'));
const ost = VANLIGE.find((v) => v.m.navn.startsWith('Gulost'));
const smor = VANLIGE.find((v) => v.m.navn === 'Smør');
const skiveKcal = forMengde(brod.m, brod.p.g).kcal + forMengde(smor.m, smor.p.g).kcal + forMengde(ost.m, ost.p.g * 2).kcal;

const page = {
  slug: 'kalorier-i-mat-kalkulator',
  published: '2026-12-19T20:00:00+01:00',
  updated: '2026-12-19T20:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Kalorier i mat kalkulator – kcal og næringsinnhold',
  description: `Søk blant ${antall} matvarer fra Matvaretabellen og se kalorier, protein, fett og karbohydrater per 100 g eller porsjon. Legg sammen et helt måltid.`,
  h1: 'Kalorier i mat kalkulator',
  breadcrumb: 'Kalorier i mat kalkulator',
  category: { name: 'Helse og kropp', url: `${site}/kategori/helse-kropp/` },
  shortAnswer: `Søk opp matvaren, velg gram eller porsjon og legg den til i måltidet. Kalkulatoren viser kalorier (kcal og kJ), protein, fett, karbohydrater, fiber og salt med tall fra Matvaretabellen, Mattilsynets offisielle tabell over næringsinnhold i mat. Eksempel: 1 banan (${banan.porsjoner[0].g} g) gir omtrent ${tall(forMengde(banan, banan.porsjoner[0].g).kcal)} kcal.`,
  calculator: {
    file: 'kalorier', // data/calculators/kalorier.{html,css,ui.js}
    math: 'lib/kalorier-mat.js',
    name: 'Kalorier i mat kalkulator',
    description: `Finn kalorier og næringsinnhold i ${antall} matvarer fra Matvaretabellen, per gram eller porsjon, og legg sammen et helt måltid.`,
    category: 'HealthApplication',
  },

  sections: [
    {
      h2: 'Hvor mange kalorier er det i maten?',
      html: `<p>Kalorier er et mål på hvor mye energi maten gir. På matpakker og i Matvaretabellen står energien oppgitt både i kilokalorier (kcal) og kilojoule (kJ). Én kilokalori er 4,184 kilojoule. Når folk sier «kalorier» i dagligtale, mener de nesten alltid kilokalorier.</p>
<p>Næringsinnholdet oppgis vanligvis per 100 gram. Det gjør det lett å sammenligne matvarer, men du spiser sjelden akkurat 100 gram. Kalkulatoren regner derfor om til den mengden du faktisk spiser, enten i gram eller som porsjon, stykk, skive eller glass. Porsjonsstørrelsene er de samme som Matvaretabellen bruker.</p>`,
    },
    {
      h2: 'Kalorier i vanlige matvarer',
      html: `<p>Tabellen viser kalorier per 100 gram og per vanlig porsjon for noen vanlige matvarer. Tallene er hentet fra Matvaretabellen 2026. Finner du ikke matvaren din her, kan du søke i kalkulatoren over.</p>`,
      table: {
        caption: 'Kalorier i vanlige matvarer (Matvaretabellen 2026)',
        head: ['Matvare', 'kcal per 100 g', 'Porsjon', 'kcal per porsjon'],
        rows: VANLIGE.map(({ m, p, vis }) => [m.navn, tall(m.kcal), `${vis} (${tall(p.g)} g)`, tall(forMengde(m, p.g).kcal)]),
      },
    },
    {
      h2: 'Slik bruker du kalkulatoren',
      html: `<ol>
<li>Skriv navnet på matvaren i søkefeltet, for eksempel «banan» eller «grovbrød», og velg riktig treff i listen.</li>
<li>Velg enhet: gram eller en av porsjonene, som stykk, skive eller glass. Skriv inn hvor mye du spiser.</li>
<li>Trykk <strong>Legg til i måltidet</strong>. Gjenta for alt du spiser i samme måltid eller i løpet av dagen.</li>
<li>Trykk <strong>Beregn</strong> for å se summen. Du kan fjerne en matvare med krysset, starte på nytt med <strong>Nullstill</strong> eller laste ned resultatet som PDF.</li>
</ol>
<p>Eksempel: En skive grovbrød med smør og to skiver gulost gir omtrent ${tall(skiveKcal)} kcal (${tall(brod.p.g)} g brød, ${tall(smor.p.g)} g smør og ${tall(ost.p.g * 2)} g ost).</p>`,
    },
    {
      h2: 'Hvor kommer kaloriene fra?',
      html: `<p>Energien i maten kommer fra fett, protein, karbohydrater, kostfiber og alkohol. Mattilsynet regner ut energiinnholdet i Matvaretabellen med faste faktorer for hvert næringsstoff:</p>`,
      table: {
        caption: 'Energi per gram næringsstoff (Mattilsynet)',
        head: ['Næringsstoff', 'kcal per gram', 'kJ per gram'],
        rows: [
          ['Fett', '9', '37'],
          ['Alkohol', '7', '29'],
          ['Protein', '4', '17'],
          ['Karbohydrater', '4', '17'],
          ['Kostfiber', '2', '8'],
        ],
      },
      after: `<p>Fett gir altså mer enn dobbelt så mye energi per gram som protein og karbohydrater. Et eksempel: 100 gram kokt egg inneholder ${tall(egg.protein, 1)} g protein, ${tall(egg.fett, 1)} g fett og ${tall(egg.karbo, 1)} g karbohydrater. Det gir ${tall(eggFra.protein)} kcal fra protein, ${tall(eggFra.fett)} kcal fra fett og ${tall(eggFra.karbo, 1)} kcal fra karbohydrater, til sammen rundt ${tall(eggSum)} kcal. Matvaretabellen oppgir ${tall(egg.kcal)} kcal. Næringsverdiene over er avrundet.</p>
<p>Fargestripen i resultatet viser hvor stor del av energien i måltidet som kommer fra protein, fett, karbohydrater og fiber, regnet med de samme faktorene.</p>`,
    },
    {
      h2: 'Kalorier og vekt',
      html: `<p>Hvor mye energi du trenger, avhenger blant annet av alder, kjønn, størrelse og hvor aktiv du er. Får du over tid i deg mer energi enn kroppen bruker, går du opp i vekt. Får du i deg mindre, går du ned.</p>
<p>Med <a href="${site}/kalorikalkulator/">kalorikalkulatoren</a> kan du anslå hvor mange kalorier du forbrenner på en dag, og med <a href="${site}/bmr-kalkulator/">BMR-kalkulatoren</a> hva kroppen bruker i hvile. Vil du gå ned i vekt, viser <a href="${site}/ned-i-vekt-kalkulator/">ned i vekt-kalkulatoren</a> hvor lang tid det tar å nå målet.</p>`,
    },
    {
      h2: 'Om tallene i kalkulatoren',
      html: `<ul>
<li><strong>Kilde:</strong> Næringsverdiene er hentet fra Matvaretabellen 2026, som Mattilsynet gir ut. Kalkulatoren har med ${antall} matvarer. Data er brukt under lisensen CC BY 4.0.</li>
<li><strong>Spiselig del:</strong> Verdiene gjelder den delen av matvaren du spiser, for eksempel banan uten skall.</li>
<li><strong>Gjennomsnitt:</strong> Tallene er gjennomsnittsverdier. Innholdet i en bestemt vare kan avvike, og varedeklarasjonen på pakken kan vise andre tall.</li>
<li><strong>Tilberedning:</strong> Kokt, stekt og rå mat har ulike verdier per 100 gram. Velg den varianten som passer best med det du spiser.</li>
</ul>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om kalorier i mat',
  faqs: [
    { q: 'Hvor kommer tallene i kalkulatoren fra?', a: `Fra Matvaretabellen 2026, den offisielle norske tabellen over næringsinnhold i mat, som Mattilsynet gir ut. Kalkulatoren har med ${antall} matvarer.` },
    { q: 'Hva er forskjellen på kcal og kJ?', a: 'Begge er mål på energi. 1 kcal er 4,184 kJ. På norske matpakker står energien oppgitt i begge enheter.' },
    { q: 'Hvor mange kalorier er det i en banan?', a: `En banan på ${banan.porsjoner[0].g} g gir omtrent ${tall(forMengde(banan, banan.porsjoner[0].g).kcal)} kcal. Per 100 g er det ${tall(banan.kcal)} kcal.` },
    { q: 'Hvor mange kalorier er det i et egg?', a: `Et kokt egg på ${egg.porsjoner[0].g} g gir omtrent ${tall(forMengde(egg, egg.porsjoner[0].g).kcal)} kcal. Per 100 g er det ${tall(egg.kcal)} kcal.` },
    { q: 'Hvorfor er det forskjell på kokt og rå mat?', a: 'Når maten kokes eller stekes, endres vanninnholdet, og ved steking kommer det ofte fett til. Derfor har kokt ris eller pasta færre kalorier per 100 g enn tørr, mens stekt mat ofte har flere.' },
    { q: 'Kan jeg regne ut kalorier for en hel dag?', a: 'Ja. Legg til alt du spiser i løpet av dagen, så viser kalkulatoren summen av kalorier og næringsstoffer. Du kan laste ned listen som PDF.' },
  ],

  sources: [
    { name: 'Matvaretabellen 2026, Mattilsynet', url: MVT },
    { name: 'Mattilsynet: Definisjonar av næringsstoff (energiberegning)', url: DEF },
    { name: 'Mattilsynet: Opphavsrett og bruk av Matvaretabellen', url: RETT },
  ],

  next: ['kalorikalkulator', 'bmr-kalkulator', 'ned-i-vekt-kalkulator'], // "Neste steg" under the result
  more: ['bmi-kalkulator', 'midjemal-kalkulator', 'fettprosent-kalkulator', 'hvor-mye-vann-om-dagen-kalkulator', 'makspuls-kalkulator', '1rm-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Kalorikalkulator', text: 'Hvor mange kalorier du forbrenner.', url: `${site}/kalorikalkulator/` },
    { name: 'BMR kalkulator', text: 'Energiforbruk i hvile.', url: `${site}/bmr-kalkulator/` },
    { name: 'Ned i vekt kalkulator', text: 'Tid til målvekten.', url: `${site}/ned-i-vekt-kalkulator/` },
  ],
};

export default page;

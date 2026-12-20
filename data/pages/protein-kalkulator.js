// All content of https://norskalkulator.com/protein-kalkulator/ (new page, owner's request 2026-12-20), rendered by
// components/ToolPage.jsx. Every amount is calculated with lib/protein.js (same code as the calculator); protein in foods
// comes from Matvaretabellen 2026 (public/data/matvarer.json, Mattilsynet, CC BY 4.0). Sources checked 2026-12-20:
// NNR2023 (Nordic Council of Ministers, Nord 2023:003), Olympiatoppen Faktaark 8. Change `updated` only when the
// content really changes.
import fs from 'node:fs';
import path from 'node:path';
import { beregn, AKTIVITET, RI_VOKSEN, ELDRE, RI_BARN, TILLEGG, UNG_UTOVER } from '../../lib/protein.js';

const site = 'https://norskalkulator.com';
const NNR = 'https://pub.norden.org/nord2023-003/';
const OLT = 'https://www.olympiatoppen.no/fagomrader/idrettspsernaering/faktaark/8.-fakta-om-protein-og-idrett/';
const MVT = 'https://www.matvaretabellen.no/';

const nf = (v, d = 0) => Number(v).toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/\s/g, ' ');
const g = (min, max) => (max === null || max === undefined ? `${nf(Math.round(min))} g` : `${nf(Math.round(min))}–${nf(Math.round(max))} g`);
const gkg = (min, max) => (max === null ? `${nf(min, 2)} g` : `${nf(min, 2)}–${nf(max, 2)} g`);

const mat = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/data/matvarer.json'), 'utf8'));
const finn = (navn) => { const r = mat.matvarer.find((x) => x[0] === navn); if (!r) throw new Error(`matvare mangler: ${navn}`); return r; };
const PORSJON = ['stk', 'skive', 'filet', 'porsjon', 'glass', 'beger', 'neve', 'desiliter'];
const NAVN = { stk: 'stk', skive: 'skive', filet: 'filet', porsjon: 'porsjon', glass: 'glass', beger: 'beger', neve: 'neve', desiliter: 'dl' };
const MATVARER = [
  ['Kylling, filet, stekt uten fett', 'Kyllingfilet, stekt'], ['Laks, oppdrett, rå', 'Laks, rå'], ['Torsk, filet, ovnsstekt', 'Torsk, ovnsstekt'],
  ['Kjøttdeig, storfe, stekt uten fett', 'Kjøttdeig av storfe, stekt'], ['Tunfisk, i vann, avrent, hermetisk', 'Tunfisk i vann, avrent'],
  ['Egg, kokt', 'Egg, kokt'], ['Makrell i tomat, hermetisk', 'Makrell i tomat'], ['Kokt skinke', 'Kokt skinke'], ['Norvegia, gulost', 'Gulost (Norvegia)'],
  ['Cottage cheese', 'Cottage cheese'], ['Kvarg, 1 % fett, Kesam', 'Kvarg, 1 % fett'], ['Yoghurt, naturell, 2 % fett, gresk/tyrkisk', 'Gresk yoghurt, 2 % fett'],
  ['Lettmelk, 0,5 % fett, vitamin D, uspesifisert', 'Lettmelk'], ['Havregryn', 'Havregryn'], ['Brød, grovt (50-75 %), kjøpt', 'Grovbrød'],
  ['Linser, grønne, kokt', 'Linser, grønne, kokt'], ['Kikerter, hermetisk', 'Kikerter, hermetisk'], ['Tofu', 'Tofu'], ['Peanøtter', 'Peanøtter'], ['Mandler', 'Mandler'],
];
const matRader = MATVARER.map(([navn, vis]) => {
  const r = finn(navn), protein = r[3];
  const p = Object.fromEntries(String(r[9] || '').split(';').filter(Boolean).map((s) => { const [k, v] = s.split(':'); return [k, Number(v)]; }));
  const k = PORSJON.find((x) => p[x]);
  return [vis, `${nf(protein, 1)} g`, k ? `${nf(protein * p[k] / 100, 1)} g (1 ${NAVN[k]}, ${nf(p[k])} g)` : '–'];
});

const W = 70;
const voksen = beregn({ vekt: W, alder: 35, aktivitet: 'vanlig' });
const eldre = beregn({ vekt: W, alder: 75, aktivitet: 'vanlig' });
const styrke = beregn({ vekt: W, alder: 30, aktivitet: 'styrke' });
const gravid = beregn({ vekt: 65, alder: 30, aktivitet: 'vanlig', tilstand: 't3' });

const page = {
  slug: 'protein-kalkulator',
  published: '2026-12-20T12:00:00+01:00',
  updated: '2026-12-20T12:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Protein kalkulator – hvor mye protein trenger du per dag?',
  description: 'Regn ut hvor mye protein du trenger per dag ut fra vekt, alder og trening. Med anbefalinger fra NNR2023 og Olympiatoppen og protein i vanlig mat.',
  h1: 'Protein kalkulator',
  breadcrumb: 'Protein kalkulator',
  category: { name: 'Helse og kropp', url: `${site}/kategori/helse-kropp/` },
  shortAnswer: `Voksne bør få i seg minst ${nf(RI_VOKSEN, 2)} g protein per kilo kroppsvekt per dag, ifølge de nordiske næringsstoffanbefalingene (NNR2023). For en person på ${W} kg er det ${g(voksen.min)}. Eldre over 70 år anbefales ${nf(ELDRE.min, 1)}–${nf(ELDRE.max, 1)} g per kilo, og Olympiatoppen anbefaler ${nf(AKTIVITET.styrke.min, 1)}–${nf(AKTIVITET.styrke.max, 1)} g per kilo for styrkeidretter (${g(styrke.min, styrke.max)} for ${W} kg).`,
  calculator: {
    file: 'protein', // data/calculators/protein.{html,css,ui.js}
    math: 'lib/protein.js',
    name: 'Protein kalkulator',
    description: 'Regner ut daglig proteinbehov i gram ut fra vekt, alder, kjønn, trening og graviditet eller amming, etter NNR2023 og Olympiatoppen.',
    category: 'HealthApplication',
  },

  sections: [
    {
      h2: 'Hvor mye protein trenger du per dag?',
      html: `<p>Proteinbehovet regnes i gram per kilo kroppsvekt. Tabellen viser anbefalingene kalkulatoren bruker, og hva det blir for en person på ${W} kg.</p>`,
      table: {
        caption: `Proteinbehov per dag (eksempel: ${W} kg)`,
        head: ['Hvem', 'Gram per kg', `For ${W} kg`, 'Kilde'],
        rows: [
          ['Voksne', `minst ${nf(RI_VOKSEN, 2)} g`, `minst ${g(voksen.min)}`, 'NNR2023'],
          ['Eldre over 70 år', gkg(ELDRE.min, ELDRE.max), g(eldre.min, eldre.max), 'NNR2023'],
          ...['mosjon', 'utholdenhet', 'styrke'].map((k) => { const a = AKTIVITET[k], r = beregn({ vekt: W, alder: 30, aktivitet: k }); return [{ mosjon: 'Mosjonister', utholdenhet: 'Utholdenhetsidretter', styrke: 'Styrke- og kraftidretter' }[k], gkg(a.min, a.max), g(r.min, r.max), 'Olympiatoppen']; }),
          ['Unge utøvere i vekst', `${nf(UNG_UTOVER, 1)} g`, '–', 'Olympiatoppen'],
        ],
      },
      after: `<p>NNR2023 anbefaler også at 10–20 % av energien i kosten kommer fra protein. For en voksen som spiser 2 000 kcal om dagen er det 50–100 g protein. Olympiatoppen skriver at kvinners proteinbehov antas å være 10–15 % lavere enn menns.</p>`,
    },
    {
      h2: 'Barn og unge',
      html: `<p>Barn trenger litt mer protein per kilo enn voksne, fordi de vokser. NNR2023 har egne anbefalinger etter alder:</p>`,
      table: {
        caption: 'Anbefalt proteininntak for barn og unge (NNR2023)',
        head: ['Alder', 'Jenter, g per kg', 'Gutter, g per kg'],
        rows: RI_BARN.map(([fra, jente, gutt], i) => { const til = (RI_BARN[i + 1] || [18])[0] - 1; return [`${fra}–${til} år`, nf(jente, 2), nf(gutt, 2)]; }),
      },
    },
    {
      h2: 'Gravid og ammende',
      html: `<p>Når du er gravid eller ammer, trenger du litt mer protein. NNR2023 legger til et fast antall gram per dag på toppen av vanlig behov:</p>`,
      table: {
        caption: 'Ekstra protein per dag ved graviditet og amming (NNR2023)',
        head: ['Situasjon', 'Ekstra protein per dag'],
        rows: Object.entries(TILLEGG).filter(([k]) => k !== 'nei').map(([, t]) => [t.navn, `${t.g} g`]),
      },
      after: `<p>Eksempel: en kvinne på 65 kg i 3. trimester trenger minst ${g(gravid.min)} protein per dag.</p>`,
    },
    {
      h2: 'Protein i vanlig mat',
      html: `<p>Tallene er fra Matvaretabellen, Mattilsynets oversikt over næringsinnholdet i norsk mat.</p>`,
      table: {
        caption: 'Protein i matvarer (Matvaretabellen 2026)',
        head: ['Matvare', 'Protein per 100 g', 'Protein per porsjon'],
        rows: matRader,
      },
      after: `<p>Vil du regne på et helt måltid? Bruk <a href="${site}/kalorier-i-mat-kalkulator/">kalorier i mat kalkulatoren</a>, som viser både kalorier og protein.</p>`,
    },
    {
      h2: 'Fordel proteinet utover dagen',
      html: `<p>Olympiatoppen anbefaler at protein ideelt sett spises i alle måltider, og før og etter trening. Kalkulatoren viser hvor mye det blir per måltid hvis du deler dagens behov likt på antall måltider du velger.</p>
<p>NNR2023 påpeker at både animalske proteiner og en blanding av plantebaserte proteiner, for eksempel belgvekster og korn, gir de essensielle aminosyrene kroppen trenger.</p>`,
    },
    {
      h2: 'Kan du få i deg for mye protein?',
      html: `<p>NNR2023 har ikke fastsatt noen øvre grense for protein, fordi det mangler en god indikator for skadelig høyt inntak. Rapporten nevner at enkelte markører for nyrefunksjon påvirkes ved høyt inntak, og at personer med kronisk nyresykdom er følsomme for mye protein. Har du nyresykdom eller en annen sykdom, bør du snakke med lege eller klinisk ernæringsfysiolog om hvor mye protein du skal spise.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om protein',
  faqs: [
    { q: 'Hvor mye protein trenger jeg per dag?', a: `Voksne anbefales minst ${nf(RI_VOKSEN, 2)} g per kilo kroppsvekt. For ${W} kg er det ${g(voksen.min)} per dag. Trener du mye, er behovet høyere.` },
    { q: 'Hvor mye protein trenger jeg hvis jeg trener styrke?', a: `Olympiatoppen anbefaler ${gkg(AKTIVITET.styrke.min, AKTIVITET.styrke.max)} per kilo per dag for styrke- og kraftidretter, altså ${g(styrke.min, styrke.max)} for en person på ${W} kg.` },
    { q: 'Trenger eldre mer protein?', a: `Ja. NNR2023 anbefaler ${gkg(ELDRE.min, ELDRE.max)} per kilo for eldre for å forebygge tap av fysisk funksjon. For ${W} kg er det ${g(eldre.min, eldre.max)}.` },
    { q: 'Hvor mye protein trenger gravide?', a: 'NNR2023 legger til 1 g per dag i 1. trimester, 9 g i 2. trimester og 28 g i 3. trimester på toppen av vanlig behov. Ammende trenger 13 g ekstra de første seks månedene og 19 g etter det.' },
    { q: 'Hvor mye protein er det i et egg?', a: `Ifølge Matvaretabellen har et kokt egg på 56 g omtrent ${nf(finn('Egg, kokt')[3] * 56 / 100, 1)} g protein.` },
    { q: 'Hvor stor andel av energien bør komme fra protein?', a: 'NNR2023 anbefaler at 10–20 % av energien kommer fra protein for voksne og barn fra 2 år.' },
  ],

  sources: [
    { name: 'Nordic Nutrition Recommendations 2023 (NNR2023), Nordisk ministerråd', url: NNR },
    { name: 'Olympiatoppen: Fakta om protein og idrett', url: OLT },
    { name: 'Matvaretabellen 2026, Mattilsynet (CC BY 4.0)', url: MVT },
  ],

  next: ['kalorikalkulator', 'kalorier-i-mat-kalkulator', 'bmr-kalkulator'], // "Neste steg" under the result
  more: ['ned-i-vekt-kalkulator', 'bmi-kalkulator', 'hvor-mye-vann-om-dagen-kalkulator', 'midjemal-kalkulator', 'terminkalkulator', 'bmi-kalkulator-barn'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Kalorikalkulator', text: 'Hvor mange kalorier trenger du?', url: `${site}/kalorikalkulator/` },
    { name: 'Kalorier i mat', text: 'Kalorier og protein i maten.', url: `${site}/kalorier-i-mat-kalkulator/` },
    { name: 'BMR kalkulator', text: 'Forbrenning i hvile.', url: `${site}/bmr-kalkulator/` },
  ],
};

export default page;

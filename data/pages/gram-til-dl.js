// All content of https://norskalkulator.com/gram-til-dl/ (new page, owner's request 2026-12-20), rendered by
// components/ToolPage.jsx. Every number is calculated from lib/gramdl.js (same data as the calculator), which holds
// Matvaretabellen's portion weights (Matvaretabellen 2026, Mattilsynet, CC BY 4.0: the attribution must stay).
import { VARER, KILDE, finn, tilDl } from '../../lib/gramdl.js';

const site = 'https://norskalkulator.com';
const MVT = 'https://www.matvaretabellen.no/';

const nb = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('nb-NO', { maximumFractionDigits: d }).replace(/\s/g, ' ');
const g = (navn) => finn(navn)[2];
const dl = (gram, navn) => `${nb(tilDl(gram, g(navn)))} dl`;

const page = {
  slug: 'gram-til-dl',
  published: '2026-12-20T23:30:00+01:00',
  updated: '2026-12-20T23:30:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Gram til dl – mel, sukker, smør og ris omregnet',
  description: `Regn om gram til dl og dl til gram for ${VARER.length} ingredienser. 1 dl hvetemel = ${g('Hvetemel')} g, 1 dl sukker = ${g('Sukker')} g, 1 dl smør = ${g('Smør')} g. Tall fra Matvaretabellen.`,
  h1: 'Gram til dl',
  breadcrumb: 'Gram til dl',
  category: { name: 'Matematikk', url: `${site}/kategori/matematikk/` },
  shortAnswer: `Hvor mange dl et gram blir, avhenger av ingrediensen. Ifølge Matvaretabellen veier 1 dl hvetemel ${g('Hvetemel')} g, 1 dl sukker ${g('Sukker')} g, 1 dl melis ${g('Melis')} g og 1 dl smør ${g('Smør')} g. 100 g hvetemel er derfor ${dl(100, 'Hvetemel')}, mens 100 g sukker er ${dl(100, 'Sukker')}. For vann og melk er 100 g omtrent 1 dl.`,
  calculator: {
    file: 'gramdl', // data/calculators/gramdl.{html,css,ui.js}
    math: 'lib/gramdl.js',
    name: 'Gram til dl kalkulator',
    description: `Regner om mellom gram og desiliter for ${VARER.length} vanlige ingredienser, som mel, sukker, smør, ris og havregryn, med vekter fra Matvaretabellen.`,
    category: 'UtilitiesApplication',
  },

  sections: [
    {
      h2: 'Slik regner du om gram til dl',
      html: `<p>Gram er vekt og desiliter er volum. For å gå fra det ene til det andre må du vite hvor mye 1 dl av ingrediensen veier. Del antall gram på vekten av 1 dl:</p>
<p><strong>dl = gram ÷ gram per dl</strong></p>
<p>Eksempel: En oppskrift trenger 500 g hvetemel. 1 dl hvetemel veier ${g('Hvetemel')} g, så du trenger 500 ÷ ${g('Hvetemel')} = ${dl(500, 'Hvetemel')}. Skal du andre veien, ganger du antall dl med vekten av 1 dl. 3 dl sukker er 3 × ${g('Sukker')} = ${3 * g('Sukker')} g.</p>`,
    },
    {
      h2: 'Hvor mye veier 1 dl? Tabell for vanlige ingredienser',
      html: '<p>Tabellen viser vekten av 1 dl og 1 spiseskje, og hvor mange dl 100 g blir. Tallene er Matvaretabellens egne mål for desiliter og spiseskje.</p>',
      table: {
        caption: 'Gram per dl og spiseskje (Matvaretabellen 2026)',
        head: ['Ingrediens', '1 dl', '1 ss', '100 g i dl'],
        rows: VARER.map(([navn, , gdl, gss]) => [navn, `${gdl} g`, gss ? `${nb(gss)} g` : '–', `${nb(100 / gdl)} dl`]),
      },
    },
    {
      h2: 'Gram til dl for mel',
      html: `<p>Mel er luftig og veier mye mindre enn vann. 1 dl siktet hvetemel veier ${g('Hvetemel')} g, sammalt hvetemel ${g('Sammalt hvetemel')} g og siktet rugmel ${g('Rugmel, siktet')} g. Potetmel er tyngre, med ${g('Potetmel')} g per dl.</p>
<ul>
<li>100 g hvetemel = ${dl(100, 'Hvetemel')}</li>
<li>250 g hvetemel = ${dl(250, 'Hvetemel')}</li>
<li>500 g hvetemel = ${dl(500, 'Hvetemel')}</li>
<li>1 kg hvetemel = ${dl(1000, 'Hvetemel')}</li>
</ul>
<p>Vekten av mel i et dl-mål varierer mye med hvordan du fyller det. Rister eller presser du melet ned, blir det fort flere gram. Strø melet løst i målet og stryk av toppen med en kniv.</p>`,
    },
    {
      h2: 'Gram til dl for sukker og smør',
      html: `<p>Vanlig sukker veier ${g('Sukker')} g per dl, mens brunt sukker veier ${g('Brunt sukker')} g og melis bare ${g('Melis')} g. 100 g sukker er ${dl(100, 'Sukker')}, og 100 g melis er ${dl(100, 'Melis')}.</p>
<p>Smør og margarin veier ${g('Smør')} g per dl. 100 g smør er ${dl(100, 'Smør')}, og en pakke på 250 g er ${dl(250, 'Smør')}. Smør måles enklest med vekt eller med strekene på pakken.</p>`,
    },
    {
      h2: 'Gram til dl for ris, gryn og havregryn',
      html: `<p>Havregryn er lette, ${g('Havregryn')} g per dl, så 100 g havregryn er ${dl(100, 'Havregryn')}. Tørr langkornet ris og basmatiris veier ${g('Ris, langkornet')} g per dl, grøtris ${g('Grøtris')} g. En porsjon på 75 g tørr ris er omtrent ${dl(75, 'Ris, langkornet')}.</p>`,
    },
    {
      h2: 'Væsker: 100 g er omtrent 1 dl',
      html: `<p>Vann veier 100 g per dl. Matvaretabellen bruker også 100 g per dl for melk, fløte, rømme og yoghurt. Oljer er lettere enn vann, med ${g('Rapsolje')} g per dl, mens sirup er tyngre, med ${g('Sirup')} g per dl. Vil du regne om milliliter, er 1 dl = 100 ml.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om gram og dl',
  faqs: [
    { q: 'Hvor mange gram er 1 dl mel?', a: `1 dl siktet hvetemel veier ${g('Hvetemel')} g, ifølge Matvaretabellen. Sammalt hvetemel veier ${g('Sammalt hvetemel')} g per dl.` },
    { q: 'Hvor mange gram er 1 dl sukker?', a: `1 dl sukker veier ${g('Sukker')} g. 1 dl melis veier ${g('Melis')} g og 1 dl brunt sukker ${g('Brunt sukker')} g.` },
    { q: 'Hvor mange dl er 100 g mel?', a: `100 g hvetemel er ${dl(100, 'Hvetemel')}.` },
    { q: 'Hvor mange dl er 100 g sukker?', a: `100 g sukker er ${dl(100, 'Sukker')}.` },
    { q: 'Hvor mange dl er 100 g smør?', a: `100 g smør er ${dl(100, 'Smør')}. 1 dl smør veier ${g('Smør')} g.` },
    { q: 'Hvor mange gram er 1 dl ris?', a: `1 dl tørr langkornet ris veier ${g('Ris, langkornet')} g, og 1 dl grøtris ${g('Grøtris')} g.` },
    { q: 'Er 100 gram det samme som 1 dl?', a: 'Bare for vann og væsker som veier omtrent like mye som vann, som melk. Mel, sukker og andre tørre varer veier noe annet per dl.' },
  ],

  sources: [
    { name: `${KILDE} Lisens CC BY 4.0.`, url: MVT },
  ],

  next: ['gram-til-ml', 'liter-til-dl', 'kalorier-i-mat-kalkulator'], // "Neste steg" under the result
  more: ['prosentkalkulator-enkel-prosentregning-pa-nett', 'lengde-kalkulator', 'kilometer-kalkulator', 'skalakalkulator', 'brok-kalkulator', 'matteregner'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Gram til ml kalkulator', text: 'Gram til milliliter.', url: `${site}/gram-til-ml/` },
    { name: 'Liter til dl kalkulator', text: 'Liter, dl og ml.', url: `${site}/liter-til-dl/` },
    { name: 'Kalorier i mat kalkulator', text: 'Kalorier i ingrediensene.', url: `${site}/kalorier-i-mat-kalkulator/` },
  ],
};

export default page;

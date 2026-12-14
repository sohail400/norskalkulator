// The categories, with their existing URLs at /kategori/<slug>/ (never change a slug: the pages are in Google).
// top = the five tools shown in the "Kategorier" menu: the ones with most clicks in Search Console, then best known.
export const categories = [
  { slug: 'okonomi', name: 'Økonomi', icon: 'coin', blurb: 'Lønn, budsjett, sparing', top: ['feriepengekalkulator', 'lonnskalkulator', 'hoeyrentekonto-kalkulator', 'klarna-delbetaling-kalkulator', 'ansiennitet-kalkulator'] },
  { slug: 'skatt', name: 'Skatt', icon: 'tax', blurb: 'Tabelltrekk, formue, gevinst', top: ['tabelltrekk-kalkulator', 'skattekalkulator', 'skattekalkulator-pensjonist', 'ufoeretrygd-kalkulator', 'formuesskatt-kalkulator'] },
  { slug: 'lan-kreditt', name: 'Lån og kreditt', short: 'Lån', icon: 'loan', blurb: 'Boliglån, billån, refinansiering', top: ['refinansiere-kalkulator', 'lanekasse-kalkulator', 'billan-kalkulator', 'leasing-kalkulator', 'egenkapital-kalkulator'] },
  { slug: 'hus-hjem', name: 'Hus og hjem', icon: 'home', blurb: 'Areal, maling, strøm', top: ['h-bjelke-kalkulator', 'trappekalkulator', 'downlights-kalkulator', 'kubikk-til-tonn-kalkulator', 'ipe-bjelke-kalkulator'] },
  { slug: 'bil-motor', name: 'Bil og motor', icon: 'car', blurb: 'Drivstoff, bompenger, elbil', top: ['bilforsikring-kalkulator-uten-fodselsnummer', 'broom-bruktbilkalkulator', 'varebil-til-personbil-kalkulator', 'dekk-kalkulator', 'bilverdi-kalkulator'] },
  { slug: 'helse-kropp', name: 'Helse og kropp', short: 'Helse', icon: 'heart', blurb: 'BMI, kalorier, trening', top: ['bmi-kalkulator', 'alkohol-amming-kalkulator', 'kalorikalkulator', 'promille-kalkulator', 'terminkalkulator'] },
  { slug: 'matematikk', name: 'Matematikk', icon: 'math', blurb: 'Prosent, brøk, geometri', top: ['matteregner', 'prosentkalkulator-enkel-prosentregning-pa-nett', 'trekantkalkulator', 'brok-kalkulator', 'ukekalkulator'] },
];

// Small categories that also have a page; shown last in the menu, not on the homepage.
export const otherCategories = [
  { slug: 'maltid', name: 'Måltid', icon: 'math' },
  { slug: 'dato-og-tid', name: 'Dato og tid', icon: 'math' },
  { slug: 'blog', name: 'Blogg', icon: 'math' },
];

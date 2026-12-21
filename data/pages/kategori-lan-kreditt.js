// Pillar page /kategori/lan-kreditt/ (owner's request 2026-12-14): its own text, tools in groups, FAQ and sources.
// Rendered by components/CategoryPillar.jsx. The lending rules are from utlånsforskriften (Lovdata, last changed
// FOR-2024-12-04-2925): belåningsgrad max 90 % (§ 7), rammekreditt max 60 % (§ 7), betjeningsevne +3 prosentpoeng,
// at least 7 % (§ 5), gjeld max 5 × årsinntekt (§ 6), avdrag above 60 %: the lower of 2,5 % a year and a 30-year
// annuity (§ 9), flexibility 10 % of loans per quarter, 8 % in Oslo (§ 12). Startlån: Husbanken.
// Examples on the page: 10 % of 4 000 000 = 400 000 kr; 5 × 700 000 = 3 500 000 kr.

const a = (slug, text) => `<a href="/${slug}/">${text}</a>`;

export default {
  slug: 'lan-kreditt',
  updated: '2026-12-14T20:00:00+00:00',
  title: 'Lånekalkulatorer: boliglån, billån og refinansiering',
  description: 'Gratis lånekalkulatorer: boliglån, annuitetslån og serielån, egenkapital, belåningsgrad, refinansiering, startlån, billån og studielån.',
  h1: 'Lånekalkulatorer',
  intro: 'Her finner du 17 gratis lånekalkulatorer for boliglån, billån og studielån. Regn ut månedlig betaling på annuitetslån og serielån, se hvor mye egenkapital du trenger, sjekk belåningsgraden, og finn ut hva du sparer på refinansiering eller ekstra nedbetaling. Under listen forklarer vi kravene bankene må følge når de gir boliglån.',
  popularTitle: 'Mest brukte lånekalkulatorer',
  popular: ['lanekalkulator-2026', 'refinansiere-kalkulator', 'lanekasse-kalkulator', 'billan-kalkulator', 'egenkapital-kalkulator', 'leasing-kalkulator'],
  groups: [
    { key: 'boliglan', h2: 'Boliglån og nedbetaling', text: 'Månedlig betaling, annuitetslån og serielån, ekstra nedbetaling og refinansiering.' },
    { key: 'kjop', h2: 'Boligkjøp og egenkapital', text: 'Låneevne, egenkapital, belåningsgrad, startlån, sekundærbolig og å kjøpe ut en ektefelle.' },
    { key: 'kreditt', h2: 'Byggelån, rammelån og mellomfinansiering', text: 'Lån når du bygger, bytter bolig eller vil ha en kredittramme med sikkerhet i boligen.' },
    { key: 'bil', h2: 'Billån og leasing', text: 'Sammenlign billån og leasing før du kjøper bil.' },
    { key: 'studie', h2: 'Studielån', text: 'Nedbetaling og renter på studielånet fra Lånekassen.' },
  ],
  sections: [
    {
      h2: 'Annuitetslån eller serielån?',
      html: `<p>Med annuitetslån betaler du samme beløp hver måned. I starten er det meste renter, og avdragene øker etter hvert. Med serielån betaler du like store avdrag hver gang, så de første terminene er høyest og beløpet synker over tid. Serielån gir lavere renter totalt, mens annuitetslån gir lavere betaling i starten.</p>
<p>Sammenlign de to med ${a('annuitetslaan-kalkulator', 'annuitetslånkalkulatoren')} og ${a('serielan-kalkulator', 'serielånkalkulatoren')}, eller få en rask oversikt over rente og nedbetalingstid i ${a('lanekalkulator-2026', 'lånekalkulatoren')}.</p>`,
    },
    {
      h2: 'Egenkapital og belåningsgrad: kravene for boliglån',
      html: `<p>Utlånsforskriften setter grensene bankene må følge når de gir boliglån. De viktigste kravene er:</p>
<table><caption>Krav i utlånsforskriften (Lovdata)</caption><thead><tr><th scope="col">Krav</th><th scope="col">Grense</th></tr></thead><tbody>
<tr><th scope="row">Belåningsgrad, nedbetalingslån</th><td>Høyst 90 % av boligens verdi</td></tr>
<tr><th scope="row">Belåningsgrad, rammekreditt</th><td>Høyst 60 % av boligens verdi</td></tr>
<tr><th scope="row">Samlet gjeld</th><td>Høyst 5 ganger årsinntekten</td></tr>
<tr><th scope="row">Betjeningsevne</th><td>Tåle en renteøkning på 3 prosentpoeng, og minst 7 % rente</td></tr>
<tr><th scope="row">Avdrag</th><td>Ved belåning over 60 %: minst 2,5 % av lånet per år, eller det et 30-årig annuitetslån gir hvis det er lavere</td></tr>
</tbody></table>
<p>Når lånet kan være 90 prosent av verdien, må du ha minst 10 prosent i egenkapital. For en bolig til 4 000 000 kroner er det 400 000 kroner. Fellesgjeld i borettslag regnes med i belåningsgraden. Se kravet for din bolig med ${a('egenkapital-kalkulator', 'egenkapitalkalkulatoren')} og ${a('belaningsgrad-kalkulator', 'belåningsgradkalkulatoren')}.</p>`,
    },
    {
      h2: 'Hvor mye kan jeg låne?',
      html: `<p>Samlet gjeld kan være høyst fem ganger årsinntekten. Med 700 000 kroner i årsinntekt er grensen 3 500 000 kroner, og da regnes all gjeld med, også studielån og billån. I tillegg må du kunne betale lånet selv om renten stiger med 3 prosentpoeng, og banken skal regne med minst 7 prosent rente.</p>
<p>Bankene kan gjøre unntak fra kravene for inntil 10 prosent av lånene de gir hvert kvartal, og for inntil 8 prosent i Oslo. Har du vanskelig for å få lån i vanlig bank over lang tid, kan kommunen gi startlån: se ${a('startlan-kalkulator', 'startlånkalkulatoren')}.</p>`,
    },
    {
      h2: 'Refinansiering, ekstra nedbetaling og rammelån',
      html: `<p>Har du dyr gjeld, som forbrukslån eller kredittkort, kan du spare renter ved å samle den i boliglånet. ${a('refinansiere-kalkulator', 'Refinansieringskalkulatoren')} viser hva du sparer. Betaler du ekstra på lånet, betaler du mindre renter totalt og blir ferdig tidligere; se effekten i ${a('ekstra-nedbetaling-kalkulator', 'kalkulatoren for ekstra nedbetaling')}.</p>
<p>Et rammelån er en kreditt med sikkerhet i boligen der du betaler rente av det du bruker. Det kan være høyst 60 prosent av boligens verdi. Regn ut kostnaden med ${a('rammelans-kalkulator', 'rammelånkalkulatoren')}. Bygger du nytt eller kjøper før du har solgt, finnes ${a('byggelan-kalkulator', 'byggelånkalkulatoren')} og ${a('mellomfinansiering-kalkulator', 'mellomfinansieringskalkulatoren')}.</p>`,
    },
    {
      h2: 'Billån, leasing og studielån',
      html: `<p>Før du kjøper bil, kan du sammenligne månedskostnaden for ${a('billan-kalkulator', 'billån')} og ${a('leasing-kalkulator', 'leasing')}. Med leasing eier du ikke bilen, og du betaler for bruken i en avtalt periode.</p>
<p>Studielånet fra Lånekassen betales ned etter at du er ferdig med studiene. ${a('lanekasse-kalkulator', 'Lånekassekalkulatoren')} viser terminbeløp, renter og hvor lang tid nedbetalingen tar.</p>`,
    },
  ],
  faqTitle: 'Ofte stilte spørsmål om lån',
  faqs: [
    { q: 'Hvor mye egenkapital trenger jeg for å kjøpe bolig?', a: 'Du trenger minst 10 prosent av boligens verdi, fordi boliglånet kan være høyst 90 prosent. For en bolig til 4 000 000 kroner er det 400 000 kroner.' },
    { q: 'Hvor mye kan jeg låne til bolig?', a: 'Samlet gjeld kan være høyst fem ganger årsinntekten, og du må kunne betjene lånet selv om renten stiger med 3 prosentpoeng, minst til 7 prosent.' },
    { q: 'Hva er forskjellen på annuitetslån og serielån?', a: 'Annuitetslån har like store terminbeløp, mens serielån har like store avdrag. Serielån koster mindre i renter totalt, men terminbeløpet er høyest i starten.' },
    { q: 'Må jeg betale avdrag på boliglånet?', a: 'Ja, hvis lånet er over 60 prosent av boligens verdi. Da må du betale ned minst 2,5 prosent av lånet per år, eller det et annuitetslån over 30 år gir hvis det er lavere.' },
    { q: 'Hva er belåningsgrad?', a: 'Belåningsgrad er lånet ditt delt på boligens verdi, i prosent. Alle lån med pant i boligen regnes med, også fellesgjeld i borettslag.' },
    { q: 'Hvem kan få startlån?', a: 'Startlån fra kommunen er for deg som over lang tid har hatt problemer med å få lån i vanlig bank. Du søker hos kommunen din.' },
  ],
  sources: [
    { name: 'Lovdata: Utlånsforskriften', url: 'https://lovdata.no/dokument/SF/forskrift/2020-12-09-2648' },
    { name: 'Husbanken: Startlån og tilskudd fra kommunen', url: 'https://www.husbanken.no/startlan/' },
  ],
  relatedTitle: 'Relaterte kategorier',
  related: ['okonomi', 'skatt', 'hus-hjem'],
};

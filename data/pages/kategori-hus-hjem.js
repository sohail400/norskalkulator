// Pillar page /kategori/hus-hjem/ (owner's request 2026-12-14): its own text, tools in groups, FAQ and sources.
// Rendered by components/CategoryPillar.jsx. Figures: dokumentavgift 2,5 % of salgsverdi, fritak between ektefeller
// (Skatteetaten); Enova supports luft-til-vann and væske-til-vann varmepumpe, solcelleanlegg, etterisolering,
// apply before starting (Enova). Example on the page: 2,5 % of 4 000 000 = 100 000 kr.

const a = (slug, text) => `<a href="/${slug}/">${text}</a>`;

export default {
  slug: 'hus-hjem',
  updated: '2026-12-14T22:00:00+00:00',
  title: 'Kalkulatorer for hus og hjem: strøm, oppussing og bygg',
  description: 'Gratis kalkulatorer for hus og hjem: strømforbruk, nettleie, varmepumpe, boligverdi, dokumentavgift, maling, tapet, trapp, takvinkel og bjelker.',
  h1: 'Kalkulatorer for hus og hjem',
  intro: 'Her finner du 38 gratis kalkulatorer for bolig, oppussing og bygg. Regn ut strømforbruk og nettleie, se om varmepumpe eller solceller lønner seg, anslå boligverdi og dokumentavgift, finn ut hvor mye maling og tapet du trenger, og beregn trapp, takvinkel, snølast og bjelker. Kalkulatorene er sortert etter prosjekt, med tips og kilder under listen.',
  popularTitle: 'Mest brukte kalkulatorer for hus og hjem',
  popular: ['h-bjelke-kalkulator', 'trappekalkulator', 'downlights-kalkulator', 'kubikk-til-tonn-kalkulator', 'ipe-bjelke-kalkulator', 'stromforbruk-kalkulator'],
  groups: [
    { key: 'strom', h2: 'Strøm og energi', text: 'Strømforbruk, nettleie, strømstøtte, Norgespris, varmepumpe, solceller og vannforbruk.' },
    { key: 'bolig', h2: 'Boligverdi, kjøp og leie', text: 'Boligverdi, boligpriser, dokumentavgift, leiepris, hytte og innboforsikring.' },
    { key: 'oppussing', h2: 'Oppussing og kostnadsoverslag', text: 'Hva koster nytt bad, nytt tak, ny garasje, ny kledning eller maling?' },
    { key: 'materialer', h2: 'Maling, tapet og materialer', text: 'Mengde maling, tapetruller, betong, terrassebord, kledning og downlights.' },
    { key: 'bygg', h2: 'Bygg og konstruksjon', text: 'Trapp, takvinkel, snølast og bæreevne for H- og IPE-bjelker.' },
    { key: 'volum', h2: 'Volum og vekt', text: 'Kubikk, sylindervolum, tømmer og omregning fra kubikk til tonn.' },
    { key: 'fritid', h2: 'Fritid og vær', text: 'TV-størrelse, strikking, snowboardlengde og hvor kaldt det føles ute.' },
  ],
  sections: [
    {
      h2: 'Strømforbruk, nettleie og strømstøtte',
      html: `<p>Strømregningen består av to deler: strømprisen du betaler til strømleverandøren, og nettleien du betaler til nettselskapet. I tillegg kommer avgifter. Start med ${a('stromforbruk-kalkulator', 'strømforbrukskalkulatoren')} for å se hva apparatene og oppvarmingen bruker, og regn ut nettleien med ${a('nettleie-kalkulator', 'nettleiekalkulatoren')}.</p>
<p>Når strømprisen er høy, kan du se hva du får tilbake med ${a('stroemstoette-kalkulator', 'strømstøttekalkulatoren')}, eller sammenligne med fastpris i ${a('norgespris-kalkulator', 'Norgespris-kalkulatoren')}.</p>`,
    },
    {
      h2: 'Varmepumpe og solceller: lønner det seg?',
      html: `<p>En varmepumpe henter varme fra luften, jorda eller vannet og bruker mindre strøm enn panelovner. ${a('varmepumpe-kalkulator', 'Varmepumpekalkulatoren')} viser hva du kan spare per år, og ${a('solcelle-kalkulator', 'solcellekalkulatoren')} viser besparelse og nedbetalingstid for solceller på taket.</p>
<p>Enova gir støtte til blant annet luft-til-vann- og væske-til-vann-varmepumpe, solcelleanlegg og etterisolering. Du må søke før du setter i gang, ellers får du ikke støtte.</p>`,
    },
    {
      h2: 'Boligverdi og dokumentavgift ved boligkjøp',
      html: `<p>Kjøper du en selveierbolig, betaler du dokumentavgift når skjøtet tinglyses. Avgiften er 2,5 prosent av salgsverdien, så for en bolig til 4 000 000 kroner blir den 100 000 kroner. Regn ut beløpet med ${a('dokumentavgift-kalkulator', 'dokumentavgiftskalkulatoren')}, og husk det i budsjettet sammen med egenkapitalen.</p>
<p>Vil du vite hva boligen din er verdt, gir ${a('hva-er-min-bolig-verdt-kalkulator', 'boligverdikalkulatoren')} et anslag, og ${a('boligpriskalkulator', 'boligpriskalkulatoren')} viser hvordan prisene har utviklet seg. Skal du leie ut, finner du et nivå for husleien med ${a('leiepris-kalkulator', 'leiepriskalkulatoren')}.</p>`,
    },
    {
      h2: 'Oppussing: maling, tapet og kostnadsoverslag',
      html: `<p>Mål veggene, trekk fra vinduer og dører, og gang med antall strøk. Dekkevnen står på malingsspannet, og ${a('malingskalkulator', 'malingskalkulatoren')} regner ut hvor mange liter du trenger. Til tapet regner ${a('tapetkalkulator', 'tapetkalkulatoren')} ut antall ruller ut fra rommets mål og mønsterrapport.</p>
<p>Før du ber om tilbud fra håndverkere, gir kalkulatorene for ${a('pusse-opp-bad-pris-kalkulator', 'oppussing av bad')}, ${a('pris-nytt-tak-kalkulator', 'nytt tak')} og ${a('garasje-pris-kalkulator', 'ny garasje')} et første overslag, så du vet hva du kan forvente.</p>`,
    },
    {
      h2: 'Trapp, takvinkel og bjelker',
      html: `<p>${a('trappekalkulator', 'Trappekalkulatoren')} finner antall trinn, opptrinn og inntrinn ut fra etasjehøyden, og ${a('takvinkel-kalkulator', 'takvinkelkalkulatoren')} regner om mellom grader og prosent. For tak i snørike strøk viser ${a('snoelastkalkulator', 'snølastkalkulatoren')} hvor mye snøen veier.</p>
<p>${a('h-bjelke-kalkulator', 'H-bjelkekalkulatoren')} og ${a('ipe-bjelke-kalkulator', 'IPE-bjelkekalkulatoren')} gir et første anslag på dimensjon og bæreevne. Bærende konstruksjoner bør alltid kontrolleres av en fagperson før du bygger.</p>`,
    },
  ],
  faqTitle: 'Ofte stilte spørsmål om hus og hjem',
  faqs: [
    { q: 'Hvor mye er dokumentavgiften?', a: 'Dokumentavgiften er 2,5 prosent av boligens salgsverdi. For en bolig til 4 000 000 kroner blir den 100 000 kroner.' },
    { q: 'Hvem slipper å betale dokumentavgift?', a: 'Det finnes enkelte fritak, blant annet når en eiendom overføres mellom ektefeller. Skatteetaten har den fullstendige listen.' },
    { q: 'Kan jeg få støtte til varmepumpe eller solceller?', a: 'Enova gir støtte til luft-til-vann- og væske-til-vann-varmepumpe og til solcelleanlegg. Du må søke før du starter arbeidet.' },
    { q: 'Hvor mye maling trenger jeg?', a: 'Det avhenger av veggarealet, antall strøk og malingens dekkevne, som står på spannet. Malingskalkulatoren regner ut antall liter for deg.' },
    { q: 'Hva består strømregningen av?', a: 'Strømregningen består av strømprisen til strømleverandøren, nettleien til nettselskapet og avgifter.' },
    { q: 'Hvordan regner jeg om kubikk til tonn?', a: 'Du ganger volumet i kubikkmeter med materialets vekt per kubikkmeter. Kubikk til tonn-kalkulatoren har vekten for vanlige materialer som grus, sand og jord.' },
  ],
  sources: [
    { name: 'Skatteetaten: Dokumentavgift', url: 'https://www.skatteetaten.no/person/avgifter/dokumentavgift/' },
    { name: 'Enova: Støtte til tiltak i hjemmet', url: 'https://www.enova.no/privat/' },
  ],
  relatedTitle: 'Relaterte kategorier',
  related: ['lan-kreditt', 'okonomi', 'matematikk'],
};

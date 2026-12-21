// Pillar page /kategori/skatt/ (owner's request 2026-12-14): its own text, tools in groups, FAQ and sources.
// Rendered by components/CategoryPillar.jsx. Every figure is 2026 and checked against Skatteetaten (sources[]):
// trinnskatt 226 100 / 318 300 / 725 050 / 980 100 / 1 467 200 kr, 1,7 / 4,0 / 13,7 / 16,8 / 17,8 %;
// trygdeavgift 7,6 % lønn, 5,1 % pensjon, 10,8 % annen næring, nedre grense 99 650 kr; alminnelig inntekt 22 %
// (18,5 % tiltakssonen); minstefradrag 46 % maks 95 700 kr (lønn), 40 % maks 75 400 kr (pensjon);
// formuesskatt bunnfradrag 1 900 000 kr, kommune 0,35 %, stat 0,65 % til 21 500 000 kr og 0,75 % over.
// Sums shown on the page: 0,35 + 0,65 = 1,0 %, 0,35 + 0,75 = 1,1 %, 22 + 7,6 + 17,8 = 47,4 %.

const a = (slug, text) => `<a href="/${slug}/">${text}</a>`;

export default {
  slug: 'skatt',
  updated: '2026-12-14T20:00:00+00:00',
  title: 'Skattekalkulatorer 2026: lønn, trinnskatt og fradrag',
  description: 'Gratis skattekalkulatorer for 2026: tabelltrekk, skatt på lønn og pensjon, trinnskatt, fradrag, formuesskatt, aksjer, MVA og toll.',
  h1: 'Skattekalkulatorer',
  intro: 'Her finner du 25 gratis skattekalkulatorer med norske satser for 2026. Finn riktig tabelltrekk, regn ut skatt på lønn og pensjon, se trinnskatt og marginalskatt, sjekk fradrag for renter og reise, og beregn formuesskatt, skatt på aksjer, MVA og toll. Kalkulatorene er sortert etter tema, og under listen finner du satsene for 2026 med kilde.',
  popularTitle: 'Mest brukte skattekalkulatorer',
  popular: ['tabelltrekk-kalkulator', 'skattekalkulator', 'skattekalkulator-pensjonist', 'formuesskatt-kalkulator', 'reisefradragskalkulator', 'ufoeretrygd-kalkulator'],
  groups: [
    { key: 'lonn', h2: 'Skatt på lønn og pensjon', text: 'Tabelltrekk, skatt på lønn og pensjon, trinnskatt og marginalskatt.' },
    { key: 'fradrag', h2: 'Fradrag', text: 'Se hva fradrag for renter, arbeidsreise og pendling gir deg tilbake.' },
    { key: 'formue', h2: 'Formue og eiendom', text: 'Formuesskatt, formuesverdi, eiendomsskatt og skatt på utleie.' },
    { key: 'aksjer', h2: 'Aksjer og gevinst', text: 'Skatt på aksjeutbytte og gevinst ved salg.' },
    { key: 'naering', h2: 'Næring, MVA og toll', text: 'Enkeltpersonforetak, arbeidsgiveravgift, arbeidsgiverkostnader, firmabil, merverdiavgift og toll ved import.' },
    { key: 'trygd', h2: 'Uføretrygd', text: 'Anslå uføretrygd og barnetillegg, som skattlegges som personinntekt.' },
  ],
  sections: [
    {
      h2: 'Slik beregnes skatt på lønn i 2026',
      html: `<p>Skatten på lønn består av tre deler. Du betaler 22 prosent skatt på alminnelig inntekt, det vil si inntekten etter fradrag (18,5 prosent i tiltakssonen i Troms og Finnmark). I tillegg betaler du 7,6 prosent trygdeavgift og trinnskatt av personinntekten, altså bruttolønnen før fradrag.</p>
<p>${a('skattekalkulator', 'Skattekalkulatoren')} setter delene sammen og viser lønn etter skatt. Vil du vite hva som trekkes hver måned, finner du riktig trekk med ${a('tabelltrekk-kalkulator', 'tabelltrekk-kalkulatoren')}.</p>`,
    },
    {
      h2: 'Trinnskatt 2026: satser og innslagspunkt',
      html: `<p>Trinnskatten er progressiv: hver sats gjelder bare den delen av personinntekten som ligger i trinnet. De første 226 100 kronene er fri for trinnskatt.</p>
<table><caption>Trinnskatt 2026 (Skatteetaten)</caption><thead><tr><th scope="col">Trinn</th><th scope="col">Personinntekt</th><th scope="col">Sats</th></tr></thead><tbody>
<tr><th scope="row">Trinn 1</th><td>226 101–318 300 kr</td><td>1,7 %</td></tr>
<tr><th scope="row">Trinn 2</th><td>318 301–725 050 kr</td><td>4,0 %</td></tr>
<tr><th scope="row">Trinn 3</th><td>725 051–980 100 kr</td><td>13,7 %</td></tr>
<tr><th scope="row">Trinn 4</th><td>980 101–1 467 200 kr</td><td>16,8 %</td></tr>
<tr><th scope="row">Trinn 5</th><td>fra 1 467 201 kr</td><td>17,8 %</td></tr>
</tbody></table>
<p>Marginalskatten er skatten på den neste kronen du tjener. På lønn i trinn 5 blir den 47,4 prosent (22 + 7,6 + 17,8). ${a('trinnskattekalkulator', 'Trinnskattkalkulatoren')} viser trinnskatten din, og ${a('marginalskatt-kalkulator', 'marginalskattkalkulatoren')} viser hva en lønnsøkning gir etter skatt.</p>`,
    },
    {
      h2: 'Fradrag som senker skatten',
      html: `<p>Fradrag trekkes fra alminnelig inntekt, så hver krone i fradrag sparer deg for 22 øre i skatt. Minstefradraget får du automatisk: i 2026 er det 46 prosent av lønnsinntekten, men høyst 95 700 kroner.</p>
<p>Har du boliglån, viser ${a('rentefradrag-kalkulator', 'rentefradragskalkulatoren')} hva renteutgiftene gir tilbake. For lang vei til jobben regner ${a('reisefradragskalkulator', 'reisefradragskalkulatoren')} ut fradraget for arbeidsreiser, og bor du borte fra hjemmet på grunn av jobb, finner du fradrag for kost og losji i ${a('pendlerfradrag-kalkulator', 'pendlerfradragskalkulatoren')}. ${a('skattefradragskalkulator', 'Skattefradragskalkulatoren')} samler de vanligste fradragene.</p>`,
    },
    {
      h2: 'Formuesskatt og formuesverdi',
      html: `<p>Formuesskatt betales av nettoformuen, det vil si formuesverdien av det du eier minus gjeld. I 2026 er bunnfradraget 1 900 000 kroner, og ektefeller som skattlegges under ett får det dobbelte. Over bunnfradraget er satsen 1,0 prosent (0,35 til kommunen og 0,65 til staten), og 1,1 prosent på nettoformue over 21 500 000 kroner.</p>
<p>Formuesverdien er ofte lavere enn markedsverdien, fordi bolig og aksjer får verdsettingsrabatt. Regn ut verdien med ${a('formuesverdi-kalkulator', 'formuesverdikalkulatoren')} og skatten med ${a('formuesskatt-kalkulator', 'formuesskattkalkulatoren')}. Eiendomsskatt er en egen skatt som kommunen bestemmer, se ${a('eiendomsskatt-kalkulator', 'eiendomsskattkalkulatoren')}.</p>`,
    },
    {
      h2: 'Skatt på pensjon, aksjer og næring',
      html: `<p>Pensjon skattlegges med lavere trygdeavgift enn lønn, 5,1 prosent, og minstefradraget for pensjon er 40 prosent, høyst 75 400 kroner. ${a('skattekalkulator-pensjonist', 'Skattekalkulatoren for pensjonister')} viser pensjon etter skatt.</p>
<p>Utbytte og gevinst på aksjer beregnes med ${a('aksje-skatt-kalkulator', 'aksjeskattkalkulatoren')}, og skatten på utbytte alene med ${a('utbytteskatt-kalkulator', 'utbytteskattkalkulatoren')}. Driver du enkeltpersonforetak, er trygdeavgiften på næringsinntekt 10,8 prosent; se ${a('enkeltmannsforetak-skatt-kalkulator', 'skattekalkulatoren for enkeltmannsforetak')}. Til merverdiavgift og import bruker du ${a('mva-kalkulator', 'MVA-kalkulatoren')} og ${a('toll-kalkulator', 'tollkalkulatoren')}.</p>`,
    },
  ],
  faqTitle: 'Ofte stilte spørsmål om skatt',
  faqs: [
    { q: 'Hvor mye skatt betaler jeg av lønnen?', a: 'Det avhenger av inntekten. Du betaler 22 prosent av alminnelig inntekt etter fradrag, 7,6 prosent trygdeavgift og trinnskatt på personinntekt over 226 100 kroner. Skattekalkulatoren regner ut summen for deg.' },
    { q: 'Hva er trinnskatt i 2026?', a: 'Trinnskatt er en progressiv skatt på personinntekt over 226 100 kroner. Satsene i 2026 er 1,7, 4,0, 13,7, 16,8 og 17,8 prosent i de fem trinnene.' },
    { q: 'Hva er marginalskatt?', a: 'Marginalskatt er skatten du betaler på den neste kronen du tjener. For lønn i det øverste trinnet i 2026 er den 47,4 prosent.' },
    { q: 'Når må jeg betale formuesskatt?', a: 'Du betaler formuesskatt når nettoformuen er over 1 900 000 kroner i 2026, eller over det dobbelte for ektefeller som skattlegges under ett. Satsen er 1,0 prosent, og 1,1 prosent over 21 500 000 kroner.' },
    { q: 'Hvor stort er minstefradraget i 2026?', a: 'Minstefradraget er 46 prosent av lønnsinntekten, høyst 95 700 kroner. For pensjon er det 40 prosent, høyst 75 400 kroner.' },
    { q: 'Hvor mye trygdeavgift betaler jeg?', a: 'Trygdeavgiften i 2026 er 7,6 prosent av lønn, 5,1 prosent av pensjon og 10,8 prosent av annen næringsinntekt. Du betaler ingen trygdeavgift hvis personinntekten er under 99 650 kroner.' },
  ],
  sources: [
    { name: 'Skatteetaten: Trinnskatt', url: 'https://www.skatteetaten.no/satser/trinnskatt/' },
    { name: 'Skatteetaten: Trygdeavgift', url: 'https://www.skatteetaten.no/satser/trygdeavgift/' },
    { name: 'Skatteetaten: Formuesskatt', url: 'https://www.skatteetaten.no/satser/formuesskatt/' },
  ],
  relatedTitle: 'Relaterte kategorier',
  related: ['okonomi', 'lan-kreditt', 'hus-hjem'],
};

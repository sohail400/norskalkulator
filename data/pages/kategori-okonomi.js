// Pillar page /kategori/okonomi/ (owner approved 2026-12-14): its own text, tools in groups, FAQ and sources.
// Rendered by components/CategoryPillar.jsx. Every figure below is checked against its source (sources[]):
// feriepenger 10,2 / 12 / 12,5 / 14,3 % (Arbeidstilsynet), G 136 549 kr fra 1. mai 2026, 130 160 kr i 2025,
// +4,9085 % (Nav), KPI november 2026 = 104,2 (2025=100), 12-månedersendring 3,3 % (SSB).
// The tools and their group come from data/tools.js (`group`); the order of `groups` is the order on the page.

const a = (slug, text) => `<a href="/${slug}/">${text}</a>`;

export default {
  slug: 'okonomi',
  updated: '2026-12-14T22:00:00+00:00',
  title: 'Økonomi-kalkulatorer: lønn, sparing og budsjett',
  description: 'Gratis økonomikalkulatorer for Norge: lønn etter skatt, feriepenger, sparing, budsjett, NAV-ytelser, KPI og valuta. Oppdatert for 2026.',
  h1: 'Økonomi-kalkulatorer',
  intro: 'Her finner du 54 gratis økonomikalkulatorer for privatøkonomien i Norge. Regn ut nettolønn og feriepenger, se hva sparingen vokser til med renters rente, lag et budsjett, anslå dagpenger, AAP og foreldrepenger fra Nav, juster beløp med KPI og omregn valuta. Kalkulatorene er sortert etter hva du skal gjøre, og under listen forklarer vi de viktigste begrepene.',
  popularTitle: 'Mest brukte økonomikalkulatorer',
  popular: ['lonnskalkulator', 'feriepengekalkulator', 'hoeyrentekonto-kalkulator', 'budsjett-kalkulator', 'klarna-delbetaling-kalkulator', 'prisindeks-kalkulator'],
  groups: [
    { key: 'lonn', h2: 'Lønn og inntekt', text: 'Fra bruttolønn til utbetalt lønn, timelønn, feriepenger og lønnsutvikling.' },
    { key: 'sparing', h2: 'Sparing og investering', text: 'Renters rente, høyrentekonto, BSU, IPS, fond og avkastning på investeringer.' },
    { key: 'budsjett', h2: 'Budsjett og gjeld', text: 'Månedsbudsjett, levekostnader, gjeld, delbetaling, forsinkelsesrente og husleie.' },
    { key: 'nav', h2: 'NAV og trygd', text: 'Dagpenger, sykepenger, AAP, foreldrepenger, pensjon og andre ytelser fra folketrygden.' },
    { key: 'kpi', h2: 'Inflasjon og KPI', text: 'Juster beløp og lønn for prisveksten med konsumprisindeksen.' },
    { key: 'valuta', h2: 'Valuta og edelmetaller', text: 'Omregn euro, pund, svenske kroner og bitcoin, og regn ut verdien av gull og sølv.' },
    { key: 'forsikring', h2: 'Forsikring', text: 'Anslå hva båtforsikring og reiseforsikring koster.' },
    { key: 'familie', h2: 'Familie og samliv', text: 'Barnebidrag, og hvordan formue og gjeld kan deles ved skilsmisse eller samlivsbrudd.' },
  ],
  sections: [
    {
      h2: 'Lønn, feriepenger og nettoinntekt',
      html: `<p>Bruttolønn er lønnen før skatt, mens nettolønn er det du faktisk får utbetalt etter skattetrekk og andre trekk. ${a('lonnskalkulator', 'Lønnskalkulatoren')} regner ut nettolønn per måned og år, og ${a('brutto-vs-netto', 'brutto vs netto-kalkulatoren')} viser forskjellen side om side. Har du timelønn, kan du gjøre den om til årslønn med ${a('timelonn-kalkulator', 'timelønnskalkulatoren')}.</p>
<p>Feriepenger tjenes opp året før ferien. Ifølge Arbeidstilsynet skal feriepengene være minst 10,2 prosent av feriepengegrunnlaget, og arbeidstakere over 60 år har rett på minst 12,5 prosent. Med tariffavtale og fem ferieuker er satsen normalt 12 prosent, og 14,3 prosent for dem over 60. ${a('feriepengekalkulator', 'Feriepengekalkulatoren')} regner ut beløpet for deg.</p>`,
    },
    {
      h2: 'Sparing, renter og renters rente',
      html: `<p>Renters rente betyr at du får rente også av rentene du har tjent tidligere. Derfor vokser sparing raskere jo lenger pengene står, og et lite månedlig beløp kan bli mye over mange år. Se effekten i ${a('renters-rente-kalkulator', 'renters rente-kalkulatoren')}, eller legg inn et fast månedsbeløp i ${a('sparekalkulator', 'sparekalkulatoren')}.</p>
<p>Til trygg sparing kan du sammenligne ${a('hoeyrentekonto-kalkulator', 'høyrentekonto')} og ${a('fastrenteinnskudd-kalkulator', 'fastrenteinnskudd')}. Sparer du til første bolig, viser ${a('bsu-kalkulator', 'BSU-kalkulatoren')} sparing og skattefradrag. Til langsiktig sparing finnes ${a('ips-kalkulator', 'IPS-kalkulatoren')} for pensjonssparing og ${a('fire-kalkulator', 'FIRE-kalkulatoren')} for deg som vil bli økonomisk uavhengig.</p>`,
    },
    {
      h2: 'Budsjett, gjeld og delbetaling',
      html: `<p>Et budsjett starter med inntekten etter skatt. Trekk fra faste utgifter som bolig, strøm og forsikring, deretter mat, transport og andre løpende utgifter. Det som er igjen, kan gå til sparing eller nedbetaling av gjeld. ${a('budsjett-kalkulator', 'Budsjettkalkulatoren')} viser overskudd og sparerate, og ${a('referansebudsjettet-kalkulator', 'referansebudsjett-kalkulatoren')} sammenligner utgiftene dine med SIFOs referansebudsjett.</p>
<p>Har du flere lån og kreditter, gir ${a('gjeldskalkulator', 'gjeldskalkulatoren')} oversikt over samlet gjeld. Før du velger delbetaling i nettbutikk, kan ${a('klarna-delbetaling-kalkulator', 'delbetalingskalkulatoren')} vise månedlig kostnad og renter. Betaler du en regning for sent, regner ${a('forsinkelsesrente-kalkulator', 'forsinkelsesrentekalkulatoren')} ut renten.</p>`,
    },
    {
      h2: 'NAV-ytelser og grunnbeløpet (G)',
      html: `<p>Grunnbeløpet i folketrygden, ofte kalt G, brukes til å beregne mange av Navs utbetalinger. Det oppdateres 1. mai hvert år. Fra 1. mai 2026 er G 136 549 kroner, opp fra 130 160 kroner i 2025, en økning på 4,9085 prosent. ${a('grunnbelop-kalkulator', 'Grunnbeløp-kalkulatoren')} regner om mellom kroner og G.</p>
<p>Med kalkulatorene i gruppen NAV og trygd kan du anslå ${a('dagpengekalkulator-2026', 'dagpenger')}, ${a('aap-kalkulator', 'arbeidsavklaringspenger (AAP)')}, ${a('foreldrepenger-kalkulator', 'foreldrepenger')} og ${a('minstepensjon-kalkulator', 'minstepensjon')}. Svaret er et anslag. Det endelige beløpet fastsetter Nav.</p>`,
    },
    {
      h2: 'Inflasjon og KPI: hva er pengene verdt i dag?',
      html: `<p>Konsumprisindeksen (KPI) fra SSB måler hvordan prisene på varer og tjenester utvikler seg. I november 2026 var KPI 104,2 (2025 = 100), og prisene var 3,3 prosent høyere enn ett år tidligere. ${a('prisindeks-kalkulator', 'Prisindekskalkulatoren')} viser hva et beløp fra et tidligere år er verdt i dagens kroner.</p>
<p>KPI brukes også når husleie, kontrakter og lønn skal justeres for prisvekst. Bruk ${a('indeksregulerings-kalkulator', 'indeksreguleringskalkulatoren')} for husleie og avtaler, og ${a('kpi-kalkulator-lonn', 'KPI-kalkulatoren for lønn')} for å se om lønnen din har holdt følge med prisene.</p>`,
    },
  ],
  faqTitle: 'Ofte stilte spørsmål om privatøkonomi',
  faqs: [
    { q: 'Hva er forskjellen på bruttolønn og nettolønn?', a: 'Bruttolønn er lønnen før skatt og andre trekk. Nettolønn er beløpet du får utbetalt etter skattetrekk og eventuelle andre trekk.' },
    { q: 'Hvor mye får jeg i feriepenger?', a: 'Du får minst 10,2 prosent av feriepengegrunnlaget, og minst 12,5 prosent hvis du er over 60 år. Med tariffavtale og fem ferieuker er satsen normalt 12 prosent, eller 14,3 prosent over 60 år.' },
    { q: 'Hva er grunnbeløpet (G) i 2026?', a: 'Grunnbeløpet er 136 549 kroner fra 1. mai 2026. Nav bruker det til å beregne blant annet dagpenger, AAP og pensjon, og det justeres 1. mai hvert år.' },
    { q: 'Hvordan finner jeg ut hva et gammelt beløp er verdt i dag?', a: 'Du justerer beløpet med konsumprisindeksen (KPI) fra SSB. Prisindekskalkulatoren gjør dette for deg: legg inn beløpet og året, så ser du verdien i dagens kroner.' },
    { q: 'Hva er renters rente?', a: 'Renters rente betyr at rentene du tjener legges til sparebeløpet og selv gir rente. Jo lenger pengene står, jo større blir effekten.' },
    { q: 'Hvordan lager jeg et enkelt månedsbudsjett?', a: 'Start med inntekten etter skatt, trekk fra faste utgifter og deretter løpende utgifter som mat og transport. Det som blir igjen, kan settes av til sparing eller nedbetaling av gjeld.' },
    { q: 'Hvor finner jeg MVA-, toll- og skattekalkulatorer?', a: 'De ligger i kategorien Skatt, sammen med tabelltrekk, skattekalkulator og formuesverdi. Lånekalkulatoren ligger under Lån og kreditt.' },
  ],
  sources: [
    { name: 'Arbeidstilsynet: Feriepenger', url: 'https://www.arbeidstilsynet.no/arbeidsforhold/ferie/feriepenger/' },
    { name: 'Nav: Grunnbeløpet i folketrygden', url: 'https://www.nav.no/grunnbelopet' },
    { name: 'SSB: Konsumprisindeksen', url: 'https://www.ssb.no/priser-og-prisindekser/konsumpriser/statistikk/konsumprisindeksen' },
  ],
  relatedTitle: 'Relaterte kategorier',
  related: ['skatt', 'lan-kreditt', 'hus-hjem'],
};

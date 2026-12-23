// Pillar page /kategori/okonomi/ (owner approved 2026-12-14): its own text, tools in groups, FAQ and sources.
// Rendered by components/CategoryPillar.jsx. Every figure below is checked against its source (sources[]):
// feriepenger 10,2 / 12 / 12,5 / 14,3 % (Arbeidstilsynet), G 136 549 kr fra 1. mai 2026, 130 160 kr i 2025,
// +4,9085 % (Nav), KPI november 2026 = 104,2 (2025=100), 12-månedersendring 3,3 % (SSB).
// Dagpenger 62,4 % av tidligere inntekt, inntekt over 819 294 kr (6 G) regnes ikke med (nav.no/dagpenger);
// sykepenger dekker inntekt opp til 819 294 kr (6 G), arbeidsgiveren betaler de første 16 dagene (nav.no/sykepenger), checked 2026-12-15.
// The tools and their group come from data/tools.js (`group`); the order of `groups` is the order on the page.

const a = (slug, text) => `<a href="/${slug}/">${text}</a>`;

export default {
  slug: 'okonomi',
  updated: '2026-12-15T21:00:00+00:00',
  title: 'Økonomi-kalkulatorer: lønn, sparing og budsjett',
  description: 'Gratis økonomikalkulatorer for Norge: lønn etter skatt, feriepenger, sparing, budsjett, NAV-ytelser, KPI og valuta. Oppdatert for 2026.',
  h1: 'Økonomi-kalkulatorer',
  intro: 'Her finner du 68 gratis økonomikalkulatorer for privatøkonomien i Norge. Regn ut nettolønn og feriepenger, se hva sparingen vokser til med renters rente, lag et budsjett, anslå dagpenger, AAP og foreldrepenger fra Nav, juster beløp med KPI og omregn valuta. Kalkulatorene er sortert etter hva du skal gjøre, og under listen forklarer vi de viktigste begrepene.',
  tasksTitle: 'Hva vil du regne ut?',
  tasks: [
    ['Hva får jeg utbetalt etter skatt?', 'lonnskalkulator'],
    ['Hvor mye får jeg i feriepenger?', 'feriepengekalkulator'],
    ['Hvor mye får jeg i dagpenger?', 'dagpengekalkulator-2026'],
    ['Hvor mye får jeg i sykepenger?', 'sykepenger-kalkulator'],
    ['Hva vokser sparingen til?', 'renters-rente-kalkulator'],
    ['Går budsjettet mitt i pluss?', 'budsjett-kalkulator'],
    ['Hva er et gammelt beløp verdt i dag?', 'prisindeks-kalkulator'],
    ['Hva er euro i norske kroner?', 'euro-til-kroner-kalkulator'],
  ],
  popularTitle: 'Mest brukte økonomikalkulatorer',
  popular: ['lonnskalkulator', 'feriepengekalkulator', 'hoeyrentekonto-kalkulator', 'budsjett-kalkulator', 'klarna-delbetaling-kalkulator', 'prisindeks-kalkulator'],
  groups: [
    { key: 'lonn', h2: 'Lønn og inntekt', text: 'Fra bruttolønn til utbetalt lønn, timelønn, stillingsprosent, feriepenger, lønnsoppgjør og lønnsutvikling.', also: ['tabelltrekk-kalkulator', 'skattekalkulator', 'marginalskatt-kalkulator'] },
    { key: 'sparing', h2: 'Sparing og investering', text: 'Renters rente, høyrentekonto, BSU, IPS, fond og avkastning på investeringer.', also: ['aksjegevinst-skatt-kalkulator', 'gevinstskatt-kalkulator'] },
    { key: 'budsjett', h2: 'Budsjett og gjeld', text: 'Månedsbudsjett, levekostnader, gjeld, delbetaling, forsinkelsesrente og husleie.', also: ['lanekalkulator-2026', 'refinansiere-kalkulator', 'stromforbruk-kalkulator'] },
    { key: 'nav', h2: 'NAV og trygd', text: 'Dagpenger, sykepenger, pleiepenger, AAP, foreldrepenger, pensjon, pensjonsalder, barnepensjon og andre ytelser fra folketrygden.', also: ['ufoeretrygd-kalkulator', 'skattekalkulator-pensjonist'] },
    { key: 'kpi', h2: 'Inflasjon og KPI', text: 'Juster beløp og lønn for prisveksten med konsumprisindeksen.' },
    { key: 'valuta', h2: 'Valuta og edelmetaller', text: 'Regn om mellom alle valutaer med dagens kurs fra Norges Bank, omregn dollar, euro, pund, sveitsiske franc, svenske kroner og bitcoin, finn IBAN for kontonummeret ditt, og regn ut verdien av gull og sølv.' },
    { key: 'forsikring', h2: 'Forsikring', text: 'Anslå hva båtforsikring og reiseforsikring koster, og regn ut erstatning ved yrkesskade.' },
    { key: 'familie', h2: 'Familie og samliv', text: 'Barnehagepris, SFO-pris, barnetrygd, kontantstøtte, barnebidrag, og hvordan formue og gjeld kan deles ved skilsmisse eller samlivsbrudd.', also: ['kjoepe-ut-ektefelle-av-bolig-kalkulator'] },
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
<p>Med kalkulatorene i gruppen NAV og trygd kan du anslå ${a('dagpengekalkulator-2026', 'dagpenger')}, ${a('aap-kalkulator', 'arbeidsavklaringspenger (AAP)')}, ${a('foreldrepenger-kalkulator', 'foreldrepenger')} og ${a('minstepensjon-kalkulator', 'minstepensjon')}. Svaret er et anslag. Det endelige beløpet fastsetter Nav.</p>
<p>Dagpenger er 62,4 prosent av den tidligere inntekten din, og inntekt over 819 294 kroner (6 G) regnes ikke med. Sykepenger skal dekke inntekten du vanligvis har, også her opp til 6 G. Er du arbeidstaker, betaler arbeidsgiveren de første 16 dagene, og deretter overtar Nav. ${a('sykepenger-kalkulator', 'Sykepengekalkulatoren')} og ${a('permittering-lonn-kalkulator', 'permitteringskalkulatoren')} viser hva det betyr for deg.</p>`,
    },
    {
      h2: 'Inflasjon og KPI: hva er pengene verdt i dag?',
      html: `<p>Konsumprisindeksen (KPI) fra SSB måler hvordan prisene på varer og tjenester utvikler seg. I november 2026 var KPI 104,2 (2025 = 100), og prisene var 3,3 prosent høyere enn ett år tidligere. ${a('prisindeks-kalkulator', 'Prisindekskalkulatoren')} viser hva et beløp fra et tidligere år er verdt i dagens kroner.</p>
<p>KPI brukes også når husleie, kontrakter og lønn skal justeres for prisvekst. Bruk ${a('indeksregulerings-kalkulator', 'indeksreguleringskalkulatoren')} for husleie og avtaler, og ${a('kpi-kalkulator-lonn', 'KPI-kalkulatoren for lønn')} for å se om lønnen din har holdt følge med prisene.</p>`,
    },
    {
      h2: 'Valuta, gull og sølv',
      html: `<p>Skal du på ferie eller handle fra utlandet, regner ${a('euro-til-kroner-kalkulator', 'euro til kroner-kalkulatoren')}, ${a('pund-til-nok-kalkulator', 'pund til NOK-kalkulatoren')} og ${a('sek-til-nok-kalkulator', 'SEK til NOK-kalkulatoren')} om beløpet til norske kroner. Husk at banken eller kortselskapet ofte bruker en litt annen kurs enn midtkursen, og at det kan komme gebyrer i tillegg.</p>
<p>Verdien av gull og sølv avhenger av vekt, renhet og dagens pris. ${a('gullkalkulator', 'Gullkalkulatoren')} og ${a('soelvpris-kalkulator', 'sølvpriskalkulatoren')} regner ut dette, og ${a('bitcoin-kalkulator-nok', 'bitcoinkalkulatoren')} gjør om bitcoin til kroner.</p>`,
    },
    {
      h2: 'Barnebidrag og økonomi ved samlivsbrudd',
      html: `<p>Når foreldre ikke bor sammen, skal den som ikke har barnet boende fast hos seg, bidra til forsørgelsen. Bidraget avhenger blant annet av inntektene til begge foreldrene og hvor mye samvær det er. ${a('barnebidrag-kalkulator', 'Barnebidragskalkulatoren')} gir et anslag, men et vedtak fra Nav eller en avtale mellom foreldrene avgjør beløpet.</p>
<p>Ved skilsmisse eller samlivsbrudd må formue og gjeld deles. Reglene er ulike for gifte og samboere, så velg riktig kalkulator: ${a('skilsmisse-kalkulator', 'skilsmissekalkulatoren')} for gifte og ${a('samlivsbrudd-kalkulator', 'samlivsbruddkalkulatoren')} for samboere.</p>`,
    },
    {
      h2: 'Fem enkle grep for bedre privatøkonomi',
      html: `<ol>
<li><strong>Kjenn inntekten din.</strong> Bruk nettolønnen, ikke bruttolønnen, når du planlegger. ${a('lonnskalkulator', 'Lønnskalkulatoren')} viser hva du får utbetalt.</li>
<li><strong>Lag et budsjett med de faktiske tallene.</strong> Hent utgiftene fra kontoutskriften de siste månedene, og legg dem inn i ${a('budsjett-kalkulator', 'budsjettkalkulatoren')}.</li>
<li><strong>Bygg en buffer.</strong> En egen konto for uforutsette utgifter gjør at en tannlegeregning eller en bilreparasjon ikke må betales med kredittkort.</li>
<li><strong>Betal ned dyr gjeld først.</strong> Kredittkort og forbrukslån har ofte høyere rente enn du får på sparekontoen. ${a('gjeldskalkulator', 'Gjeldskalkulatoren')} gir oversikt.</li>
<li><strong>Spar fast hver måned.</strong> Et fast beløp som trekkes rett etter lønning, er lettere å holde enn å spare det som blir igjen. Se hva det kan bli med ${a('sparekalkulator', 'sparekalkulatoren')}.</li>
</ol>
<p>Kalkulatorene viser regneeksempler med tallene du legger inn. De avgjør ikke om du har rett til en ytelse, og de er ikke personlig økonomisk rådgivning.</p>`,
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
    { q: 'Hvor mye får jeg i dagpenger?', a: 'Dagpenger er 62,4 prosent av den tidligere inntekten din. Inntekt over 819 294 kroner (6 G) regnes ikke med. Forsørger du barn under 18 år, kan du få barnetillegg. Dagpengekalkulatoren gir et anslag, og Nav fastsetter beløpet.' },
    { q: 'Hvor mye får jeg i sykepenger?', a: 'Sykepenger skal dekke inntekten du vanligvis har, opp til 819 294 kroner (6 G) i året. Er du arbeidstaker, betaler arbeidsgiveren de første 16 dagene, og deretter betaler Nav.' },
    { q: 'Hvor mye bør jeg spare i måneden?', a: 'Det finnes ikke ett riktig beløp. Start med budsjettet: se hva som er igjen etter faste og løpende utgifter, sett av til en buffer og betal ned dyr gjeld. Et fast beløp som trekkes rett etter lønning, er lettest å holde.' },
    { q: 'Hva er forskjellen på nominell og effektiv rente?', a: 'Nominell rente er renten på lånet eller kontoen uten gebyrer. Effektiv rente tar med gebyrer og hvor ofte renten legges til, og viser derfor den reelle årlige kostnaden. Sammenlign lån på effektiv rente. Lånekalkulatorene ligger under Lån og kreditt.' },
    { q: 'Hvor finner jeg MVA-, toll- og skattekalkulatorer?', a: 'De ligger i kategorien Skatt, sammen med tabelltrekk, skattekalkulator og formuesverdi. Lånekalkulatoren ligger under Lån og kreditt.' },
  ],
  sources: [
    { name: 'Arbeidstilsynet: Feriepenger', url: 'https://www.arbeidstilsynet.no/arbeidsforhold/ferie/feriepenger/' },
    { name: 'Nav: Grunnbeløpet i folketrygden', url: 'https://www.nav.no/grunnbelopet' },
    { name: 'Nav: Dagpenger', url: 'https://www.nav.no/dagpenger' },
    { name: 'Nav: Sykepenger', url: 'https://www.nav.no/sykepenger' },
    { name: 'SSB: Konsumprisindeksen', url: 'https://www.ssb.no/priser-og-prisindekser/konsumpriser/statistikk/konsumprisindeksen' },
  ],
  relatedTitle: 'Relaterte kategorier',
  related: ['skatt', 'lan-kreditt', 'hus-hjem'],
};

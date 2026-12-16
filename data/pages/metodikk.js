// https://norskalkulator.com/metodikk/ (new page, owner's request 2026-12-16): how the calculators are made, checked and
// updated. Info page without a calculator, rendered by components/ToolPage.jsx (`info: true`). Every statement here must
// stay true for the site: change the text when the way of working changes.
const site = 'https://norskalkulator.com';

const page = {
  slug: 'metodikk',
  info: true,
  published: '2026-12-16T12:00:00+01:00',
  updated: '2026-12-16T12:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'Metodikk – slik lager og kontrollerer vi kalkulatorene',
  description: 'Slik lager, tester og oppdaterer vi kalkulatorene på Norskalkulator: offisielle kilder, faste oppdateringer, tester og retting av feil.',
  h1: 'Metodikk: slik lager og kontrollerer vi kalkulatorene',
  breadcrumb: 'Metodikk',
  intro: 'Norskalkulator har over 240 gratis kalkulatorer for skatt, lønn, lån, bolig, helse og matematikk. Her forklarer vi hvor tallene kommer fra, hvordan vi tester beregningene, når vi oppdaterer dem, og hva kalkulatorene ikke kan svare på.',
  sections: [
    {
      h2: 'Kildene vi bygger på',
      html: `<p>Satser, grenser og regler hentes fra offentlige og faglige primærkilder, ikke fra andre kalkulatorer. Hvilken kilde som gjelder, står på hver kalkulator, ofte med lenke rett til tallet vi har brukt.</p>
<ul>
<li><strong>Skatt og trekk:</strong> Skatteetatens satser og trekktabeller.</li>
<li><strong>Trygd og ytelser:</strong> Nav, blant annet grunnbeløpet (G), dagpenger og sykepenger.</li>
<li><strong>Priser og inflasjon:</strong> konsumprisindeksen fra SSB.</li>
<li><strong>Lover og forskrifter:</strong> Lovdata, for eksempel utlånsforskriften og helligdagsloven.</li>
<li><strong>Bygg:</strong> byggteknisk forskrift (TEK17) og veiledningen fra Direktoratet for byggkvalitet, og produsentenes profiltabeller for stål.</li>
<li><strong>Arbeidsliv:</strong> Arbeidstilsynet.</li>
<li><strong>Begreper i matematikk:</strong> Store norske leksikon.</li>
</ul>`,
    },
    {
      h2: 'Slik tester vi beregningene',
      html: `<p>En kalkulator er bare nyttig hvis svaret stemmer. Derfor kontrollerer vi både regnestykkene og sidene de står på.</p>`,
      sub: [
        { h3: 'Mot offisielle tabeller', html: '<p>Der det finnes en offisiell fasit, sammenligner vi med den. <a href="/tabelltrekk-kalkulator/">Tabelltrekk-kalkulatoren</a> testes automatisk mot Skatteetatens trekktabeller, og <a href="/trappekalkulator/">trappekalkulatoren</a> mot kravene i TEK17 slik Direktoratet for byggkvalitet forklarer dem.</p>' },
        { h3: 'Faste regneeksempler', html: '<p>Vi har lagret regneeksempler med kjente svar for kalkulatorene. Når vi endrer noe, kjører vi eksemplene på nytt, slik at en endring ikke gir et annet svar uten at vi har ment det.</p>' },
        { h3: 'Automatiske sjekker av hver side', html: '<p>Hver gang nettstedet bygges, kontrolleres alle sidene automatisk: lenker, sidetitler, beskrivelser, strukturerte data og nettstedskart. Finnes det en feil, blir ingenting publisert. Vi tester også at sidene fungerer på mobil, at knapper er store nok å trykke på, og at teksten har god nok kontrast.</p>' },
      ],
    },
    {
      h2: 'Når tallene oppdateres',
      html: `<p>Vi oppdaterer en kalkulator når regelen eller satsen den bygger på, endrer seg. De faste tidspunktene er:</p>
<ul>
<li><strong>1. januar:</strong> nye skattesatser, trinnskatt, trygdeavgift og fradrag fra statsbudsjettet.</li>
<li><strong>1. mai:</strong> nytt grunnbeløp i folketrygden (G), som påvirker blant annet pensjon, dagpenger og sykepenger.</li>
<li><strong>Når lover og forskrifter endres:</strong> for eksempel regler for foreldrepenger eller boliglån.</li>
</ul>
<p>Datoen «Sist oppdatert» øverst på hver kalkulator viser når innholdet på siden sist ble endret.</p>`,
    },
    {
      h2: 'Begrensninger',
      html: `<p>Kalkulatorene gir et godt anslag, men de er ikke et vedtak eller en personlig rådgivning. Der regelverket har mange unntak, bruker vi de vanligste reglene og sier fra om forenklingen på siden.</p>
<ul>
<li>Endelig skatt fastsettes av Skatteetaten, og ytelser fra Nav avgjøres av Nav.</li>
<li>Lånetilbud avhenger av banken og din økonomi.</li>
<li>Byggtekniske kalkulatorer, som <a href="/h-bjelke-kalkulator/">H-bjelke-kalkulatoren</a>, gir et estimat og erstatter ikke beregninger fra en rådgivende ingeniør.</li>
<li>Helsekalkulatorer gir generell informasjon og erstatter ikke råd fra lege eller helsepersonell.</li>
</ul>`,
    },
    {
      h2: 'Feil vi finner, retter vi',
      html: `<p>Finner vi eller du en feil, retter vi den så raskt vi kan og oppdaterer datoen på siden. I desember 2026 rettet vi for eksempel profiltabellen i H-bjelke-kalkulatoren, slik at vekt og stivhet følger produsentens tabell for HEB-profiler, og ukeberegningen i <a href="/foreldrepenger-kalkulator/">foreldrepengekalkulatoren</a>, slik at den følger Navs regler.</p>
<p>Har du funnet noe som ikke stemmer? Skriv til oss via <a href="/kontakt-oss/">kontaktsiden</a>, gjerne med tallene du brukte og svaret du forventet.</p>`,
    },
    {
      h2: 'Personvern: tallene blir hos deg',
      html: `<p>Kalkulatorene regner i nettleseren din. Tallene du skriver inn, sendes ikke til oss, og du trenger ingen konto. Noen kalkulatorer, som <a href="/matteregner/">matteregneren</a>, husker historikken din i nettleseren på din egen enhet, og du kan slette den selv. Les mer i <a href="/personvernerklaering/">personvernerklæringen</a>.</p>`,
    },
    {
      h2: 'Slik finansieres nettstedet',
      html: `<p>Norskalkulator er gratis og krever ingen registrering. Nettstedet finansieres med annonser fra Google AdSense. Annonsene påvirker aldri beregningene, og vi tar ikke betalt for å vise bestemte produkter i kalkulatorene.</p>`,
    },
    {
      h2: 'Hvem står bak',
      html: `<p>Norskalkulator lages og vedlikeholdes av <a href="/author/shaikhsohail5900gmail-com/">Sohail Shaikh</a>. Les mer <a href="/om-oss/">om oss</a>, eller ta kontakt via <a href="/kontakt-oss/">kontaktsiden</a> hvis du har spørsmål om metode, kilder eller innhold.</p>`,
    },
  ],
  faqTitle: 'Vanlige spørsmål om metoden',
  faqs: [
    { q: 'Er kalkulatorene gratis?', a: 'Ja. Alle kalkulatorene er gratis og krever ingen registrering. Nettstedet finansieres med annonser, som aldri påvirker beregningene.' },
    { q: 'Lagres tallene jeg skriver inn?', a: 'Nei. Kalkulatorene regner i nettleseren din, og tallene sendes ikke til oss. Noen kalkulatorer husker historikken din i nettleseren på din egen enhet.' },
    { q: 'Hvor ofte oppdateres satsene?', a: 'Når regelen eller satsen endres. Skattesatsene endres som regel 1. januar og grunnbeløpet i folketrygden 1. mai. Datoen «Sist oppdatert» viser når siden sist ble endret.' },
    { q: 'Hva gjør jeg hvis jeg finner en feil?', a: 'Skriv til oss via kontaktsiden, gjerne med tallene du brukte og svaret du forventet. Vi retter feil så raskt vi kan.' },
  ],
  sources: [
    { name: 'Skatteetaten: satser', url: 'https://www.skatteetaten.no/satser/' },
    { name: 'Nav: grunnbeløpet i folketrygden', url: 'https://www.nav.no/grunnbelopet' },
    { name: 'SSB: konsumprisindeksen', url: 'https://www.ssb.no/kpi' },
    { name: 'Lovdata: lover og forskrifter', url: 'https://lovdata.no/' },
    { name: 'Direktoratet for byggkvalitet: TEK17', url: 'https://www.dibk.no/regelverk/byggteknisk-forskrift-tek17' },
    { name: 'Arbeidstilsynet', url: 'https://www.arbeidstilsynet.no/' },
    { name: 'Store norske leksikon', url: 'https://snl.no/' },
  ],
  related: [],
};

export default page;
export { site };

// All content of https://norskalkulator.com/broom-bruktbilkalkulator/ (rewritten at the owner's request 2026-12-21:
// neutral used-car calculator, no claim to be Broom's tool or to use market data; the URL stays). Rendered by
// components/ToolPage.jsx. Every amount is calculated with lib/bruktbil.js (same code as the calculator), on a fixed
// date so the text does not change between builds. Facts: SSB Kjørelengder 2025, Statens vegvesen, Brønnøysund.
import { AAR, SNITT_KM, KURVE, STAND, FORHANDLER, SPENN, KM_PER_10K, beregn } from '../../lib/bruktbil.js';

const site = 'https://norskalkulator.com';
const SSB = 'https://www.ssb.no/transport-og-reiseliv/landtransport/statistikk/kjorelengder';
const VEGVESEN = 'https://www.vegvesen.no/kjoretoy/kjop-og-salg/kjoretoyopplysninger/';
const LOSORE = 'https://www.brreg.no/tinglysing/tinglysing-i-losoreregisteret/';
const FORBRUKERKJOP = 'https://lovdata.no/dokument/NL/lov/2002-06-21-34';
const KJOPSLOVEN = 'https://lovdata.no/dokument/NL/lov/1988-05-13-27';

const DATO = new Date('2026-12-21T12:00:00+01:00'); // the date the examples are calculated on
const kr = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} kr`;
const km = (v) => `${Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' ')} km`;
const pst = (v) => `${Math.round(v * 100)} %`;
const a = (slug, text) => `<a href="${site}/${slug}/">${text}</a>`;
const bil = (x) => beregn({ dato: DATO, ...x });

const ex = { listepris: 450000, arsmodell: 2020, drivstoff: 'bensin', km: 75000, stand: 3 };
const e = bil(ex);
const eEl = bil({ ...ex, drivstoff: 'el' });
const eMyeKm = bil({ ...ex, km: 150000 });
const eGod = bil({ ...ex, stand: 4 });
const eksempler = [
  { navn: 'Bensinbil', ...ex },
  { navn: 'Elbil', ...ex, drivstoff: 'el' },
  { navn: 'Elbil, nyere', listepris: 550000, arsmodell: 2023, drivstoff: 'el', km: 40000, stand: 3 },
  { navn: 'Dieselbil, høy km', listepris: 500000, arsmodell: 2017, drivstoff: 'diesel', km: 190000, stand: 3 },
  { navn: 'Ladbar hybrid', listepris: 600000, arsmodell: 2021, drivstoff: 'ladbar', km: 60000, stand: 4 },
];
const aarListe = [1, 2, 3, 5, 8, 10, 15];

const page = {
  slug: 'broom-bruktbilkalkulator',
  published: '2026-07-13T07:02:18+02:00',
  updated: '2026-12-21T12:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: `Bruktbilkalkulator ${AAR} – hva er bilen din verdt?`,
  description: `Regn ut hva bruktbilen er verdt ut fra listepris, årsmodell, kilometerstand og stand. Se privatpris, forhandlerpris og verditap de neste årene.`,
  h1: `Bruktbilkalkulator ${AAR}`,
  breadcrumb: 'Bruktbilkalkulator',
  category: { name: 'Bil og motor', url: `${site}/kategori/bil-motor/` },
  shortAnswer: `En bensinbil fra 2020 som kostet ${kr(ex.listepris)} ny, og som har gått ${km(ex.km)}, er anslått til rundt ${kr(e.privat)} ved privat salg, altså ${pst(e.privat / ex.listepris)} av listeprisen. Hos en forhandler vil en lignende bil typisk koste rundt ${kr(e.forhandler)}. Skriv inn din egen bil under for å se hva den er verdt og hvor mye den taper i verdi de neste årene.`,
  calculator: {
    file: 'bruktbil', // data/calculators/bruktbil.{html,css,ui.js}
    math: 'lib/bruktbil.js',
    name: 'Bruktbilkalkulator',
    description: 'Anslår hva en bruktbil er verdt ved privat salg og hos forhandler, ut fra listepris som ny, årsmodell, drivstoff, kilometerstand og stand, og viser verditapet de neste årene.',
    category: 'UtilitiesApplication',
  },

  sections: [
    {
      h2: 'Slik bruker du bruktbilkalkulatoren',
      html: `<ol>
<li><strong>Listepris som ny:</strong> skriv inn hva bilen kostet ny, med utstyret den har. Står det ikke i papirene dine, kan en forhandler av merket eller en gammel salgsannonse for samme modell hjelpe.</li>
<li><strong>Årsmodell og drivstoff:</strong> velg årsmodell og om bilen går på strøm, bensin, diesel eller er hybrid.</li>
<li><strong>Kilometerstand:</strong> skriv inn hvor langt bilen har gått. Kalkulatoren viser hva som er vanlig for en bil på samme alder.</li>
<li><strong>Stand:</strong> velg standen ærlig. «Normal» betyr vanlig slitasje for alderen.</li>
</ol>
<p>Du får en anslått pris ved privat salg, et prisspenn, en typisk forhandlerpris og hva bilen kan være verdt de neste tre årene. Trykk <strong>Last ned PDF</strong> for å lagre resultatet.</p>`,
    },
    {
      h2: 'Slik regner kalkulatoren',
      html: `<p>Kalkulatoren er en enkel modell. Den bruker ikke annonser eller salgsdata, men regner fra bilens egen listepris:</p>
<ol>
<li><strong>Alder:</strong> bilen regnes som registrert 1. juli i årsmodellen. Listeprisen ganges med en andel som synker med alderen. Elbiler har en egen kurve som synker litt raskere.</li>
<li><strong>Kilometerstand:</strong> en personbil i Norge kjørte i snitt ${km(SNITT_KM)} i 2025 ifølge SSB. Kalkulatoren trekker fra ${Math.round(KM_PER_10K * 100)} % per 10 000 km over snittet for bilens alder, og legger til ${Math.round(KM_PER_10K * 100)} % per 10 000 km under. Justeringen er mellom −30 % og +10 %.</li>
<li><strong>Stand:</strong> ${STAND.map((s) => `${s.navn.toLowerCase()} ${s.faktor === 1 ? '±0 %' : `${s.faktor > 1 ? '+' : '−'}${Math.round(Math.abs(s.faktor - 1) * 100)} %`}`).join(', ')}. Kilometer og stand kan til sammen øke verdien med høyst 10 %, og verdien blir aldri høyere enn listeprisen.</li>
<li><strong>Forhandlerpris:</strong> privatprisen pluss ${Math.round((FORHANDLER - 1) * 100)} %. Prisspennet er ± ${Math.round(SPENN * 100)} % rundt privatprisen.</li>
</ol>
<p>Andelen av listeprisen bilen beholder i modellen, før justering for kilometer og stand:</p>
<table>
<thead><tr><th scope="col">Alder</th><th scope="col">Bensin, diesel, hybrid</th><th scope="col">Elbil</th></tr></thead>
<tbody>
${aarListe.map((n) => `<tr><td>${n} år</td><td>${pst(KURVE.vanlig[n])}</td><td>${pst(KURVE.el[n])}</td></tr>`).join('\n')}
</tbody>
</table>
<p>Verdien av en bestemt bil kan avvike mye fra modellen. Populære modeller, godt utstyr og dokumentert service trekker opp, mens skader, sjeldne modeller og høy kilometerstand trekker ned.</p>`,
    },
    {
      h2: 'Eksempler på bruktbilpriser',
      html: `<p>Anslått verdi ved privat salg i desember ${AAR}, med normal stand der ikke annet står:</p>
<div class="nk-scroll" style="overflow-x:auto"><table>
<thead><tr><th scope="col">Bil</th><th scope="col">Listepris</th><th scope="col">Årsmodell</th><th scope="col">Km</th><th scope="col">Privat</th><th scope="col">Forhandler</th></tr></thead>
<tbody>
${eksempler.map((x) => { const r = bil(x); return `<tr><td>${x.navn}${x.stand === 4 ? ' (god stand)' : ''}</td><td>${kr(x.listepris)}</td><td>${x.arsmodell}</td><td>${km(x.km)}</td><td>${kr(r.privat)}</td><td>${kr(r.forhandler)}</td></tr>`; }).join('\n')}
</tbody>
</table></div>
<p>Samme bil som elbil gir ${kr(eEl.privat)} i stedet for ${kr(e.privat)}. Med ${km(150000)} i stedet for ${km(ex.km)} faller anslaget til ${kr(eMyeKm.privat)}, og i god stand stiger det til ${kr(eGod.privat)}.</p>`,
    },
    {
      h2: 'Hva påvirker prisen på en bruktbil?',
      html: `<ul>
<li><strong>Alder:</strong> en bil taper mest i verdi de første årene. I modellen beholder en bensinbil ${pst(KURVE.vanlig[3])} av listeprisen etter tre år og ${pst(KURVE.vanlig[10])} etter ti år.</li>
<li><strong>Kilometerstand:</strong> sammenlign med snittet. En bil på seks år har i snitt gått rundt ${km(SNITT_KM * 6)}.</li>
<li><strong>Stand og historikk:</strong> skader, rust og manglende service trekker ned. Full servicehistorikk og godkjent EU-kontroll gjør bilen lettere å selge.</li>
<li><strong>Drivstoff:</strong> i modellen faller elbiler litt raskere i verdi enn andre biler.</li>
<li><strong>Privat eller forhandler:</strong> kjøper du av en forhandler, gjelder forbrukerkjøpsloven, som gir kjøperen sterkere rettigheter enn kjøpsloven gir ved kjøp mellom privatpersoner. Forhandleren klargjør også bilen. Det er grunner til at forhandlere tar mer for samme bil.</li>
</ul>`,
    },
    {
      h2: 'Sjekk dette før du kjøper eller selger',
      html: `<ul>
<li><strong>Sammenlign med annonser</strong> for samme merke, modell, årsmodell og omtrent samme kilometerstand. Prisene i annonser er det selgerne ber om, ikke det bilene blir solgt for.</li>
<li><strong>Slå opp bilen hos Statens vegvesen.</strong> Der kan du søke på registreringsnummeret og se historikk, kilometerstand, EU-kontroll og tekniske opplysninger.</li>
<li><strong>Sjekk heftelser i Løsøreregisteret.</strong> Salgspant og annen pant i kjøretøy registreres der, og du vil ikke kjøpe en bil med gjeld.</li>
<li><strong>Regn med omregistreringsavgift</strong> når du kjøper. Se ${a('omregistreringsavgift-kalkulator', 'omregistreringsavgift-kalkulatoren')}.</li>
<li><strong>Sjekk hva forsikringen koster</strong> før du bestemmer deg. Med ${a('bilforsikring-kalkulator-uten-fodselsnummer', 'bilforsikring kalkulator uten fødselsnummer')} får du et prisestimat uten å logge inn.</li>
</ul>
<p>Skal du bytte inn bilen hos en forhandler, kan du bruke ${a('innbyttepris-bil-kalkulator', 'innbyttepris-kalkulatoren')}. For et annet anslag på verdien, prøv ${a('bilverdi-kalkulator', 'bilverdi-kalkulatoren')}.</p>`,
    },
    {
      h2: 'Om denne kalkulatoren',
      html: `<p>Bruktbilkalkulatoren er laget av Norskalkulator. Den er ikke tilknyttet Broom eller andre bilsider, og den bruker ikke salgsdata fra noen markedsplass. Resultatet er et anslag, ikke en takst. Trenger du en verdivurdering til forsikring, lån eller et oppgjør, bør du få bilen taksert.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om bruktbilpriser',
  faqs: [
    { q: 'Hvordan finner jeg ut hva bilen min er verdt?', a: `Start med et anslag fra listepris, alder, kilometerstand og stand, slik kalkulatoren gjør. Sammenlign deretter med annonser for samme modell og årsmodell. En bensinbil fra 2020 til ${kr(ex.listepris)} som har gått ${km(ex.km)}, er anslått til rundt ${kr(e.privat)} ved privat salg.` },
    { q: 'Hvor mye taper en bil i verdi per år?', a: `Mest de første årene. I modellen taper en bensinbil ${pst(1 - KURVE.vanlig[1])} av listeprisen det første året og er nede i ${pst(KURVE.vanlig[5])} etter fem år. Eksempelbilen fra 2020 taper rundt ${kr(e.verditapAar)} det neste året.` },
    { q: 'Hvor mange kilometer er normalt for en bruktbil?', a: `Ifølge SSB kjørte en personbil i Norge i snitt ${km(SNITT_KM)} i 2025. En bil på fem år har dermed i snitt gått rundt ${km(SNITT_KM * 5)}.` },
    { q: 'Hvorfor er forhandlerprisen høyere enn privatprisen?', a: `Kjøper du av en forhandler, gir forbrukerkjøpsloven deg sterkere rettigheter enn ved kjøp fra en privatperson. Forhandleren klargjør også bilen og skal tjene penger på salget. Kalkulatoren regner forhandlerprisen som privatprisen pluss ${Math.round((FORHANDLER - 1) * 100)} %.` },
    { q: 'Hva er listepris på en bil?', a: 'Prisen bilen kostet som ny, med utstyret den har. Står den ikke i papirene dine, kan du spørre en forhandler av merket eller finne en gammel annonse for samme modell og utstyrsnivå.' },
    { q: 'Er dette Broom sin bruktbilkalkulator?', a: 'Nei. Denne kalkulatoren er laget av Norskalkulator og er ikke tilknyttet Broom. Den regner ut et anslag fra bilens listepris med en egen modell som er forklart på siden.' },
  ],

  sources: [
    { name: 'SSB: Kjørelengder 2025', url: SSB },
    { name: 'Statens vegvesen: Kjøretøyopplysninger', url: VEGVESEN },
    { name: 'Brønnøysundregistrene: Tinglysing i Løsøreregisteret', url: LOSORE },
    { name: 'Lovdata: Forbrukerkjøpsloven', url: FORBRUKERKJOP },
    { name: 'Lovdata: Kjøpsloven', url: KJOPSLOVEN },
  ],

  next: ['innbyttepris-bil-kalkulator', 'omregistreringsavgift-kalkulator', 'bilkostnad-kalkulator'], // "Neste steg" under the result
  more: ['bilverdi-kalkulator', 'bilforsikring-kalkulator-uten-fodselsnummer', 'bilimport-kalkulator', 'drivstoffkalkulator', 'varebil-til-personbil-kalkulator', 'dekk-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Innbyttepris bil kalkulator', text: 'Hva får du i innbytte?', url: `${site}/innbyttepris-bil-kalkulator/` },
    { name: 'Omregistreringsavgift kalkulator', text: 'Avgiften når du kjøper bil.', url: `${site}/omregistreringsavgift-kalkulator/` },
    { name: 'Bilkostnad kalkulator', text: 'Hva koster bilen i året?', url: `${site}/bilkostnad-kalkulator/` },
  ],
};

export default page;

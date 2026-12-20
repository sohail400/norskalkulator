// All content of https://norskalkulator.com/iban-kalkulator/ (new page, owner's request 2026-12-20), rendered by
// components/ToolPage.jsx. Every IBAN and check digit in the text is calculated with lib/iban.js (same code as the
// calculator) and checked against the account numbers Skatteetaten publishes with their IBANs (checked 2026-12-20).
// Change `updated` only when the content really changes.
import { ibanFraKonto, formaterIban, formaterKonto, VEKTER, mod97 } from '../../lib/iban.js';

const site = 'https://norskalkulator.com';
const BITS = 'https://bits.no/document/standard-for-account-number-in-the-norwegian-banking-community-ver10';
const SKE = 'https://www.skatteetaten.no/en/bank-account-number/';

// Skatteetaten's published pairs (account number → IBAN); the build fails if our maths disagrees
const SKE_PAR = [['76940521005', 'NO3276940521005'], ['76940523121', 'NO3376940523121'], ['76940523903', 'NO6576940523903'], ['76940524357', 'NO2976940524357'], ['76940524802', 'NO4276940524802']];
for (const [k, i] of SKE_PAR) if (ibanFraKonto(k).iban !== i) throw new Error(`IBAN-feil for ${k}`);

const eks = ibanFraKonto('76940523121');
const ti = eks.kontonr.slice(0, 10);
const produkter = VEKTER.map((v, i) => Number(ti[i]) * v);
const sum = produkter.reduce((a, b) => a + b, 0);
const rest = sum % 11;
const tallstreng = `${eks.kontonr}232400`; // N = 23, O = 24
const rest97 = mod97(tallstreng);

const page = {
  slug: 'iban-kalkulator',
  published: '2026-12-20T15:00:00+01:00',
  updated: '2026-12-20T15:00:00+01:00', // change only when the content really changes: also used in the sitemap
  title: 'IBAN kalkulator – IBAN fra norsk kontonummer',
  description: 'Gjør om et norsk kontonummer til IBAN og sjekk om en IBAN eller et kontonummer er gyldig. Med forklaring av kontrollsifrene (MOD 11 og MOD 97).',
  h1: 'IBAN kalkulator',
  breadcrumb: 'IBAN kalkulator',
  category: { name: 'Økonomi', url: `${site}/kategori/okonomi/` },
  shortAnswer: `En norsk IBAN har 15 tegn: landkoden NO, to kontrollsiffer og det 11-sifrede kontonummeret. Kontonummeret ${formaterKonto(eks.kontonr)} blir for eksempel ${formaterIban(eks.iban)}. Skriv inn kontonummeret ditt, så regner kalkulatoren ut IBAN-en og sjekker at kontonummeret er gyldig.`,
  calculator: {
    file: 'iban', // data/calculators/iban.{html,css,ui.js}
    math: 'lib/iban.js',
    name: 'IBAN kalkulator',
    description: 'Lager IBAN fra norsk kontonummer og sjekker IBAN og kontonummer med kontrollsifrene MOD 97 og MOD 11.',
    category: 'FinanceApplication',
  },

  sections: [
    {
      h2: 'Slik er en norsk IBAN bygd opp',
      html: `<p>IBAN (International Bank Account Number) er et internasjonalt format for kontonummer. Den norske IBAN-en lager du ved å sette NO og to kontrollsiffer foran det vanlige kontonummeret.</p>`,
      table: {
        caption: `Eksempel: ${formaterIban(eks.iban)}`,
        head: ['Del', 'Eksempel', 'Forklaring'],
        rows: [
          ['Landkode', 'NO', 'Norge'],
          ['IBAN-kontrollsiffer', eks.iban.slice(2, 4), 'Regnes ut med MOD 97'],
          ['Bankregisternummer', eks.bank, 'Fire siffer som viser banken'],
          ['Kontogruppe', eks.gruppe, 'To siffer'],
          ['Kontonummer', eks.konto, 'Fire siffer'],
          ['Kontrollsiffer', String(eks.kontroll), 'Regnes ut med MOD 11'],
        ],
      },
      after: `<p>På papir skrives IBAN-en gjerne i grupper på fire tegn: ${formaterIban(eks.iban)}. I nettbanken og i elektroniske betalinger skrives den uten mellomrom: ${eks.iban}.</p>`,
    },
    {
      h2: 'Kontrollsifferet i kontonummeret (MOD 11)',
      html: `<p>Det siste sifferet i et norsk kontonummer er et kontrollsiffer. Det gjør at de fleste skrivefeil blir oppdaget før pengene sendes. Slik regnes det ut for ${formaterKonto(eks.kontonr)}:</p>
<ol>
<li>Gang de ti første sifrene med vekttallene ${VEKTER.join(', ')}: ${ti.split('').map((d, i) => `${d}×${VEKTER[i]}`).join(' + ')}.</li>
<li>Legg sammen: ${produkter.join(' + ')} = ${sum}.</li>
<li>Del på 11 og finn resten: ${sum} : 11 gir rest ${rest}.</li>
<li>Kontrollsifferet er 11 minus resten: 11 − ${rest} = ${11 - rest}. Er resten 0, blir kontrollsifferet 0. Blir svaret 10, er kontonummeret ugyldig.</li>
</ol>
<p>Kontrollsifferet ${eks.kontroll} stemmer med det siste sifferet i kontonummeret.</p>`,
    },
    {
      h2: 'Kontrollsifrene i IBAN (MOD 97)',
      html: `<p>De to sifrene etter NO regnes ut etter den internasjonale standarden for IBAN (ISO 13616, MOD 97-10):</p>
<ol>
<li>Sett landkoden og 00 bak kontonummeret: ${eks.kontonr}NO00.</li>
<li>Gjør bokstavene om til tall (A = 10, B = 11 … N = 23, O = 24): ${tallstreng}.</li>
<li>Del tallet på 97 og finn resten: ${rest97}.</li>
<li>Kontrollsifrene er 98 minus resten: 98 − ${rest97} = ${eks.iban.slice(2, 4)}.</li>
</ol>
<p>For å sjekke en IBAN flytter du de fire første tegnene bakerst, gjør bokstavene om til tall og deler på 97. Er resten 1, er IBAN-en gyldig.</p>`,
    },
    {
      h2: 'Når trenger du IBAN?',
      html: `<ul>
<li>Når du skal få penger fra en bank i utlandet, for eksempel lønn, refusjon eller betaling for noe du har solgt.</li>
<li>Når du betaler til en konto i et annet land. Da trenger du mottakerens IBAN.</li>
</ul>
<p>Ved betaling fra utlandet ber banken ofte også om BIC (SWIFT-kode), som viser hvilken bank pengene skal til. BIC står i nettbanken eller på nettsidene til banken din. Til vanlige betalinger mellom norske kontoer bruker du bare kontonummeret.</p>`,
    },
    {
      h2: 'Eksempler fra Skatteetaten',
      html: `<p>Skatteetaten oppgir både kontonummer og IBAN for kontoene sine. Kalkulatoren gir nøyaktig de samme IBAN-ene:</p>`,
      table: {
        caption: 'Kontonummer og IBAN (Skatteetaten)',
        head: ['Kontonummer', 'IBAN'],
        rows: SKE_PAR.map(([k, i]) => [formaterKonto(k), formaterIban(i)]),
      },
      after: `<p>Sjekk alltid kontonummeret med mottakeren før du betaler. Kalkulatoren viser om et nummer er riktig bygd opp, men ikke om kontoen finnes eller hvem som eier den.</p>`,
    },
  ],

  faqTitle: 'Spørsmål og svar om IBAN',
  faqs: [
    { q: 'Hvordan finner jeg IBAN-en min?', a: 'Skriv kontonummeret ditt i kalkulatoren, så får du IBAN-en. Du finner den også i nettbanken.' },
    { q: 'Hvor mange tegn har en norsk IBAN?', a: 'En norsk IBAN har 15 tegn: NO, to kontrollsiffer og det 11-sifrede kontonummeret.' },
    { q: 'Er IBAN og kontonummer det samme?', a: 'IBAN er det internasjonale formatet for kontonummeret. Den norske IBAN-en inneholder hele kontonummeret ditt, med NO og to kontrollsiffer foran.' },
    { q: 'Hva er forskjellen på IBAN og BIC?', a: 'IBAN viser hvilken konto pengene skal til. BIC (SWIFT-kode) viser hvilken bank kontoen tilhører. Ved betaling fra utlandet trengs ofte begge.' },
    { q: 'Hvordan vet jeg om et kontonummer er gyldig?', a: 'Det siste sifferet er et kontrollsiffer som regnes ut fra de ti første (MOD 11). Kalkulatoren sjekker det for deg. Et gyldig nummer betyr bare at det er riktig bygd opp, ikke at kontoen finnes.' },
    { q: 'Kan jeg sjekke en IBAN fra et annet land?', a: 'Ja. Velg «Sjekk IBAN». Kalkulatoren sjekker kontrollsifrene for alle land, og for norske IBAN-er sjekker den også lengden og kontonummeret.' },
  ],

  sources: [
    { name: 'Bits: Standard for account number in the Norwegian banking community', url: BITS },
    { name: 'Skatteetaten: Bank account numbers for the payment of taxes and duties', url: SKE },
  ],

  next: ['valuta-kalkulator', 'euro-til-kroner-kalkulator', 'budsjett-kalkulator'], // "Neste steg" under the result
  more: ['pund-til-nok-kalkulator', 'sek-til-nok-kalkulator', 'renters-rente-kalkulator', 'feriepengekalkulator', 'bitcoin-kalkulator-nok', 'forsinkelsesrente-kalkulator'], // "Flere i <kategori>" under the FAQ

  related: [
    { name: 'Valuta kalkulator', text: 'Dagens kurs fra Norges Bank.', url: `${site}/valuta-kalkulator/` },
    { name: 'Euro til kroner', text: 'Omregn euro og kroner.', url: `${site}/euro-til-kroner-kalkulator/` },
    { name: 'Budsjettkalkulator', text: 'Lag et månedsbudsjett.', url: `${site}/budsjett-kalkulator/` },
  ],
};

export default page;

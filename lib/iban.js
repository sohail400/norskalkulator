// Norwegian account number (kontonummer) ↔ IBAN, and IBAN check. Used by data/pages/iban-kalkulator.js (page text) and,
// with `export` stripped, inlined into the page's calculator script (components/ToolPage.jsx).
// Rules: Norwegian account number = 11 digits (4 bank register number, 2 account group, 4 account number, 1 check digit,
// modulus 11 with weights 5,4,3,2,7,6,5,4,3,2; Bits, "Standard for account number in the Norwegian banking community").
// IBAN (ISO 13616): country code + 2 check digits (ISO 7064 MOD 97-10) + national account; Norway: 15 characters.
// Verified 2026-12-20 against the account numbers and IBANs Skatteetaten publishes (skatteetaten.no/en/bank-account-number/).

export const VEKTER = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
export const NO_LENGDE = 15;

export const rens = (s) => String(s || '').replace(/[\s.\-]/g, '').toUpperCase();

/** Check digit for the first 10 digits, or null when the remainder gives 10 (such numbers are not used). */
export function kontrollsiffer(ti) {
  const sum = VEKTER.reduce((a, v, i) => a + v * Number(ti[i]), 0);
  const r = sum % 11;
  const k = r === 0 ? 0 : 11 - r;
  return k === 10 ? null : k;
}

/** { ok, feil, kontonr, bank, gruppe, konto, kontroll, forventet } for a Norwegian account number. */
export function sjekkKonto(input) {
  const k = rens(input);
  if (!/^\d+$/.test(k)) return { ok: false, feil: 'Kontonummeret kan bare inneholde tall.' };
  if (k.length !== 11) return { ok: false, feil: `Et norsk kontonummer har 11 siffer. Du har skrevet ${k.length}.` };
  const forventet = kontrollsiffer(k.slice(0, 10));
  const kontroll = Number(k[10]);
  const del = { kontonr: k, bank: k.slice(0, 4), gruppe: k.slice(4, 6), konto: k.slice(6, 10), kontroll, forventet };
  if (forventet === null) return { ok: false, feil: 'Kontonummeret er ugyldig: de ti første sifrene gir ikke noe gyldig kontrollsiffer.', ...del };
  if (forventet !== kontroll) return { ok: false, feil: `Kontrollsifferet stemmer ikke. Det siste sifferet skulle vært ${forventet}.`, ...del };
  return { ok: true, feil: '', ...del };
}

/** Remainder of a long digit string modulo 97. */
export function mod97(siffer) {
  let r = 0;
  for (let i = 0; i < siffer.length; i += 7) r = Number(String(r) + siffer.slice(i, i + 7)) % 97;
  return r;
}
const tilTall = (s) => s.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));

/** IBAN check digits for a country code and national account (BBAN). */
export function ibanKontroll(land, bban) {
  return String(98 - mod97(tilTall(bban + land + '00'))).padStart(2, '0');
}

export const formaterKonto = (k) => `${k.slice(0, 4)}.${k.slice(4, 6)}.${k.slice(6)}`;
export const formaterIban = (s) => rens(s).replace(/(.{4})/g, '$1 ').trim();

/** Norwegian account number → IBAN (electronic form, no spaces). */
export function ibanFraKonto(input) {
  const s = sjekkKonto(input);
  if (!s.ok) return { ...s, iban: null };
  return { ...s, iban: `NO${ibanKontroll('NO', s.kontonr)}${s.kontonr}` };
}

/** Check any IBAN; for Norwegian IBANs the account number inside is checked too. */
export function sjekkIban(input) {
  const s = rens(input);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{1,30}$/.test(s)) return { ok: false, feil: 'En IBAN starter med to bokstaver (landkoden) og to siffer, fulgt av kontonummeret.', iban: s };
  const land = s.slice(0, 2), bban = s.slice(4);
  if (land === 'NO' && s.length !== NO_LENGDE) return { ok: false, feil: `En norsk IBAN har ${NO_LENGDE} tegn. Du har skrevet ${s.length}.`, iban: s, land };
  const riktig = mod97(tilTall(bban + s.slice(0, 4))) === 1;
  if (!riktig) return { ok: false, feil: `Kontrollsifrene stemmer ikke. Med dette kontonummeret skulle IBAN-en startet med ${land}${ibanKontroll(land, bban)}.`, iban: s, land };
  if (land === 'NO') {
    const k = sjekkKonto(bban);
    return { ...k, ok: k.ok, feil: k.ok ? '' : `IBAN-kontrollen stemmer, men kontonummeret er ugyldig. ${k.feil}`, iban: s, land };
  }
  return { ok: true, feil: '', iban: s, land, bban };
}

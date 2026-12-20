// Grams ↔ decilitres for food. Used by data/pages/gram-til-dl.js (page text) and, with `export` stripped, inlined
// into the page's calculator script (components/ToolPage.jsx). Every weight is Matvaretabellen's own portion weight
// ("desiliter", "spiseskje", "teskje" in grams), Matvaretabellen 2026, Mattilsynet, CC BY 4.0 (attribution required),
// read from public/data/matvarer.json (scripts/make-matvarer.mjs) on 2026-12-20. New Matvaretabellen version: check
// the numbers against the new matvarer.json and update KILDE.

export const KILDE = 'Matvaretabellen 2026. Mattilsynet. www.matvaretabellen.no';

// [display name, Matvaretabellen name, grams per dl, grams per spiseskje or null, group]
export const VARER = [
  ['Hvetemel', 'Hvetemel, siktet', 55, 9, 'Mel og stivelse'],
  ['Sammalt hvetemel', 'Hvetemel, sammalt, fint/grovt', 60, 9, 'Mel og stivelse'],
  ['Speltmel', 'Speltmel, siktet', 55, 9, 'Mel og stivelse'],
  ['Rugmel, siktet', 'Rugmel, siktet', 50, 9, 'Mel og stivelse'],
  ['Rugmel, sammalt', 'Rugmel, sammalt', 55, 9, 'Mel og stivelse'],
  ['Byggmel', 'Byggmel', 60, 9, 'Mel og stivelse'],
  ['Havremel', 'Havremel', 55, 7, 'Mel og stivelse'],
  ['Bokhvetemel', 'Bokhvetemel', 65, 11, 'Mel og stivelse'],
  ['Maismel', 'Maismel', 65, 12, 'Mel og stivelse'],
  ['Rismel', 'Rismel', 70, 11, 'Mel og stivelse'],
  ['Mandelmel', 'Mandelmel', 50, 5, 'Mel og stivelse'],
  ['Potetmel', 'Potetmel, potetstivelse', 70, 11, 'Mel og stivelse'],
  ['Maisstivelse (maisenna)', 'Maisstivelse', 60, 9, 'Mel og stivelse'],
  ['Sukker', 'Sukker, hvitt', 90, 13, 'Sukker og søtt'],
  ['Brunt sukker', 'Sukker, brunt', 70, 10, 'Sukker og søtt'],
  ['Melis', 'Melis', 55, 8, 'Sukker og søtt'],
  ['Sirup', 'Sirup', 140, 16, 'Sukker og søtt'],
  ['Kakaopulver', 'Kakaopulver', 50, 7, 'Sukker og søtt'],
  ['Jordbærsyltetøy', 'Jordbærsyltetøy', 115, 16, 'Sukker og søtt'],
  ['Havregryn', 'Havregryn', 40, 6, 'Gryn, ris og korn'],
  ['Byggryn', 'Byggryn', 80, 13, 'Gryn, ris og korn'],
  ['Hvetekli', 'Kruskakli, hvetekli', 25, 3.5, 'Gryn, ris og korn'],
  ['Hvetekim', 'Hvetekim', 35, 5, 'Gryn, ris og korn'],
  ['Ris, langkornet', 'Ris, polert, langkornet, tørr', 80, null, 'Gryn, ris og korn'],
  ['Basmatiris', 'Ris, polert, basmatiris, tørr', 80, null, 'Gryn, ris og korn'],
  ['Grøtris', 'Ris, grøtris, 5-25 min koketid, tørr', 90, null, 'Gryn, ris og korn'],
  ['Couscous', 'Couscous, tørr', 75, null, 'Gryn, ris og korn'],
  ['Bulgur', 'Bulgurgryn, tørr', 80, 13, 'Gryn, ris og korn'],
  ['Quinoa', 'Quinoa, tørr', 70, null, 'Gryn, ris og korn'],
  ['Røde linser', 'Linser, røde, tørre', 85, 13, 'Gryn, ris og korn'],
  ['Kokosmasse', 'Kokosmasse, usøtet', 35, 5, 'Nøtter, frø og frukt'],
  ['Mandler', 'Mandler', 60, null, 'Nøtter, frø og frukt'],
  ['Hasselnøtter', 'Hasselnøtter', 60, null, 'Nøtter, frø og frukt'],
  ['Valnøtter', 'Valnøtter', 45, null, 'Nøtter, frø og frukt'],
  ['Chiafrø', 'Chiafrø, tørket', 70, 10, 'Nøtter, frø og frukt'],
  ['Linfrø, knuste', 'Linfrø, knuste', 60, 8, 'Nøtter, frø og frukt'],
  ['Gresskarkjerner', 'Gresskarkjerner', 60, 9, 'Nøtter, frø og frukt'],
  ['Rosiner', 'Rosiner', 60, null, 'Nøtter, frø og frukt'],
  ['Blåbær', 'Blåbær, rå', 55, null, 'Nøtter, frø og frukt'],
  ['Smør', 'Smør', 90, null, 'Fett og meieri'],
  ['Margarin', 'Margarin, hard', 90, null, 'Fett og meieri'],
  ['Rapsolje', 'Rapsolje', 90, 10, 'Fett og meieri'],
  ['Olivenolje', 'Olivenolje', 90, 10, 'Fett og meieri'],
  ['Melk', 'Melk, uspesifisert', 100, null, 'Fett og meieri'],
  ['Kremfløte', 'Kremfløte, 37 % fett', 100, 11, 'Fett og meieri'],
  ['Rømme', 'Seterrømme, 35 % fett', 100, 18, 'Fett og meieri'],
  ['Yoghurt naturell', 'Yoghurt, naturell', 100, 18, 'Fett og meieri'],
  ['Parmesan, revet', 'Parmesan, Parmigiano Reggiano, ost', 40, 6, 'Fett og meieri'],
  ['Kokosmelk', 'Kokosmelk, hermetisk', 95, 10, 'Fett og meieri'],
  ['Vann', 'Vann, drikkevann', 100, null, 'Annet'],
  ['Salt', 'Salt, bordsalt', 130, null, 'Annet'],
  ['Ketchup', 'Ketchup, tomatketchup', 110, 20, 'Annet'],
  ['Majones', 'Majones, ekte', 95, null, 'Annet'],
];

export const finn = (navn) => VARER.find((v) => v[0] === navn);

// grams → dl and dl → grams for one item
export const tilDl = (gram, gPerDl) => gram / gPerDl;
export const tilGram = (dl, gPerDl) => dl * gPerDl;

// /tabelltrekk-kalkulator/: withholding for 2026 or 2027, any table and pay period. Maths: lib/tabelltrekk.js (beregn, TABELLER, PERIODER).
const $t = (id) => document.getElementById(id);
const salaryInput = $t('monthlySalary');
const range = $t('salaryRange');
const periodSelect = $t('periodSelect');
const search = $t('tableSearch');
const tableSelect = $t('tableNumberSelect');
const kr = (n) => `${Math.round(n).toLocaleString('nb-NO')} kr`;
const pct = (n) => `${n.toFixed(1).replace('.', ',')} %`;
const nr4 = (n) => String(n).padStart(4, '0');
let aar = 2026;

PERIODER.forEach(([k, label]) => periodSelect.add(new Option(label, k)));
$t('tableCount').textContent = String(TABELLER.length);

// the table list, grouped; the search box narrows it down
function fillTables(q) {
  const keep = tableSelect.value || '8000';
  const s = (q || '').trim().toLowerCase();
  const hits = TABELLER.filter(([n, g, d]) => !s || nr4(n).includes(s) || g.toLowerCase().includes(s) || d.toLowerCase().includes(s));
  tableSelect.innerHTML = '';
  let group = null, el = null;
  for (const [n, g, d] of hits) {
    if (g !== group) { group = g; el = document.createElement('optgroup'); el.label = g; tableSelect.appendChild(el); }
    el.appendChild(new Option(`${nr4(n)} – ${d}`, String(n)));
  }
  if (!hits.length) { tableSelect.appendChild(new Option('Ingen tabell passer søket', '')); tableSelect.value = ''; return; }
  tableSelect.value = hits.some(([n]) => String(n) === keep) && !s ? keep : String(hits[0][0]);
}

function describe(n) {
  const t = tabell(n);
  const warn = $t('warningMessage');
  warn.style.display = 'none';
  let d;
  if (t.utgatt) {
    d = 'Utgått tabell: beregnet som tabell 8000 (0 kr fradrag)';
    warn.style.display = 'block';
    warn.textContent = `Tabell ${n} ble brukt fra 2020 til 2024. Bruk tabellnummeret på skattekortet for ${aar} for nøyaktig trekk.`;
  } else if (t.type === 'vanlig') d = t.fradrag >= 0 ? `Fradrag i tabellen: ${kr(t.fradrag)} per år` : `Tillegg i tabellen: ${kr(-t.fradrag)} per år`;
  else d = `${TABELLER.find(([x]) => x === n)[1]}: ${TABELLER.find(([x]) => x === n)[2]}`;
  $t('tableDescription').textContent = d;
}

function calculate() {
  const n = parseInt(tableSelect.value, 10);
  if (Number.isNaN(n)) return;
  const [pk, plabel, , max, perAar] = PERIODER.find((x) => x[0] === periodSelect.value);
  let brutto = parseFloat(salaryInput.value);
  if (Number.isNaN(brutto) || brutto < 0) brutto = 0;
  const r = beregn(n, brutto, { aar, periode: pk }); // lib/tabelltrekk.js
  const t = tabell(n);

  $t('netMain').textContent = kr(r.netto);
  $t('netSub').textContent = `Etter tabelltrekk for ${plabel}, ${aar}`;
  $t('monthlyTax').textContent = kr(r.trekk);
  $t('trekkProsent').textContent = brutto > 0 ? pct((r.trekk / brutto) * 100) : '0,0 %';
  $t('periodShown').textContent = plabel;
  $t('bruttoLabel').textContent = `Bruttolønn (${plabel})`;
  $t('taxLabel').textContent = `Skattetrekk (${brutto > 0 ? pct((r.trekk / brutto) * 100) : '0,0 %'})`;
  $t('bruttoMnd').textContent = kr(brutto);
  $t('taxRow').textContent = `−${kr(r.trekk)}`;
  $t('netMonthly').textContent = kr(r.netto);
  $t('salaryLabel').textContent = `Bruttolønn for ${plabel} (kr)`;

  // half tax in December: monthly pay with a table that has 10.5 withholding months
  const halv = pk === '1_MAANED' && !t.tolv;
  $t('decRow').hidden = !halv;
  if (halv) $t('decTax').textContent = kr(Math.round(r.trekk / 2));

  // yearly figures only where a year has a fixed number of these periods
  document.querySelectorAll('.tt-year-row').forEach((row) => { row.hidden = !perAar; });
  if (perAar) {
    const arsBrutto = brutto * perAar;
    const arsTrekk = r.trekk * r.maneder;
    $t('annualGross').textContent = kr(arsBrutto);
    $t('annualNet').textContent = kr(Math.max(0, arsBrutto - arsTrekk));
    $t('effectiveRateBadge').textContent = arsBrutto > 0 ? pct((arsTrekk / arsBrutto) * 100) : '0,0 %';
  }

  range.max = String(max);
  range.step = String(max / 400);
  range.value = String(Math.min(brutto, max));
  $t('rangeMax').textContent = kr(max);
}

function setYear(y) {
  aar = y;
  document.querySelectorAll('.tt-years button').forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.year) === y)));
  $t('yearNote').textContent = y === 2026
    ? 'Skattetabeller 2026. Tabellnummeret står på skattekortet ditt hos Skatteetaten.'
    : 'Skattetabeller 2027, regnet med Skatteetatens trekkrutine for 2027 (satser etter budsjettavtalen). Bruk tabellnummeret på skattekortet for 2027.';
  $t('footNote').textContent = `Regner med Skatteetatens trekkrutine for ${y}. Trekket er et forskudd. Endelig skatt får du i skatteoppgjøret.`;
  describe(parseInt(tableSelect.value, 10));
  calculate();
}

document.querySelectorAll('.tt-years button').forEach((b) => b.addEventListener('click', () => setYear(Number(b.dataset.year))));
document.querySelector('.tt-years').addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const y = aar === 2026 ? 2027 : 2026; setYear(y);
  document.querySelector(`.tt-years [data-year="${y}"]`).focus();
});
salaryInput.addEventListener('input', calculate);
range.addEventListener('input', () => { salaryInput.value = range.value; calculate(); });
periodSelect.addEventListener('change', calculate);
search.addEventListener('input', () => { fillTables(search.value); if (tableSelect.value) { describe(parseInt(tableSelect.value, 10)); calculate(); } });
tableSelect.addEventListener('change', () => { describe(parseInt(tableSelect.value, 10)); calculate(); });

fillTables('');
tableSelect.value = '8000';
setYear(2026);

// result as text, for the copy, share and PDF buttons (lib/result-actions.js)
resultActions({
  title: 'Tabelltrekk',
  rows: () => [
    ['Inntektsår', String(aar)],
    ['Tabell', tableSelect.selectedOptions[0] ? tableSelect.selectedOptions[0].textContent : ''],
    ['Trekkperiode', $t('periodShown').textContent],
    ['Bruttolønn', $t('bruttoMnd').textContent],
    ['Skattetrekk', $t('monthlyTax').textContent],
    ['Trekkprosent', $t('trekkProsent').textContent],
    ['Netto utbetalt', $t('netMonthly').textContent],
    ...(!$t('decRow').hidden ? [['Trekk i desember (halvt)', $t('decTax').textContent]] : []),
    ...(!document.querySelector('.tt-year-row').hidden ? [['Effektiv skatt (hele året)', $t('effectiveRateBadge').textContent], ['Årlig brutto', $t('annualGross').textContent], ['Årlig netto', $t('annualNet').textContent]] : []),
  ],
  note: 'Regnet med Skatteetatens trekkrutine. Trekket er et forskudd.',
  file: 'tabelltrekk.pdf',
});

// DOM elements
const salaryInput = document.getElementById('monthlySalary');
const categorySelect = document.getElementById('categorySelect');
const tableSelect = document.getElementById('tableNumberSelect');
const tableDescDiv = document.getElementById('tableDescription');
const warningDiv = document.getElementById('warningMessage');
const monthlyTaxSpan = document.getElementById('monthlyTax');
const netMonthlySpan = document.getElementById('netMonthly');
const annualGrossSpan = document.getElementById('annualGross');
const annualNetSpan = document.getElementById('annualNet');
const bruttoMndSpan = document.getElementById('bruttoMnd');
const effectiveBadge = document.getElementById('effectiveRateBadge');

let currentCategory = "standard";

function populateTableSelect(category) {
  tableSelect.innerHTML = '';
  let options = [];
  if (category === 'standard') {
    for (let t = 8000; t <= 8400; t += 10) {
      let deductionVal = (t - 8000) * 1000;
      options.push({value: t, label: `${t} – Standard (${deductionVal.toLocaleString('no-NO')} kr fradrag/år)`});
    }
  } else if (category === 'tillegg') {
    for (let t = 9010; t <= 9400; t += 10) {
      let addIncome = (t - 9000) * 1000;
      options.push({value: t, label: `${t} – Tillegg (+${addIncome.toLocaleString('no-NO')} kr/år)`});
    }
  } else if (category === 'spesial') {
    options = [
      {value: 7150, label: "7150 – Trygdeavgift mellomsats (12 mnd)"},
      {value: 7160, label: "7160 – Ingen trygdeavgift (12 mnd)"},
      {value: 7170, label: "7170 – Ingen trygdeavgift (10,5 mnd)"}
    ];
  } else if (category === 'sjømann') {
    options = [
      {value: 100, label: "0100 – Sjømann, uten trygdeavgift"},
      {value: 101, label: "0101 – Sjømann, med trygdeavgift"}
    ];
  } else if (category === 'utgått') {
    for (let t = 7100; t <= 7119; t++) {
      options.push({value: t, label: `${t} – Utgått tabell (erstattes av 8000-serien)`});
    }
  }
  options.forEach(opt => {
    const optionEl = document.createElement('option');
    optionEl.value = opt.value;
    optionEl.textContent = opt.label;
    tableSelect.appendChild(optionEl);
  });
  // default selected
  if (category === 'standard') tableSelect.value = '8000';
  else if (category === 'tillegg') tableSelect.value = '9010';
  else if (category === 'spesial') tableSelect.value = '7150';
  else if (category === 'sjømann') tableSelect.value = '100';
  else if (category === 'utgått') tableSelect.value = '7100';
  updateDescriptionAndParams(category, parseInt(tableSelect.value));
}

function updateDescriptionAndParams(category, tableNum) {
  warningDiv.style.display = 'none';
  warningDiv.innerHTML = '';
  let customDesc = '';
  if (category === 'standard') {
    let ded = (tableNum - 8000) * 1000;
    customDesc = `Fradrag i tabellen: ${ded.toLocaleString('no-NO')} kr per år`;
  } 
  else if (category === 'tillegg') {
    let add = (tableNum - 9000) * 1000;
    customDesc = `Tillegg i tabellen: ${add.toLocaleString('no-NO')} kr per år`;
  }
  else if (category === 'spesial') {
    if (tableNum === 7150) customDesc = `Trygdeavgift mellomsats (7,6 %) - 12 mnd`;
    else if (tableNum === 7160) customDesc = `Ingen trygdeavgift (12 mnd)`;
    else if (tableNum === 7170) customDesc = `Ingen trygdeavgift, 10,5 mnd`;
  }
  else if (category === 'sjømann') {
    customDesc = (tableNum === 100)
      ? `Sjømann: sjømannsfradrag 30 % (maks 86 300 kr), uten trygdeavgift`
      : `Sjømann: sjømannsfradrag 30 % (maks 86 300 kr), med trygdeavgift (7,6 %)`;
  }
  else if (category === 'utgått') {
    customDesc = `Utgått tabell: beregnet som tabell 8000 (0 kr fradrag)`;
    warningDiv.style.display = 'block';
    warningDiv.innerHTML = `Tabell ${tableNum} er utgått. Bruk en gyldig tabell for nøyaktig trekk.`;
  }
  tableDescDiv.textContent = customDesc;
  calculateTax();
}

function calculateTax() {
  let monthlyBrutto = parseFloat(salaryInput.value);
  if (isNaN(monthlyBrutto) || monthlyBrutto < 0) monthlyBrutto = 0;

  const res = beregn(parseInt(tableSelect.value), monthlyBrutto); // lib/tabelltrekk.js
  let annualGross = monthlyBrutto * 12;
  let monthlyTax = res.trekk;
  let netMonthly = Math.max(0, monthlyBrutto - monthlyTax);
  let annualTaxWithheld = monthlyTax * res.maneder;
  let annualNet = Math.max(0, annualGross - annualTaxWithheld);
  let effectiveRate = (annualGross > 0) ? (annualTaxWithheld / annualGross) * 100 : 0;


  monthlyTaxSpan.innerHTML = Math.round(monthlyTax).toLocaleString('no-NO') + ' kr';
  netMonthlySpan.innerHTML = Math.round(netMonthly).toLocaleString('no-NO') + ' kr';
  annualGrossSpan.innerHTML = Math.round(annualGross).toLocaleString('no-NO') + ' kr';
  annualNetSpan.innerHTML = Math.round(annualNet).toLocaleString('no-NO') + ' kr';
  bruttoMndSpan.innerHTML = Math.round(monthlyBrutto).toLocaleString('no-NO') + ' kr';
  effectiveBadge.innerHTML = `${effectiveRate.toFixed(1).replace(".", ",")} %`;
}

function bindEvents() {
  salaryInput.addEventListener('input', () => calculateTax());
  categorySelect.addEventListener('change', () => {
    currentCategory = categorySelect.value;
    populateTableSelect(currentCategory);
    calculateTax();
  });
  tableSelect.addEventListener('change', () => {
    const cat = categorySelect.value;
    const tbl = parseInt(tableSelect.value);
    updateDescriptionAndParams(cat, tbl);
    calculateTax();
  });
}

// initialise
populateTableSelect('standard');
bindEvents();
calculateTax();

// result as text, for the copy, share and PDF buttons (components shared by all pages with a data file: lib/result-actions.js)
resultActions({
  title: 'Tabelltrekk 2026',
  rows: () => [
    ['Tabell', tableSelect.selectedOptions[0].textContent],
    ['Skattetrekk per måned', monthlyTaxSpan.textContent],
    ['Brutto per måned', bruttoMndSpan.textContent],
    ['Netto utbetalt per måned', netMonthlySpan.textContent],
    ['Effektiv skatt', effectiveBadge.textContent],
    ['Årlig brutto', annualGrossSpan.textContent],
    ['Årlig netto', annualNetSpan.textContent],
  ],
  note: 'Regner som Skatteetatens trekktabeller for 2026. Trekket er et forskudd.',
  file: 'tabelltrekk-2026.pdf',
});

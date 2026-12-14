// Runs inside the page (Playwright page.evaluate): finds sideways scroll, small tap targets and weak contrast.
// Each finding carries a CSS rule that fixes it; scripts/make-page-fixes.mjs collects those rules.
export function inspect() {
  const STATE = ':not([class*="active"]):not([class*="selected"]):not([class*="is-on"]):not([aria-pressed="true"]):not(:hover)';
  const cls = (e) => [...e.classList].filter((c) => !/[^\w-]/.test(c)).map((c) => '.' + CSS.escape(c)).join('');
  const name = (e) => (e.id ? '#' + CSS.escape(e.id) : cls(e) ? e.tagName.toLowerCase() + cls(e) : '');
  const sel = (e) => name(e) || `${e.parentElement ? name(e.parentElement) || e.parentElement.tagName.toLowerCase() : ''} > ${e.tagName.toLowerCase()}`;
  // selector for a rule: anchored to the nearest named ancestor, not applied to active/hover states of a button
  const clickable = (e) => e.closest('button, [role=button], label, [onclick], .option') || (getComputedStyle(e).cursor === 'pointer' ? e : null);
  const isOn = (e) => /active|selected|is-on/.test(e.className?.baseVal ?? e.className) || e.getAttribute('aria-pressed') === 'true';
  const rule = (e) => {
    const parts = []; let n = e; let anchored = false; const c = clickable(e);
    for (let k = 0; n && n.tagName !== 'MAIN' && n.tagName !== 'BODY' && k < 8; k++, n = n.parentElement) {
      let s = name(n) || n.tagName.toLowerCase(); if (n === c && !isOn(n)) s += STATE;
      parts.unshift(s); if (n.id || (cls(n) && k > 0 && n !== c)) { anchored = true; if (!c || !c.contains(n) || n === c) break; }
    }
    return 'html #page ' + parts.join(' > ');
  };
  const shown = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.opacity !== '0' && !e.closest('.screen-reader-text, [aria-hidden=true]'); };
  const out = { overflow: null, tap: [], contrast: [], cls: +(window.__cls || 0).toFixed(4) };
  const W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W + 1) out.overflow = { width: document.documentElement.scrollWidth, by: [...document.querySelectorAll('main *')].filter((e) => { if (!shown(e) || e.getBoundingClientRect().right <= W + 1) return false; for (let n = e.parentElement; n && n.tagName !== 'BODY'; n = n.parentElement) if (getComputedStyle(n).overflowX !== 'visible') return false; return true; }).slice(0, 4).map((e) => sel(e) + ' ' + Math.round(e.getBoundingClientRect().right)) };
  const block = (e) => { let n = e.parentElement; while (n && /^inline/.test(getComputedStyle(n).display) && getComputedStyle(n).display === 'inline') n = n.parentElement; return n; };
  for (const e of document.querySelectorAll('a[href], button, select, input:not([type=hidden]), textarea, [role=button], summary')) {
    if (!shown(e) || e.classList.contains('skip-link')) continue;
    const cs = getComputedStyle(e);
    if (e.tagName === 'A' && cs.display === 'inline' && block(e).innerText.trim().length > e.innerText.trim().length + 3) continue; // link inside a sentence
    let r = e.getBoundingClientRect(), t = e, need = 43.5;
    if (/^(checkbox|radio)$/.test(e.type)) {
      const l = e.closest('label') || (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)) || (e.parentElement.querySelectorAll('input').length === 1 && clickable(e.parentElement));
      if (l) { const b = l.getBoundingClientRect(); r = { width: Math.max(b.width, r.width), height: Math.max(b.height, r.height) }; t = l; }
      if (l && [...l.children].some((c) => getComputedStyle(c).position === 'absolute')) need = 20; // on/off switch drawn by the calculator
    }
    if (e.type === 'range') continue; // sliders are dragged, and each has a number field next to it
    if (r.height < need || r.width < Math.min(need, 43.5)) {
      const pad = Math.ceil((44 - r.height) / 2); const d = getComputedStyle(t).display; const p = getComputedStyle(t);
      let css = '';
      if (r.height < need) css = /^(BUTTON|SELECT|INPUT|TEXTAREA)$/.test(t.tagName) ? 'min-height:44px' : `${d === 'inline' ? 'display:inline-block;' : ''}padding-top:${Math.round(parseFloat(p.paddingTop) + pad)}px;padding-bottom:${Math.round(parseFloat(p.paddingBottom) + pad)}px`;
      if (r.width < 43.5 && t.tagName !== 'INPUT') css += (css && ';') + 'min-width:44px';
      out.tap.push({ s: sel(e), w: Math.round(r.width), h: Math.round(r.height), t: (e.innerText || e.type || '').trim().slice(0, 25), fix: css && t.closest('main') ? [rule(t), css] : null });
    }
  }
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const ratioOf = (x, y) => { const [a, b] = [lum(x), lum(y)].sort((p, q) => q - p); return (a + 0.05) / (b + 0.05); };
  const mix = (c, to, k) => c.slice(0, 3).map((v) => Math.round(v + (to - v) * k)); const str = (c) => `rgb(${c.slice(0, 3).map(Math.round).join(',')})`;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const seen = new Set();
  while (w.nextNode()) {
    const e = w.currentNode.parentElement; if (!w.currentNode.textContent.trim() || seen.has(e) || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|text|tspan)$/.test(e.tagName) || !shown(e) || e.closest('svg, :disabled, [class*=disabled]')) continue; seen.add(e);
    const cs = getComputedStyle(e); if (rgba(cs.color)[3] === 0) continue; // gradient text
    const layers = []; let skip = false, op = 1, owner = null;
    for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n); op *= +c.opacity; if (c.backgroundImage !== 'none') { const m = c.backgroundImage.match(/rgba?\([^)]+\)/g); if (!m) { skip = true; break; } layers.push(m.map(rgba).sort((x, y) => ratioOf(over(rgba(cs.color), x), x) - ratioOf(over(rgba(cs.color), y), y))[0]); break; } const b = rgba(c.backgroundColor); if (b[3] > 0) { layers.push(b); owner ||= n; if (b[3] === 1) break; } }
    if (skip || op < 0.99) continue;
    const bg = layers.reverse().reduce((a, b) => over(b, a), [255, 255, 255, 1]); const fg = over(rgba(cs.color), bg);
    const ratio = ratioOf(fg, bg); const px = parseFloat(cs.fontSize); const large = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700); const need = large ? 3 : 4.5;
    if (ratio >= need - 0.02) continue;
    let fix = null; const goal = need + 0.12;
    if (e.closest('main')) {
      const btn = clickable(e); const target = btn && getComputedStyle(btn).color === cs.color ? btn : e;
      const toward = ratio < 1.3 ? (lum(bg) > 0.5 ? 0 : 255) : lum(fg) < lum(bg) ? 0 : 255;
      let c = ratio < 1.3 ? (toward ? [255, 255, 255] : [26, 26, 26]) : null;
      if (!c) for (let k = 0.04; k <= 1; k += 0.04) { const x = mix(fg, toward, k); if (ratioOf(x, bg) >= goal) { c = x; break; } }
      if (c) fix = [rule(target), `color:${str(c)}`];
      else if (owner) for (let k = 0.03; k < 0.8; k += 0.03) { const x = mix(bg, toward ? 0 : 255, k); if (ratioOf(fg, x) >= goal) { fix = [rule(owner), `background-color:${str(x)}`]; break; } }
    }
    out.contrast.push({ s: sel(e), r: +ratio.toFixed(2), fg: cs.color, bg: bg.slice(0, 3).map(Math.round).join(','), need, t: w.currentNode.textContent.trim().slice(0, 25), fix });
  }
  return out;
}

// Press the calculator's main button so its result texts are checked too.
export function pressCalculate() {
  const b = [...document.querySelectorAll('.entry-content button, .entry-content input[type=button], .entry-content input[type=submit]')].find((x) => x.getClientRects().length && /beregn|regn|kalkul|calculate|sjekk|finn|konverter|generer|test|sammenlign|beräkna/i.test(x.innerText || x.value) && !/nullstill|pdf|last ned|kopier/i.test(x.innerText || x.value));
  if (b) b.click(); return !!b;
}

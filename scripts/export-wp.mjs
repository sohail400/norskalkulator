// Phase 1 – export all WordPress content through the public REST API.
// Output: baseline/wp/{posts,pages,categories,tags,media,users}.json
import fs from 'node:fs/promises';

const API = 'https://norskalkulator.com/wp-json/wp/v2';
const UA = 'Mozilla/5.0 (compatible; norskalkulator-migration-audit/1.0)';

async function all(type, params = '') {
  const items = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`${API}/${type}?per_page=100&page=${page}${params}`, { headers: { 'user-agent': UA } });
    if (res.status === 400) break; // past the last page
    if (!res.ok) { console.warn(`${type} page ${page}: HTTP ${res.status}`); break; }
    const batch = await res.json();
    items.push(...batch);
    const totalPages = Number(res.headers.get('x-wp-totalpages') || 1);
    console.log(`${type}: page ${page}/${totalPages} (+${batch.length}, total header ${res.headers.get('x-wp-total')})`);
    if (page >= totalPages) break;
  }
  return items;
}

await fs.mkdir('baseline/wp', { recursive: true });
for (const [type, params] of [['posts', ''], ['pages', ''], ['categories', ''], ['tags', ''], ['media', ''], ['users', '']]) {
  const items = await all(type, params);
  await fs.writeFile(`baseline/wp/${type}.json`, JSON.stringify(items, null, 2));
  console.log(`=> ${type}: ${items.length}`);
}

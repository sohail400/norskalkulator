// Writes public/search-index.json from data/tools.js (runs before every build: npm "prebuild").
import fs from 'node:fs';
import { searchIndex } from '../lib/tools.js';
fs.writeFileSync('public/search-index.json', JSON.stringify(searchIndex()));
console.log(`search index: ${searchIndex().length} tools`);

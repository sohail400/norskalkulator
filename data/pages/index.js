// Pages whose content lives in a data file instead of the WordPress copy in content/posts. Key = slug.
import tabelltrekk from './tabelltrekk-kalkulator.js';

export const dataPages = { [tabelltrekk.slug]: tabelltrekk };

// Category pages (/kategori/<slug>/, page 1) whose text lives in a data file: pillar pages. Key = category slug.
import okonomi from './kategori-okonomi.js';
import skatt from './kategori-skatt.js';
import lanKreditt from './kategori-lan-kreditt.js';
import husHjem from './kategori-hus-hjem.js';

export const categoryPages = { [okonomi.slug]: okonomi, [skatt.slug]: skatt, [lanKreditt.slug]: lanKreditt, [husHjem.slug]: husHjem };

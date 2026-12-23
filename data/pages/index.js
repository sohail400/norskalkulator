// Pages whose content lives in a data file instead of the WordPress copy in content/posts. Key = slug.
import tabelltrekk from './tabelltrekk-kalkulator.js';
import trappekalkulator from './trappekalkulator.js'; // rewritten at the owner's request 2026-12-15
import bruktbil from './broom-bruktbilkalkulator.js'; // rewritten at the owner's request 2026-12-21 (neutral, URL kept)

// Brand-new pages (owner's request 2026-12-15): no WordPress copy, lib/new-pages.js builds their entry.
import hvilkenUke from './hvilken-uke-er-det.js';
import gangetabell from './gangetabell.js';
import helligdager from './helligdager.js';
import metodikk from './metodikk.js'; // info page without a calculator (owner 2026-12-16)
import spredeareal from './spredeareal-kalkulator.js'; // owner's request 2026-12-19
import yrkesskade from './yrkesskade-erstatning-kalkulator.js'; // owner's request 2026-12-19
import midjemal from './midjemal-kalkulator.js'; // owner's request 2026-12-19
import stillingsprosent from './stillingsprosent-kalkulator.js'; // owner's request 2026-12-19
import kalorierIMat from './kalorier-i-mat-kalkulator.js'; // owner's request 2026-12-19
import valuta from './valuta-kalkulator.js'; // owner's request 2026-12-19
import oyenfarge from './oyenfarge-kalkulator.js'; // owner's request 2026-12-19
import bilimport from './bilimport-kalkulator.js'; // owner's request 2026-12-19
import betong from './betong-kalkulator.js'; // owner's request 2026-12-19
import protein from './protein-kalkulator.js'; // owner's request 2026-12-20
import karakterpoeng from './karakterpoeng-kalkulator.js'; // owner's request 2026-12-20
import barnetrygd from './barnetrygd-kalkulator.js';
import lonnsoppgjor from './lonnsoppgjor-kalkulator.js';
import gramdl from './gram-til-dl.js';
import dollar from './dollar-til-nok-kalkulator.js'; // owner's request 2026-12-20
import iban from './iban-kalkulator.js'; // owner's request 2026-12-20
import laneevne from './laneevne-kalkulator.js'; // owner's request 2026-12-21
import arbeidsgiveravgift from './arbeidsgiveravgift-kalkulator.js'; // owner's request 2026-12-21
import utbytteskatt from './utbytteskatt-kalkulator.js'; // owner's request 2026-12-21
import kontantstotte from './kontantstotte-kalkulator.js'; // owner's request 2026-12-21
import pleiepenger from './pleiepenger-kalkulator.js'; // owner's request 2026-12-21
import pensjonsalder from './pensjonsalder-kalkulator.js'; // owner's request 2026-12-22
import chf from './chf-til-nok-kalkulator.js'; // owner's request 2026-12-22
import hba1c from './hba1c-kalkulator.js'; // owner's request 2026-12-22
import barnehage from './barnehage-pris-kalkulator.js'; // owner's request 2026-12-22
import sfo from './sfo-pris-kalkulator.js'; // owner's request 2026-12-22
import barnepensjon from './barnepensjon-kalkulator.js'; // owner's request 2026-12-23
import morsekode from './morsekode.js'; // owner's request 2026-12-23

export const newPages = { [hvilkenUke.slug]: hvilkenUke, [gangetabell.slug]: gangetabell, [helligdager.slug]: helligdager, [metodikk.slug]: metodikk, [spredeareal.slug]: spredeareal, [yrkesskade.slug]: yrkesskade, [midjemal.slug]: midjemal, [stillingsprosent.slug]: stillingsprosent, [kalorierIMat.slug]: kalorierIMat, [valuta.slug]: valuta, [oyenfarge.slug]: oyenfarge, [bilimport.slug]: bilimport, [betong.slug]: betong, [protein.slug]: protein, [iban.slug]: iban, [karakterpoeng.slug]: karakterpoeng, [barnetrygd.slug]: barnetrygd, [lonnsoppgjor.slug]: lonnsoppgjor, [gramdl.slug]: gramdl, [dollar.slug]: dollar, [laneevne.slug]: laneevne, [arbeidsgiveravgift.slug]: arbeidsgiveravgift, [utbytteskatt.slug]: utbytteskatt, [kontantstotte.slug]: kontantstotte, [pleiepenger.slug]: pleiepenger, [pensjonsalder.slug]: pensjonsalder, [chf.slug]: chf, [hba1c.slug]: hba1c, [barnehage.slug]: barnehage, [sfo.slug]: sfo, [barnepensjon.slug]: barnepensjon, [morsekode.slug]: morsekode };

export const dataPages = { [tabelltrekk.slug]: tabelltrekk, [trappekalkulator.slug]: trappekalkulator, [bruktbil.slug]: bruktbil, ...newPages };

// Category pages (/kategori/<slug>/, page 1) whose text lives in a data file: pillar pages. Key = category slug.
import okonomi from './kategori-okonomi.js';
import skatt from './kategori-skatt.js';
import lanKreditt from './kategori-lan-kreditt.js';
import husHjem from './kategori-hus-hjem.js';

export const categoryPages = { [okonomi.slug]: okonomi, [skatt.slug]: skatt, [lanKreditt.slug]: lanKreditt, [husHjem.slug]: husHjem };

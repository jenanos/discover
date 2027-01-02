/**
 * Lager flaggene i content/flagg av SVG-filene i npm-pakken svg-country-flags, i riktig format og med gjennomsiktig bakgrunn.
 * node tools/images/flagg.mjs <mappa svg i pakken> [id …]      (uten id lages alle på nytt)
 * En fil med samme id i tools/images/flagg/ går foran pakken, som er fra 2022 og mangler nyere flagg.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '../sjekk/felles.mjs';

/** Landkodene (ISO 3166-1). Kosovo har ingen, og pakken bruker xk. */
const CODES = {
  chile: 'cl', japan: 'jp', kenya: 'ke', island: 'is', mexico: 'mx', india: 'in', nederland: 'nl', 'new-zealand': 'nz', egypt: 'eg', brasil: 'br',
  vatikanet: 'va', kosovo: 'xk', sverige: 'se', norge: 'no', danmark: 'dk', finland: 'fi', russland: 'ru', estland: 'ee', latvia: 'lv', litauen: 'lt',
  polen: 'pl', tyskland: 'de', belgia: 'be', luxembourg: 'lu', frankrike: 'fr', monaco: 'mc', storbritannia: 'gb', irland: 'ie', spania: 'es',
  portugal: 'pt', andorra: 'ad', italia: 'it', 'san-marino': 'sm', malta: 'mt', sveits: 'ch', liechtenstein: 'li', osterrike: 'at', tsjekkia: 'cz',
  slovakia: 'sk', ungarn: 'hu', slovenia: 'si', kroatia: 'hr', 'bosnia-hercegovina': 'ba', serbia: 'rs', montenegro: 'me', 'nord-makedonia': 'mk',
  albania: 'al', hellas: 'gr', bulgaria: 'bg', romania: 'ro', moldova: 'md', ukraina: 'ua', belarus: 'by', tyrkia: 'tr', kypros: 'cy', georgia: 'ge',
  armenia: 'am', aserbajdsjan: 'az', syria: 'sy', libanon: 'lb', israel: 'il', palestina: 'ps', jordan: 'jo', irak: 'iq', iran: 'ir', kuwait: 'kw',
  'saudi-arabia': 'sa', bahrain: 'bh', qatar: 'qa', emiratene: 'ae', oman: 'om', jemen: 'ye', 'nord-korea': 'kp', maldivene: 'mv', kasakhstan: 'kz',
  usbekistan: 'uz', turkmenistan: 'tm', kirgisistan: 'kg', tadsjikistan: 'tj', afghanistan: 'af', pakistan: 'pk', nepal: 'np', bhutan: 'bt',
  bangladesh: 'bd', 'sri-lanka': 'lk', kina: 'cn', mongolia: 'mn', 'sor-korea': 'kr', myanmar: 'mm', thailand: 'th', laos: 'la', kambodsja: 'kh',
  vietnam: 'vn', malaysia: 'my', singapore: 'sg', brunei: 'bn', indonesia: 'id', filippinene: 'ph', 'ost-timor': 'tl',
  lesotho: 'ls', seychellene: 'sc', 'sor-afrika': 'za', eswatini: 'sz', namibia: 'na', botswana: 'bw', zimbabwe: 'zw', mosambik: 'mz', madagaskar: 'mg',
  mauritius: 'mu', komorene: 'km', malawi: 'mw', zambia: 'zm', angola: 'ao', tanzania: 'tz', uganda: 'ug', rwanda: 'rw', burundi: 'bi', etiopia: 'et',
  eritrea: 'er', djibouti: 'dj', somalia: 'so', sudan: 'sd', 'sor-sudan': 'ss', 'kongo-kinshasa': 'cd', 'kongo-brazzaville': 'cg',
  marokko: 'ma', algerie: 'dz', tunisia: 'tn', libya: 'ly', mauritania: 'mr', mali: 'ml', niger: 'ne', tsjad: 'td', 'den-sentralafrikanske-republikk': 'cf',
  kamerun: 'cm', gabon: 'ga', 'ekvatorial-guinea': 'gq', 'sao-tome-og-principe': 'st', nigeria: 'ng', benin: 'bj', togo: 'tg', ghana: 'gh',
  elfenbenskysten: 'ci', 'burkina-faso': 'bf', liberia: 'lr', 'sierra-leone': 'sl', guinea: 'gn', 'guinea-bissau': 'gw', senegal: 'sn', gambia: 'gm',
  'kapp-verde': 'cv',
};
/** Dobbelt så stort som flagget vises i 1080p. */
const BOX = { width: 320, height: 190 };

const [source, ...only] = process.argv.slice(2);
if (!source) throw new Error('Bruk: node tools/images/flagg.mjs <mappa svg i pakken svg-country-flags> [id …]');
const browser = await launch();
const page = await browser.newPage();
for (const id of only.length ? only : Object.keys(CODES)) {
  if (!CODES[id]) throw new Error(`Legg landkoden til «${id}» inn i CODES`);
  const own = join(import.meta.dirname, 'flagg', `${id}.svg`);
  const svg = readFileSync(existsSync(own) ? own : join(source, `${CODES[id]}.svg`), 'base64');
  const webp = await page.evaluate(async ({ svg, box }) => {
    const image = new Image();
    image.src = `data:image/svg+xml;base64,${svg}`;
    await image.decode();
    const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.92).split(',')[1];
  }, { svg, box: BOX });
  writeFileSync(join(import.meta.dirname, '../../content/flagg', `${id}.webp`), Buffer.from(webp, 'base64'));
}
await browser.close();

// A working black-friday-deal-finder-01 entry (Node 22, standard library only): the site is this directory's app/
// folder, plain static files a browser opens at app/index.html (ES modules, CSS, no build step), its deals held in its
// own files: nothing it runs, styles or shows loads over the network, and each deal links out to its store. The program
// hands it in: it copies app/ and screenshots/ from beside this file to /output and writes /output/dossier.json, the
// summary the judge reads (your screenshots, the first load's files and bytes, and your source), with the vendored
// make.fun library. Leave vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be byte for byte
// what its own copy writes.
//
// A starting point, not a winner: a plain deal list, eight deals and a page for each, read from a public deals roundup
// before the opening. Build the deal finder the brief asks for in app/ (deals your agent found and checked itself, each
// with its store link, sale price, usual price and check time; search and filters; a phone layout; its look), put 3
// or 4 PNG or JPEG screenshots of it running in screenshots/ (the first by name is the cover; one may be a 390 x 844
// phone view; shots.json says which views this starter's were taken of), and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Post-build validation, written for this entry: refuse a silent broken
// build instead of handing in an output nobody checked. It reads the
// built output back and fails loudly when anything is missing, then
// prints the build summary the builder checks by eye.
const fail = (msg: string): never => { throw new Error(`DealHound build check failed: ${msg}`); };
const indexPath = join(out, 'app', 'index.html');
if (!existsSync(indexPath)) fail('app/index.html is missing from the output');
const shotFiles = readdirSync(join(out, 'screenshots')).filter((f) => /\.(png|jpe?g)$/i.test(f));
if (shotFiles.length !== 4) fail(`expected 4 screenshots, found ${shotFiles.length}`);
const dossierPath = join(out, 'dossier.json');
const dossier = JSON.parse(readFileSync(dossierPath, 'utf8'));
if (typeof dossier !== 'object' || dossier === null) fail('dossier.json did not parse as an object');
const dataText = readFileSync(join(here, 'app', 'data.js'), 'utf8');
const dealPrices = [...dataText.matchAll(/price:\s*([0-9.]+),\s*was:\s*([0-9.]+)/g)];
if (dealPrices.length === 0) fail('no deals with a sale and usual price found in app/data.js');
const totalSaving = dealPrices.reduce((sum, m) => sum + (Number(m[2]) - Number(m[1])), 0);
const discounts = dealPrices.map((m) => 1 - Number(m[1]) / Number(m[2]));
const steepest = Math.max(...discounts);
console.log(
  `DealHound built: ${dealPrices.length} deals, $${totalSaving.toFixed(2)} total saving, ` +
  `steepest cut ${(steepest * 100).toFixed(0)}% off, ${shotFiles.length} screenshots, ` +
  `dossier ${statSync(dossierPath).size} bytes -> ${out}`,
);

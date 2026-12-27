// Says what is missing and which recordings are much shorter or longer than their words should take.
//   node scripts/voice/check.mjs <list.json> <recordings folder>
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { toPieces } from './say.mjs';

const [list, folder] = process.argv.slice(2);
const texts = JSON.parse(readFileSync(list, 'utf8'));
const seconds = new Map(readdirSync(folder).filter((name) => /^log-\d+\.tsv$/.test(name))
  .flatMap((name) => readFileSync(path.join(folder, name), 'utf8').trim().split('\n').map((line) => line.split('\t')))
  .map(([key, , length]) => [key, Number(length)]));

const missing = [];
const odd = [];
for (const { key, text } of texts) {
  const file = path.join(folder, key);
  if (!existsSync(file) || statSync(file).size < 500) { missing.push({ key, text }); continue; }
  if (!seconds.has(key)) continue;
  const letters = toPieces(text).flatMap(({ sentences }) => sentences).join(' ')
    .replace(/\d/g, 'number').replace(/[A-Z](?![a-z])/g, 'let').length; // a digit or a single letter takes as long to say as a short word
  const pace = seconds.get(key) / (letters + 6);
  if (pace < 0.03 || pace > 0.16) odd.push({ key, length: seconds.get(key), text: text.slice(0, 80) });
}
console.log(`${texts.length - missing.length} of ${texts.length} recordings are ready, ${Math.round([...seconds.values()].reduce((sum, length) => sum + length, 0) / 360) / 10} hours of sound`);
if (missing.length) console.log(`${missing.length} missing, for example:`, missing.slice(0, 5));
if (odd.length) console.log(`${odd.length} with an unusual length, worth a listen:`, odd.slice(0, 40));
process.exitCode = missing.length ? 1 : 0;

#!/usr/bin/env node
// Applies data/audio/yoruba-corrections.json to a Yoruba word list.
//   node scripts/correct-yoruba-manifest.mjs <list.json> [output.json]
// Without an output file, it changes the list itself. See docs/YORUBA_AUDIO.md.
import fs from 'node:fs';

const [input, output = input] = process.argv.slice(2);
if (!input) throw new Error('Give the word list to correct.');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const { english, held } = read(new URL('../data/audio/yoruba-corrections.json', import.meta.url));
const key = (text) => text.normalize('NFC');
const glosses = new Map(Object.entries(english).map(([text, gloss]) => [key(text), gloss.normalize('NFC')]));
const waiting = new Set(Object.keys(held).map(key));

const list = read(input);
let changed = 0;
const entries = list.entries.filter(({ text }) => !waiting.has(key(text)));
for (const entry of entries) {
  const gloss = glosses.get(key(entry.text));
  if (gloss && entry.english !== gloss) { entry.english = gloss; changed += 1; }
}
const removed = list.entries.length - entries.length;
const result = { ...list, entries };
if ('total' in list) result.total = entries.length;
fs.writeFileSync(output, `${JSON.stringify(result, null, 2)}\n`);
console.log(`${entries.length} words: ${changed} translations corrected, ${removed} held back for a Yoruba speaker`);

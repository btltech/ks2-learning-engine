// Sends finished recordings to the site's storage. Run it again to send only what is new.
//   node scripts/voice/upload.mjs <working folder>
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const BUCKET = 'demiwuraks2-app-audio';
const work = path.resolve(process.argv[2]);
const where = process.argv.includes('--local') ? '--local' : '--remote';
const sentFile = path.join(work, 'uploaded.txt');
const sent = new Set(existsSync(sentFile) ? readFileSync(sentFile, 'utf8').split('\n') : []);
const waiting = JSON.parse(readFileSync(path.join(work, 'list.json'), 'utf8'))
  .map(({ key }) => key)
  .filter((key) => !sent.has(key) && existsSync(path.join(work, 'recordings', key)));

console.log(`${waiting.length} recordings to send`);
for (let start = 0; start < waiting.length; start += 500) {
  const batch = waiting.slice(start, start + 500);
  const file = path.join(work, 'batch.json');
  writeFileSync(file, JSON.stringify(batch.map((key) => ({ key: `audio/lessons/${key}`, file: path.join(work, 'recordings', key) }))));
  const { status } = spawnSync('npx', ['-y', 'wrangler@4', 'r2', 'bulk', 'put', BUCKET, '--filename', file, '--content-type', 'audio/mpeg', where], { stdio: ['ignore', 'ignore', 'inherit'] });
  if (status) throw new Error('Sending stopped. Run the same command again to carry on.');
  appendFileSync(sentFile, batch.join('\n') + '\n');
  console.log(`${start + batch.length} of ${waiting.length} sent`);
}

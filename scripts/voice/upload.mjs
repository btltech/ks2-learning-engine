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

// Cloudflare accepts 1,200 requests every five minutes, so send fewer than that and then wait.
const BATCH = 1000;
const WINDOW = where === '--remote' ? 5 * 60_000 : 0;
const pause = (since) => new Promise((resolve) => { setTimeout(resolve, Math.max(0, since + WINDOW - Date.now())); });

const send = (batch) => {
  const file = path.join(work, 'batch.json');
  writeFileSync(file, JSON.stringify(batch.map((key) => ({ key: `audio/lessons/${key}`, file: path.join(work, 'recordings', key) }))));
  return spawnSync('npx', ['-y', 'wrangler@4', 'r2', 'bulk', 'put', BUCKET, '--filename', file, '--content-type', 'audio/mpeg', '--force', where], { stdio: ['ignore', 'ignore', 'inherit'] }).status === 0;
};

console.log(`${waiting.length} recordings to send, about ${Math.ceil(waiting.length / BATCH) * 5} minutes`);
for (let start = 0; start < waiting.length; start += BATCH) {
  const batch = waiting.slice(start, start + BATCH);
  for (let attempt = 1; ; attempt++) {
    const began = Date.now();
    const done = send(batch);
    if (done) appendFileSync(sentFile, `${batch.join('\n')}\n`);
    if (done && start + BATCH >= waiting.length) break;
    if (!done && attempt === 3) throw new Error('Sending stopped. Run the same command again to carry on.');
    console.log(done ? `${start + batch.length} of ${waiting.length} sent` : 'That batch did not finish. Trying it again in five minutes.');
    await pause(done ? began : Date.now());
    if (done) break;
  }
}
console.log(`Finished: ${waiting.length} sent`);

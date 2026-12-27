// Writes the list of everything to record.
//   node scripts/voice/list.mjs <list.json>
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const output = process.argv[2];
if (!output) throw new Error('Say where to save the list, for example: node scripts/voice/list.mjs ~/demiwura-voice/list.json');
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
try {
  const { collectTexts } = await server.ssrLoadModule('/scripts/voice/texts.ts');
  const texts = await collectTexts();
  writeFileSync(output, JSON.stringify(texts));
  const count = {};
  for (const { kind } of texts) count[kind] = (count[kind] ?? 0) + 1;
  console.log(`${texts.length} recordings needed`, count);
} finally {
  await server.close();
}

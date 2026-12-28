import corrections from '../data/audio/yoruba-corrections.json';
import manifest from '../data/audio/yoruba-audio-manifest.json';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const entry = (text: string, english: string, digit: string) => ({ text, english, hash: digit.repeat(32), objectKey: `${digit}.mp3`, topics: ['Any topic'] });

beforeEach(() => { vi.resetModules(); });
afterEach(() => { vi.unstubAllGlobals(); });

it('corrects wrong translations and holds back words with a letter that is not Yoruba', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ entries: [
    entry('àwọ̀ pupa'.normalize('NFD'), 'brown / reddish-brown shade', 'a'), entry('alákòóso', 'governing council', 'b'),
    entry('babaláwo', 'the healers', 'c'), entry('kàõtíìnì', 'canteen/restaurant', 'd'), entry('ìwé', 'book', 'e'),
  ] }))));
  const { getYorubaAudioEntries } = await import('./yorubaAudio');
  expect((await getYorubaAudioEntries()).map(({ english }) => english)).toEqual([
    'red / the colour red', 'administrator / person in charge', 'Ifá priest / traditional healer', 'book',
  ]);
});

it('has the corrections in the word list itself, not only on the screen', () => {
  const words = new Map(manifest.entries.map((entry) => [entry.text.normalize('NFC'), (entry as { english?: string }).english]));
  for (const [text, english] of Object.entries(corrections.english)) {
    expect(text).toBe(text.normalize('NFC'));
    expect(words.get(text), text).toBe(english);
  }
  expect([...words.keys()].filter((text) => /õ/i.test(text))).toEqual([]);
});

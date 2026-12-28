export interface YorubaAudioEntry {
  text: string;
  english?: string;
  hash: string;
  objectKey: string;
  contentType?: string;
  category?: string;
  source?: string;
  topics?: string[];
}

interface YorubaAudioManifest { version?: string; entries?: YorubaAudioEntry[]; }

const MANIFEST_URL = '/api/yoruba-audio?manifest=1';
let entriesPromise: Promise<YorubaAudioEntry[]> | null = null;
let manifestPromise: Promise<Map<string, YorubaAudioEntry>> | null = null;
let currentAudio: HTMLAudioElement | null = null;

const stripControlCharacters = (value: string): string => Array.from(value)
  .filter((character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return codePoint > 31 && codePoint !== 127;
  })
  .join('');

const normalizeText = (value: string): string => stripControlCharacters(value.normalize('NFC'))
  .replace(/\s+/g, ' ')
  .trim()
  .toLocaleLowerCase('yo-NG');
const manifestKeyVariants = (value: string): string[] => {
  const normalized = normalizeText(value);
  const withoutTerminalPunctuation = normalized.replace(/[.!?]+$/u, '').trim();
  return withoutTerminalPunctuation && withoutTerminalPunctuation !== normalized ? [normalized, withoutTerminalPunctuation] : [normalized];
};

/** Translations that were wrong in the imported word list. */
const CORRECT_ENGLISH: Record<string, string> = {
  'àwọ̀ pupa': 'red / the colour red',
  'alákòóso': 'administrator / person in charge',
  'àdúgbò': 'neighbourhood',
  'dókítà ọmọdé': 'paediatrician / children’s doctor',
  'ewé': 'leaf',
  'babaláwo': 'Ifá priest / traditional healer',
};
/** "õ" is not a Yoruba letter. It stands for a letter that was lost in the import, so the word waits for a Yoruba speaker. */
const isDoubtful = (text: string): boolean => /õ/i.test(text.normalize('NFC'));

async function loadEntries(): Promise<YorubaAudioEntry[]> {
  const response = await fetch(MANIFEST_URL, { cache: 'no-cache', headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Yoruba audio manifest unavailable (${response.status})`);
  const manifest = await response.json() as YorubaAudioManifest;
  return (manifest.entries || []).filter((entry) => entry && typeof entry.text === 'string' && /^[a-f0-9]{32}$/i.test(entry.hash))
    // these two names were garbled when the word list was imported
    .map((entry) => (entry.english?.includes('Ò«un and Æya') ? { ...entry, english: entry.english.replace('Ò«un and Æya', 'Ọ̀ṣun and Ọya') } : entry))
    .filter((entry) => !isDoubtful(entry.text))
    .map((entry) => {
      const english = CORRECT_ENGLISH[entry.text.normalize('NFC')];
      return english ? { ...entry, english } : entry;
    });
}

export async function getYorubaAudioEntries(): Promise<YorubaAudioEntry[]> {
  if (!entriesPromise) entriesPromise = loadEntries().catch((error) => { entriesPromise = null; throw error; });
  return entriesPromise;
}

function getManifestIndex(): Promise<Map<string, YorubaAudioEntry>> {
  if (!manifestPromise) {
    manifestPromise = getYorubaAudioEntries().then((entries) => {
      const index = new Map<string, YorubaAudioEntry>();
      for (const entry of entries) {
        for (const key of manifestKeyVariants(entry.text)) if (!index.has(key)) index.set(key, entry);
      }
      return index;
    }).catch((error) => { manifestPromise = null; throw error; });
  }
  return manifestPromise;
}

export async function findYorubaAudio(text: string): Promise<YorubaAudioEntry | null> {
  if (!text.trim()) return null;
  try {
    const index = await getManifestIndex();
    for (const key of manifestKeyVariants(text)) {
      const entry = index.get(key);
      if (entry) return entry;
    }
  } catch { /* Before deployment/local development: use the normal TTS fallback. */ }
  return null;
}

export async function playYorubaAudio(text: string, playbackRate = 1): Promise<boolean> {
  const entry = await findYorubaAudio(text);
  if (!entry) return false;
  stopYorubaAudio();
  const audio = new Audio(`/api/yoruba-audio?hash=${encodeURIComponent(entry.hash)}`);
  audio.preload = 'auto';
  audio.playbackRate = Math.max(0.5, Math.min(2, playbackRate));
  currentAudio = audio;
  try {
    await audio.play();
    await new Promise<void>((resolve) => {
      const finish = () => { audio.removeEventListener('ended', finish); audio.removeEventListener('pause', finish); if (currentAudio === audio) currentAudio = null; resolve(); };
      audio.addEventListener('ended', finish, { once: true });
      audio.addEventListener('pause', finish, { once: true });
    });
    return true;
  } catch {
    if (currentAudio === audio) currentAudio = null;
    return false;
  }
}

export function pauseYorubaAudio(): void { currentAudio?.pause(); }
export function resumeYorubaAudio(): void { void currentAudio?.play().catch(() => undefined); }
export function stopYorubaAudio(): void { if (!currentAudio) return; currentAudio.pause(); currentAudio.src = ''; currentAudio = null; }

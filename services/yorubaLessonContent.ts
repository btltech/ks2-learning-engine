import type { YorubaAudioEntry } from './yorubaAudio';

/** Select a stable, topic-relevant set from the reviewed R2 pack. */
export const getYorubaLessonEntries = (entries: YorubaAudioEntry[], topic: string, limit = 12): YorubaAudioEntry[] => {
  const normalizedTopic = topic.toLocaleLowerCase();
  return entries
    .filter((entry) => entry.topics?.some((entryTopic) => entryTopic.toLocaleLowerCase() === normalizedTopic))
    .slice(0, limit);
};

/** Different English for the same thing, so either could be a right answer. */
const SAME_MEANING: Record<string, string> = {
  'i am well': 'i am fine', 'that’s fine': 'fine', 'how are things': 'how are you', 'how much money': 'how much is it',
  honor: 'honour', honored: 'honour',
};

/** Every separate meaning in an English translation, such as "want" and "like" from "to want / like". */
const meanings = (english = ''): Set<string> => new Set(
  english.toLocaleLowerCase('en-GB')
    // the tone is the whole meaning of the syllable examples
    .replace(/\((?![^)]*tone)[^)]*\)/g, ' ')
    .replace(/, e\.g\..*$/, '')
    .split(/[/;,]/)
    .map((part) => part.replace(/[.?!…]/g, '').replace(/'/g, '’').replace(/^\s*(?:to|the|a|an) /, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((part) => SAME_MEANING[part] ?? part),
);

/** True when a child could fairly choose either phrase as the answer. */
export const shareMeaning = (first?: string, second?: string): boolean => {
  const others = meanings(second);
  return [...meanings(first)].some((meaning) => others.has(meaning));
};

/**
 * What a child wrote or ticked for a practical activity. It stays on this device,
 * under a key that is swapped when a brother or sister signs in.
 */
export interface PracticalRecord {
  text: string;
  finished: boolean;
  ticked: number[];
  /** What the child wrote for an earlier activity that this one replaced. */
  earlier?: string;
  /** Set on work saved since activities were renamed. */
  version?: number;
}

const KEY = 'ks2_practical_work';
const MAX_SAVED = 60;
const VERSION = 2;
export const EMPTY_RECORD: PracticalRecord = { text: '', finished: false, ticked: [] };

const readAll = (): Record<string, PracticalRecord> => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? moveRenamedWork(saved as Record<string, PracticalRecord>) : {};
  } catch {
    return {};
  }
};

/**
 * This title used to belong to the question about a coat, in Year 5 and Year 6.
 * Year 6 keeps that question under a new title, and Year 5 has a question about
 * putting numbers in order. Move work to the question it answers, and lose none.
 */
const OLD_TITLE = 'Maths|Fractions, decimals and percentages';
const COAT_TITLE = 'Maths|Calculating with fractions and percentages';
const answersNewQuestion = ({ text, ticked }: PracticalRecord): boolean => (
  typeof text === 'string' && text.trim()
    ? /3\s?\/\s?5|0\.55|\b(?:55|60|65)\b/.test(text) && !/£|\bcoat\b|\boffer\b|\boff\b/i.test(text)
    : Array.isArray(ticked) && ticked.includes(3) // the coat question had only three things to tick
);

const moveRenamedWork = (all: Record<string, PracticalRecord>): Record<string, PracticalRecord> => {
  const old = all[OLD_TITLE];
  if (!old || typeof old !== 'object' || old.version || answersNewQuestion(old)) return all;
  const text = typeof old.text === 'string' ? old.text : '';
  return {
    ...all,
    [COAT_TITLE]: all[COAT_TITLE] ?? old,
    [OLD_TITLE]: { ...EMPTY_RECORD, version: VERSION, ...(text.trim() ? { earlier: text } : {}) },
  };
};

export const loadPracticalWork = (subject: string, topic: string): PracticalRecord => {
  const saved = readAll()[`${subject}|${topic}`];
  if (!saved) return EMPTY_RECORD;
  return {
    text: typeof saved.text === 'string' ? saved.text : '',
    finished: saved.finished === true,
    ticked: Array.isArray(saved.ticked) ? saved.ticked.filter(Number.isInteger) : [],
    ...(typeof saved.earlier === 'string' ? { earlier: saved.earlier } : {}),
  };
};

/** Returns false if this device could not save it. */
export const savePracticalWork = (subject: string, topic: string, record: PracticalRecord): boolean => {
  try {
    const key = `${subject}|${topic}`;
    const others = Object.entries(readAll()).filter(([name]) => name !== key);
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries([...others.slice(1 - MAX_SAVED), [key, { ...record, version: VERSION }]])));
    return true;
  } catch {
    return false;
  }
};

/**
 * What a child wrote or ticked for a practical activity. It stays on this device,
 * under a key that is swapped when a brother or sister signs in.
 */
export interface PracticalRecord {
  text: string;
  finished: boolean;
  ticked: number[];
}

const KEY = 'ks2_practical_work';
const MAX_SAVED = 60;
export const EMPTY_RECORD: PracticalRecord = { text: '', finished: false, ticked: [] };

const readAll = (): Record<string, PracticalRecord> => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved as Record<string, PracticalRecord> : {};
  } catch {
    return {};
  }
};

export const loadPracticalWork = (subject: string, topic: string): PracticalRecord => {
  const saved = readAll()[`${subject}|${topic}`];
  if (!saved) return EMPTY_RECORD;
  return {
    text: typeof saved.text === 'string' ? saved.text : '',
    finished: saved.finished === true,
    ticked: Array.isArray(saved.ticked) ? saved.ticked.filter(Number.isInteger) : [],
  };
};

/** Returns false if this device could not save it. */
export const savePracticalWork = (subject: string, topic: string, record: PracticalRecord): boolean => {
  try {
    const key = `${subject}|${topic}`;
    const others = Object.entries(readAll()).filter(([name]) => name !== key);
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries([...others.slice(1 - MAX_SAVED), [key, record]])));
    return true;
  } catch {
    return false;
  }
};

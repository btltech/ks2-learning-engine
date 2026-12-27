/**
 * Names a recording after the exact words it says. Change a question or a lesson
 * and its name changes, so an out-of-date recording is never played.
 * See docs/RECORDED_VOICE.md.
 */

/** Raise this to replace every recording, for example after choosing another voice. */
export const RECORDING_SET = 1;

/** Said before the answer when a child looks back at a mistake. */
export const CORRECT_ANSWER_WORDS = 'The correct answer is';

export const recordedWords = (text: string): string => text.normalize('NFC').replace(/\s+/g, ' ').trim();

export const recordingKey = async (text: string): Promise<string> => {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(recordedWords(text)));
  const name = [...new Uint8Array(hash)].slice(0, 12).map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${RECORDING_SET}/${name.slice(0, 2)}/${name}.mp3`;
};

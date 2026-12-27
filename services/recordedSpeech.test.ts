import { beforeEach, describe, expect, it, vi } from 'vitest';
import { recordingKey } from '../utils/recordingKey';

class FakeAudio {
  static made: FakeAudio[] = [];
  static missing = new Set<string>();
  static auto = true;
  src = ''; played: string[] = [];
  onended: (() => void) | null = null; onerror: (() => void) | null = null; onplaying: (() => void) | null = null;
  constructor() { FakeAudio.made.push(this); }
  play = vi.fn(async () => {
    const url = this.src;
    if (FakeAudio.missing.has(url)) { this.onerror?.(); throw new Error('missing'); }
    this.played.push(url);
    this.onplaying?.();
    if (FakeAudio.auto) setTimeout(() => this.onended?.(), 0);
  });
  pause = vi.fn();
  removeAttribute = () => { this.src = ''; };
}
const url = async (text: string) => `/api/lesson-audio/${await recordingKey(text)}`;

describe('recorded speech', () => {
  let speech: typeof import('./recordedSpeech');
  beforeEach(async () => {
    vi.resetModules();
    FakeAudio.made = []; FakeAudio.missing.clear(); FakeAudio.auto = true;
    vi.stubGlobal('Audio', FakeAudio);
    speech = await import('./recordedSpeech');
  });

  it('plays each text in order from one audio element', async () => {
    expect(await speech.playRecordings(['What is 2 + 2?', '3', '4'])).toBe(3);
    expect(FakeAudio.made).toHaveLength(1);
    expect(FakeAudio.made[0].played).toEqual([await url('What is 2 + 2?'), await url('3'), await url('4')]);
  });

  it('says how far it got when a text has no recording, so the normal voice says the rest', async () => {
    FakeAudio.missing.add(await url('New answer'));
    expect(await speech.playRecordings(['Question?', 'New answer', '4'])).toBe(1);
    FakeAudio.missing.add(await url('Question?'));
    expect(await speech.playRecordings(['Question?', '4'])).toBe(0);
  });

  it('stops at once and never starts the next text or the normal voice', async () => {
    FakeAudio.auto = false;
    const reading = speech.playRecordings(['One', 'Two']);
    await vi.waitFor(() => expect(FakeAudio.made[0]?.played).toHaveLength(1));
    speech.stopRecordings();
    expect(await reading).toBe(2);
    expect(FakeAudio.made[0].played).toHaveLength(1);
  });

  it('carries on from the same place after a pause', async () => {
    FakeAudio.auto = false;
    const reading = speech.playRecordings(['One']);
    await vi.waitFor(() => expect(FakeAudio.made[0]?.played).toHaveLength(1));
    speech.pauseRecordings();
    expect(FakeAudio.made[0].pause).toHaveBeenCalled();
    FakeAudio.auto = true;
    speech.resumeRecordings();
    expect(await reading).toBe(1);
  });

  it('names a recording after its words, ignoring only spacing', async () => {
    expect(await recordingKey('A  cat\nsat')).toBe(await recordingKey(' A cat sat '));
    expect(await recordingKey('A cat sat.')).not.toBe(await recordingKey('A cat sat'));
    expect(await recordingKey('5')).toMatch(/^\d+\/([0-9a-f]{2})\/\1[0-9a-f]{22}\.mp3$/);
  });

  it('turns lesson markdown into plain sentences for the normal voice', () => {
    expect(speech.plainWords('# Teach\nShare **equally**.\n\n* One\n* Two')).toBe('Teach. Share equally. One. Two');
  });
});

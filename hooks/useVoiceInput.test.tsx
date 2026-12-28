import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useVoiceInput } from './useVoiceInput';

class FakeRecognition {
  static last: FakeRecognition;
  onstart?: () => void; onend?: () => void; onerror?: (event: { error: string }) => void; onresult?: (event: unknown) => void;
  constructor() { FakeRecognition.last = this; }
  start = vi.fn(() => this.onstart?.());
  stop = vi.fn(() => this.onend?.());
  abort = vi.fn(() => { this.onerror?.({ error: 'aborted' }); this.onend?.(); });
  hear(...guesses: string[]) {
    this.onresult?.({ resultIndex: 0, results: [Object.assign(guesses.map((transcript) => ({ transcript })), { isFinal: true })] });
  }
}
beforeEach(() => { vi.stubGlobal('SpeechRecognition', FakeRecognition); });
afterEach(() => { vi.unstubAllGlobals(); });

it('passes on the answer that was said, trying the other guesses too', () => {
  const onCommand = vi.fn();
  const { result } = renderHook(() => useVoiceInput({ onCommand }));
  act(() => result.current.startListening());
  act(() => FakeRecognition.last.hear('answer B'));
  expect(onCommand).toHaveBeenLastCalledWith('selectB');
  act(() => FakeRecognition.last.hear('on seat', 'answer C'));
  expect(onCommand).toHaveBeenLastCalledWith('selectC');
});

it('ignores what the microphone hears once a question is read aloud, then listens again', () => {
  const onCommand = vi.fn();
  const { result } = renderHook(() => useVoiceInput({ onCommand }));
  act(() => result.current.startListening());
  act(() => result.current.discardListening());
  expect(result.current).toMatchObject({ isListening: false, error: null });
  act(() => FakeRecognition.last.hear('answer A'));
  expect(onCommand).not.toHaveBeenCalled();
  act(() => result.current.startListening());
  act(() => FakeRecognition.last.hear('answer D'));
  expect(onCommand).toHaveBeenCalledExactlyOnceWith('selectD');
});

it('does not let another guess choose an answer the child ruled out', () => {
  const onCommand = vi.fn();
  const { result } = renderHook(() => useVoiceInput({ onCommand }));
  act(() => result.current.startListening());
  act(() => FakeRecognition.last.hear('not answer B', 'answer B'));
  expect(onCommand).toHaveBeenCalledExactlyOnceWith('unclear');
});

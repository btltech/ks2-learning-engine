/**
 * Voice Input Hook
 * 
 * Uses Web Speech API for voice recognition
 * Supports answer input and navigation commands
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import type { ISpeechRecognition } from '../types/speechRecognition.d';
import { detectCommand, type VoiceCommand } from '../utils/voiceCommands';

export interface VoiceInputConfig {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  onCommand?: (command: VoiceCommand) => void;
}

export interface VoiceInputResult {
  transcript: string;
  isFinal: boolean;
  confidence: number;
}

interface UseVoiceInputReturn {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  /** Stops at once and ignores anything heard so far, for example when a question is read aloud. */
  discardListening: () => void;
  resetTranscript: () => void;
}

export const useVoiceInput = (config: VoiceInputConfig = {}): UseVoiceInputReturn => {
  const {
    language = 'en-GB', // British English for UK curriculum
    continuous = false,
    interimResults = true,
    onCommand,
  } = config;

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const discardedRef = useRef(false);
  // Kept in a ref, so a new callback does not cut the child off while they are speaking.
  const onCommandRef = useRef(onCommand);
  useEffect(() => { onCommandRef.current = onCommand; }, [onCommand]);

  // Check if Web Speech API is supported
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      if (!discardedRef.current) setError(getErrorMessage(event.error));
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      if (discardedRef.current) return;
      let finalTranscript = '';
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;

        if (result.isFinal) {
          finalTranscript += text;
        } else {
          interimText += text;
        }
      }

      if (finalTranscript) {
        setTranscript((prev) => prev + finalTranscript);
        
        // The browser's second guess can be right when its first is not.
        const latest = Array.from(event.results[event.results.length - 1] as ArrayLike<{ transcript: string }>, (guess) => guess.transcript);
        const command = [finalTranscript, ...latest].map(detectCommand).find(Boolean);
        if (command) onCommandRef.current?.(command);
      }

      setInterimTranscript(interimText);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [language, continuous, interimResults]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      setError('Speech recognition not supported');
      return;
    }

    setTranscript('');
    setInterimTranscript('');
    setError(null);
    discardedRef.current = false;

    try {
      recognitionRef.current.start();
    } catch (err) {
      // Recognition might already be started
      console.error('Failed to start recognition:', err);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const discardListening = useCallback(() => {
    discardedRef.current = true;
    recognitionRef.current?.abort();
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
  }, []);

  return {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    discardListening,
    resetTranscript,
  };
};

// Convert error codes to user-friendly messages
function getErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'no-speech':
      return 'No speech detected. Please try again.';
    case 'audio-capture':
      return 'No microphone found. Please check your microphone.';
    case 'not-allowed':
      return 'Microphone access denied. Please allow microphone access.';
    case 'network':
      return 'Network error. Please check your connection.';
    case 'aborted':
      return 'Speech recognition was stopped.';
    case 'language-not-supported':
      return 'Language not supported.';
    default:
      return 'An error occurred. Please try again.';
  }
}

// Number words to digits conversion (for answer input)
const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4,
  five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20,
};

/**
 * Parse number from voice input
 * Handles both spoken numbers ("three") and digits ("3")
 */
export function parseNumberFromVoice(text: string): number | null {
  const cleaned = text.toLowerCase().trim();
  
  // Try direct number
  const num = parseInt(cleaned, 10);
  if (!isNaN(num)) {
    return num;
  }
  
  // Try number word
  if (NUMBER_WORDS[cleaned] !== undefined) {
    return NUMBER_WORDS[cleaned];
  }
  
  // Try to find a number in the text
  const words = cleaned.split(' ');
  for (const word of words) {
    if (NUMBER_WORDS[word] !== undefined) {
      return NUMBER_WORDS[word];
    }
    const parsed = parseInt(word, 10);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }
  
  return null;
}

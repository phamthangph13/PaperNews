import { useState, useEffect, useRef, useCallback } from 'react';
import * as Speech from 'expo-speech';

export type TTSState = 'idle' | 'playing' | 'paused';

const WORDS_PER_MINUTE = 170; // Average Vietnamese TTS speed

export function useTTS() {
  const [state, setState] = useState<TTSState>('idle');
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);
  const pausedAtRef = useRef(0);
  const durationRef = useRef(0);
  const textRef = useRef('');

  // Estimate reading duration in ms
  const estimateDuration = (text: string) => {
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    return (wordCount / WORDS_PER_MINUTE) * 60 * 1000;
  };

  const startProgressTimer = useCallback((elapsedSoFar = 0) => {
    if (timerRef.current) clearInterval(timerRef.current);
    startTimeRef.current = Date.now() - elapsedSoFar;

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min(elapsed / durationRef.current, 1);
      setProgress(pct);
      if (pct >= 1) {
        if (timerRef.current) clearInterval(timerRef.current);
      }
    }, 250);
  }, []);

  const stopProgressTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const play = useCallback(
    (text: string) => {
      // Stop any ongoing speech first
      Speech.stop();
      stopProgressTimer();

      textRef.current = text;
      durationRef.current = estimateDuration(text);
      pausedAtRef.current = 0;
      setProgress(0);

      Speech.speak(text, {
        language: 'vi-VN',
        rate: 0.95,
        pitch: 1.0,
        onStart: () => {
          setState('playing');
          startProgressTimer(0);
        },
        onDone: () => {
          setState('idle');
          setProgress(0);
          stopProgressTimer();
        },
        onStopped: () => {
          setState('idle');
          setProgress(0);
          stopProgressTimer();
        },
        onError: () => {
          setState('idle');
          setProgress(0);
          stopProgressTimer();
        },
      });
    },
    [startProgressTimer, stopProgressTimer],
  );

  const pause = useCallback(() => {
    Speech.pause();
    setState('paused');
    pausedAtRef.current = Date.now() - startTimeRef.current;
    stopProgressTimer();
  }, [stopProgressTimer]);

  const resume = useCallback(() => {
    Speech.resume();
    setState('playing');
    startProgressTimer(pausedAtRef.current);
  }, [startProgressTimer]);

  const stop = useCallback(() => {
    Speech.stop();
    setState('idle');
    setProgress(0);
    pausedAtRef.current = 0;
    stopProgressTimer();
  }, [stopProgressTimer]);

  // Auto-stop on unmount
  useEffect(() => {
    return () => {
      Speech.stop();
      stopProgressTimer();
    };
  }, [stopProgressTimer]);

  return { state, progress, play, pause, resume, stop };
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import type { AudioPlayer } from 'expo-audio';
import { ayahAudioUrl } from '@/lib/audio';

export interface PlaybackAyah {
  globalNumber: number; // ayah.number from the API (1–6236)
  numberInSurah: number;
}

export type PlaybackMode = 'ayah' | 'surah' | null;

interface UseQuranAudioOptions {
  reciterId: string;
  /** Called when surah playback finishes the last ayah of the current page
   *  and needs the next page loaded. Return true when the next page is ready
   *  and its ayahs are available via getCurrentPageAyahs. */
  onAdvancePage?: (nextPage: number) => Promise<PlaybackAyah[] | null>;
  /** Returns the ayahs of the currently displayed page. */
  getCurrentPageAyahs: () => PlaybackAyah[];
  /** The page currently displayed. */
  currentPage: number;
}

export function useQuranAudio({
  reciterId,
  onAdvancePage,
  getCurrentPageAyahs,
  currentPage,
}: UseQuranAudioOptions) {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  const [mode, setMode] = useState<PlaybackMode>(null);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null); // global number
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);

  const queueRef = useRef<PlaybackAyah[]>([]);
  const modeRef = useRef<PlaybackMode>(null);
  const reciterRef = useRef(reciterId);
  const pageRef = useRef(currentPage);
  const seekingRef = useRef(false);

  useEffect(() => {
    reciterRef.current = reciterId;
  }, [reciterId]);

  useEffect(() => {
    pageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionModeAndroid: 'doNotMix',
      interruptionMode: 'doNotMix',
    }).catch(() => {});
  }, []);

  const stopAll = useCallback(() => {
    try {
      player.pause();
    } catch {}
    queueRef.current = [];
    modeRef.current = null;
    setMode(null);
    setPlayingAyah(null);
    setIsPlaying(false);
    setLoading(false);
  }, [player]);

  const playAyah = useCallback(
    (ayah: PlaybackAyah, mode: PlaybackMode) => {
      modeRef.current = mode;
      setMode(mode);
      setPlayingAyah(ayah.globalNumber);
      setLoading(true);
      setIsPlaying(true);
      player.replace(ayahAudioUrl(reciterRef.current, ayah.globalNumber));
      player.play();
    },
    [player]
  );

  const advance = useCallback(() => {
    const next = queueRef.current.shift();
    if (!next) {
      stopAll();
      return;
    }
    playAyah(next, modeRef.current);
  }, [playAyah, stopAll]);

  const playSingleAyah = useCallback(
    (ayah: PlaybackAyah) => {
      queueRef.current = [];
      playAyah(ayah, 'ayah');
    },
    [playAyah]
  );

  const playSurahFromPage = useCallback(
    (ayahs: PlaybackAyah[]) => {
      if (ayahs.length === 0) return;
      // Queue = all ayahs on this page; when a page is exhausted the reader
      // supplies the next page's ayahs via onAdvancePage.
      queueRef.current = ayahs.slice(1);
      playAyah(ayahs[0], 'surah');
    },
    [playAyah]
  );

  const pause = useCallback(() => {
    try {
      player.pause();
    } catch {}
    setIsPlaying(false);
  }, [player]);

  const resume = useCallback(() => {
    try {
      player.play();
    } catch {}
    setIsPlaying(true);
  }, [player]);

  const nextAyah = useCallback(() => {
    const next = queueRef.current.shift();
    if (!next) {
      stopAll();
      return;
    }
    playAyah(next, modeRef.current);
  }, [playAyah, stopAll]);

  const prevAyah = useCallback(() => {
    // Restart current ayah; a full prev-ayah history is not tracked.
    player.seekTo(0);
    player.play();
    setIsPlaying(true);
  }, [player]);

  // Handle completion
  useEffect(() => {
    if (status?.didJustFinish) {
      if (modeRef.current === 'surah') {
        if (queueRef.current.length > 0) {
          advance();
        } else {
          // Need the next page for continuous playback
          const nextPage = pageRef.current + 1;
          if (onAdvancePage && nextPage <= 604) {
            setLoading(true);
            onAdvancePage(nextPage).then((ayahs) => {
              if (ayahs && ayahs.length > 0) {
                pageRef.current = nextPage;
                queueRef.current = ayahs;
                advance();
              } else {
                stopAll();
              }
            });
          } else {
            stopAll();
          }
        }
      } else {
        stopAll();
      }
    }
  }, [status?.didJustFinish, advance, stopAll, onAdvancePage]);

  // Stop on unmount
  useEffect(() => {
    return () => {
      try {
        player.pause();
      } catch {}
    };
  }, [player]);

  return {
    mode,
    playingAyah,
    isPlaying,
    loading,
    playSingleAyah,
    playSurahFromPage,
    pause,
    resume,
    stopAll,
    nextAyah,
    prevAyah,
  };
}

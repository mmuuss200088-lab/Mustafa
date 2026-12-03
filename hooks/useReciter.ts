import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RECITERS, Reciter } from '@/lib/audio';

const RECITER_KEY = 'quran-reader:reciter';

interface ReciterContextValue {
  reciter: Reciter;
  setReciter: (r: Reciter) => void;
  reciterId: string;
}

export const ReciterContext = createContext<ReciterContextValue>({
  reciter: RECITERS[0],
  setReciter: () => {},
  reciterId: RECITERS[0].id,
});

export function useReciterState(): ReciterContextValue {
  const [reciter, setReciterState] = useState<Reciter>(RECITERS[0]);

  useEffect(() => {
    AsyncStorage.getItem(RECITER_KEY)
      .then((v) => {
        if (v) {
          const found = RECITERS.find((r) => r.id === v);
          if (found) setReciterState(found);
        }
      })
      .catch(() => {});
  }, []);

  const setReciter = (r: Reciter) => {
    setReciterState(r);
    AsyncStorage.setItem(RECITER_KEY, r.id).catch(() => {});
  };

  return { reciter, setReciter, reciterId: reciter.id };
}

export function useReciter(): ReciterContextValue {
  return useContext(ReciterContext);
}

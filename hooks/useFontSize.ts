import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FONT_KEY } from '@/lib/quran';

export const MIN_FONT = 18;
export const MAX_FONT = 42;

interface FontSizeContextValue {
  fontSize: number;
  increase: () => void;
  decrease: () => void;
}

export const FontSizeContext = createContext<FontSizeContextValue>({
  fontSize: 26,
  increase: () => {},
  decrease: () => {},
});

export function useFontSizeState(): FontSizeContextValue {
  const [fontSize, setFontSize] = useState(26);

  useEffect(() => {
    AsyncStorage.getItem(FONT_KEY)
      .then((v) => {
        if (v) {
          const n = parseInt(v, 10);
          if (!isNaN(n)) setFontSize(Math.min(MAX_FONT, Math.max(MIN_FONT, n)));
        }
      })
      .catch(() => {});
  }, []);

  const set = (n: number) => {
    const clamped = Math.min(MAX_FONT, Math.max(MIN_FONT, n));
    setFontSize(clamped);
    AsyncStorage.setItem(FONT_KEY, String(clamped)).catch(() => {});
  };

  return {
    fontSize,
    increase: () => set(fontSize + 2),
    decrease: () => set(fontSize - 2),
  };
}

export function useFontSize(): FontSizeContextValue {
  return useContext(FontSizeContext);
}

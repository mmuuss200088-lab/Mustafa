import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME_KEY } from '@/lib/quran';

export const GOLD = '#C5A059';

export const lightColors = {
  background: '#F2EDE2',
  paper: '#FAF6EE',
  card: '#FFFFFF',
  text: '#22201B',
  textMuted: '#8A8272',
  primary: '#0B6E4F',
  gold: GOLD,
  goldSoft: 'rgba(197,160,89,0.16)',
  border: '#E4DCC9',
  frameOuter: GOLD,
  frameInner: 'rgba(197,160,89,0.45)',
  highlight: 'rgba(197,160,89,0.22)',
  bookmarked: GOLD,
  headerBg: 'rgba(250,246,238,0.82)',
  headerText: '#22201B',
  pillBg: 'rgba(255,255,255,0.72)',
  danger: '#B54A3F',
  scrim: 'rgba(20,18,14,0.45)',
};

export const darkColors = {
  background: '#0C0E10',
  paper: '#121417',
  card: '#1A1D21',
  text: '#EDE8DC',
  textMuted: '#8C877B',
  primary: '#3FBF8B',
  gold: GOLD,
  goldSoft: 'rgba(197,160,89,0.14)',
  border: '#26292E',
  frameOuter: 'rgba(197,160,89,0.75)',
  frameInner: 'rgba(197,160,89,0.3)',
  highlight: 'rgba(197,160,89,0.26)',
  bookmarked: GOLD,
  headerBg: 'rgba(18,20,23,0.82)',
  headerText: '#EDE8DC',
  pillBg: 'rgba(26,29,33,0.78)',
  danger: '#E06A5E',
  scrim: 'rgba(0,0,0,0.62)',
};

export interface ThemeColors {
  background: string;
  paper: string;
  card: string;
  text: string;
  textMuted: string;
  primary: string;
  gold: string;
  goldSoft: string;
  border: string;
  frameOuter: string;
  frameInner: string;
  highlight: string;
  bookmarked: string;
  headerBg: string;
  headerText: string;
  pillBg: string;
  danger: string;
  scrim: string;
}

interface ThemeContextValue {
  dark: boolean;
  colors: ThemeColors;
  toggle: () => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
  dark: false,
  colors: lightColors,
  toggle: () => {},
});

export function useThemeState(): ThemeContextValue {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((v) => {
        if (v !== null) setDark(v === 'true');
      })
      .catch(() => {});
  }, []);

  const toggle = () => {
    setDark((prev) => {
      const next = !prev;
      AsyncStorage.setItem(THEME_KEY, String(next)).catch(() => {});
      return next;
    });
  };

  return { dark, colors: dark ? darkColors : lightColors, toggle };
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

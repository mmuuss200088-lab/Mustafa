import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import {
  ThemeContext,
  useThemeState,
} from '@/hooks/useTheme';
import {
  FontSizeContext,
  useFontSizeState,
} from '@/hooks/useFontSize';
import {
  BookmarksContext,
  useBookmarksState,
} from '@/hooks/useBookmarks';
import {
  ReciterContext,
  useReciterState,
} from '@/hooks/useReciter';

export default function RootLayout() {
  useFrameworkReady();

  const theme = useThemeState();
  const fontSizeState = useFontSizeState();
  const bookmarksState = useBookmarksState();
  const reciterState = useReciterState();

  const [fontsLoaded, fontError] = useFonts({
    'Amiri-Regular': Amiri_400Regular,
    'Amiri-Bold': Amiri_700Bold,
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ThemeContext.Provider value={theme}>
      <FontSizeContext.Provider value={fontSizeState}>
        <BookmarksContext.Provider value={bookmarksState}>
          <ReciterContext.Provider value={reciterState}>
          <StatusBar style={theme.dark ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="+not-found" />
          </Stack>
          </ReciterContext.Provider>
        </BookmarksContext.Provider>
      </FontSizeContext.Provider>
    </ThemeContext.Provider>
  );
}

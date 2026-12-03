import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Headphones,
  List,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Square,
  Sun,
  User,
} from 'lucide-react-native';
import {
  fetchPage,
  PageData,
  Bookmark as BookmarkType,
  LAST_PAGE_KEY,
} from '@/lib/quran';
import { useTheme, GOLD } from '@/hooks/useTheme';
import { useFontSize, MIN_FONT, MAX_FONT } from '@/hooks/useFontSize';
import { useBookmarks } from '@/hooks/useBookmarks';
import { useReciter } from '@/hooks/useReciter';
import { useQuranAudio, PlaybackAyah } from '@/hooks/useQuranAudio';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import SurahIndexModal from '@/components/SurahIndexModal';
import ReciterSelector from '@/components/ReciterSelector';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const toArabicNumber = (n: number) =>
  String(n).split('').map((d) => ARABIC_DIGITS[Number(d)]).join('');

export default function ReaderScreen() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAyah, setSelectedAyah] = useState<number | null>(null);
  const [pendingAyah, setPendingAyah] = useState<{
    numberInSurah: number;
    text: string;
    surahName: string;
    globalNumber: number;
  } | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const [reciterOpen, setReciterOpen] = useState(false);

  const { colors, dark, toggle } = useTheme();
  const { fontSize, increase, decrease } = useFontSize();
  const { bookmarks, toggleBookmark } = useBookmarks();
  const { reciter, reciterId } = useReciter();
  const router = useRouter();
  const { jumpToPage } = useLocalSearchParams<{ jumpToPage?: string }>();

  useEffect(() => {
    AsyncStorage.getItem(LAST_PAGE_KEY)
      .then((v) => {
        const n = v ? parseInt(v, 10) : NaN;
        if (!isNaN(n) && n >= 1 && n <= 604) setPage(n);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const n = jumpToPage ? parseInt(String(jumpToPage), 10) : NaN;
    if (!isNaN(n) && n >= 1 && n <= 604) {
      setPage(n);
      setSelectedAyah(null);
      setPendingAyah(null);
    }
  }, [jumpToPage]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchPage(page)
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    AsyncStorage.setItem(LAST_PAGE_KEY, String(page)).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [page]);

  const isBookmarked = useCallback(
    (ayahNumberInSurah: number) =>
      bookmarks.some(
        (b) => b.page === page && b.ayahNumberInSurah === ayahNumberInSurah
      ),
    [bookmarks, page]
  );

  const pageAyahsRef = useRef<PlaybackAyah[]>([]);
  pageAyahsRef.current =
    data?.sections.flatMap((s) =>
      s.ayahs.map((a) => ({
        globalNumber: a.number,
        numberInSurah: a.numberInSurah,
      }))
    ) ?? [];

  // When surah playback exhausts a page, load the next page then continue.
  const handleAdvancePage = useCallback(
    async (nextPage: number): Promise<PlaybackAyah[] | null> => {
      try {
        const d = await fetchPage(nextPage);
        setPage(nextPage);
        return d.sections.flatMap((s) =>
          s.ayahs.map((a) => ({
            globalNumber: a.number,
            numberInSurah: a.numberInSurah,
          }))
        );
      } catch {
        return null;
      }
    },
    []
  );

  const audio = useQuranAudio({
    reciterId,
    onAdvancePage: handleAdvancePage,
    getCurrentPageAyahs: () => pageAyahsRef.current,
    currentPage: page,
  });

  const handleAyahPress = (
    numberInSurah: number,
    text: string,
    surahName: string,
    globalNumber: number
  ) => {
    setSelectedAyah(numberInSurah);
    setPendingAyah({ numberInSurah, text, surahName, globalNumber });
  };

  const saveStoppingPoint = async () => {
    if (!pendingAyah || !data) return;
    const bookmark: BookmarkType = {
      page,
      ayahNumberInSurah: pendingAyah.numberInSurah,
      surahName: pendingAyah.surahName,
      text: pendingAyah.text,
      savedAt: Date.now(),
    };
    await toggleBookmark(bookmark);
    setPendingAyah(null);
    setSelectedAyah(null);
  };

  const dismissActionBar = () => {
    setPendingAyah(null);
    setSelectedAyah(null);
  };

  const playThisAyah = () => {
    if (!pendingAyah) return;
    audio.playSingleAyah({
      globalNumber: pendingAyah.globalNumber,
      numberInSurah: pendingAyah.numberInSurah,
    });
    dismissActionBar();
  };

  const playFullSurah = (section: PageData['sections'][number]) => {
    const ayahs: PlaybackAyah[] = section.ayahs.map((a) => ({
      globalNumber: a.number,
      numberInSurah: a.numberInSurah,
    }));
    audio.playSurahFromPage(ayahs);
  };

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(604, p + 1));
  const jumpTo = (n: number) => setPage(Math.min(604, Math.max(1, n)));

  const styles = useMemo(
    () => makeStyles(colors, fontSize),
    [colors, fontSize]
  );

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={GOLD} />
        <Text style={[styles.loadingText, { color: colors.textMuted }]}>
          جاري تحميل المصحف...
        </Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.text }]}>
          {error || 'حدث خطأ غير متوقع.'}
        </Text>
        <Pressable
          style={[styles.retryButton, { borderColor: GOLD }]}
          onPress={() => setPage((p) => p)}
        >
          <Text style={[styles.retryText, { color: GOLD }]}>إعادة المحاولة</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Glassmorphic top bar */}
      <View style={[styles.topBar, { backgroundColor: colors.headerBg }]}>
        <Pressable style={styles.topBtn} onPress={() => setIndexOpen(true)}>
          <List size={20} color={colors.gold} />
        </Pressable>

        <View style={styles.topCenter}>
          <Text style={[styles.topSurah, { color: colors.text }]}>
            {data.sections.length === 1
              ? data.sections[0].surahName.replace(/^سُورَةُ\s*/, '')
              : 'المصحف الشريف'}
          </Text>
          <Text style={[styles.topMeta, { color: colors.textMuted }]}>
            صفحة {toArabicNumber(data.number)} من ٦٠٤ · الجزء{' '}
            {toArabicNumber(data.juz)}
          </Text>
        </View>

        <Pressable style={styles.topBtn} onPress={() => setReciterOpen(true)}>
          <User size={20} color={colors.gold} />
        </Pressable>
        <Pressable style={styles.topBtn} onPress={toggle}>
          {dark ? (
            <Sun size={20} color={colors.gold} />
          ) : (
            <Moon size={20} color={colors.gold} />
          )}
        </Pressable>
      </View>

      {/* Mushaf page */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.frameOuter}>
          <View style={styles.frameInner}>
            <View style={[styles.paper, { backgroundColor: colors.paper }]}>
              {/* Ornate corner marks */}
              <View style={[styles.cornerTL, { borderColor: colors.gold }]} />
              <View style={[styles.cornerTR, { borderColor: colors.gold }]} />
              <View style={[styles.cornerBL, { borderColor: colors.gold }]} />
              <View style={[styles.cornerBR, { borderColor: colors.gold }]} />

              {data.sections.map((section) => (
                <View key={section.surahNumber}>
                  {/* Ornate Surah banner */}
                  <View style={styles.surahBannerWrap}>
                    <View style={[styles.bannerLine, { backgroundColor: colors.gold }]} />
                    <View
                      style={[
                        styles.surahBanner,
                        { borderColor: colors.gold, backgroundColor: colors.goldSoft },
                      ]}
                    >
                      <Text style={[styles.bannerTitle, { color: colors.gold }]}>
                        {section.surahName}
                      </Text>
                      <Text
                        style={[styles.bannerSub, { color: colors.textMuted }]}
                      >
                        {section.revelationType} · {toArabicNumber(section.ayahCount)}{' '}
                        آية
                      </Text>
                      <Pressable
                        style={styles.playSurahBtn}
                        onPress={() => playFullSurah(section)}
                      >
                        <Play size={13} color={colors.gold} fill={colors.gold} />
                        <Text style={[styles.playSurahText, { color: colors.gold }]}>
                          تشغيل السورة كاملة
                        </Text>
                      </Pressable>
                    </View>
                    <View style={[styles.bannerLine, { backgroundColor: colors.gold }]} />
                  </View>

                  {/* Continuous Mushaf flow */}
                  <Text style={[styles.mushafText, { color: colors.text, fontSize }]}>
                    {section.ayahs.map((ayah) => {
                      const isSelected = selectedAyah === ayah.numberInSurah;
                      return (
                        <Text
                          key={ayah.number}
                          onPress={() =>
                            handleAyahPress(
                              ayah.numberInSurah,
                              ayah.text,
                              section.surahName
                            )
                          }
                          style={[
                            styles.ayahInline,
                            isSelected && { backgroundColor: colors.highlight },
                          ]}
                        >
                          {ayah.text}{' '}
                          <Text style={[styles.ayahMarker, { color: colors.gold }]}>
                            ﴿{toArabicNumber(ayah.numberInSurah)}﴾
                          </Text>{' '}
                        </Text>
                      );
                    })}
                  </Text>
                </View>
              ))}

              <Text style={[styles.pageFooter, { color: colors.gold }]}>
                ❁ صفحة {toArabicNumber(data.number)} ❁
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating action bar: play ayah / save bookmark */}
      {pendingAyah && (
        <View style={styles.actionBarWrap} pointerEvents="box-none">
          <View style={[styles.actionBar, { backgroundColor: colors.pillBg }]}>
            <Text
              style={[styles.actionBarText, { color: colors.text }]}
              numberOfLines={1}
            >
              {pendingAyah.surahName.replace(/^سُورَةُ\s*/, '')} · آية{' '}
              {toArabicNumber(pendingAyah.numberInSurah)}
            </Text>
            <View style={styles.actionBarButtons}>
              <Pressable style={styles.actionBtn} onPress={dismissActionBar}>
                <Text
                  style={[styles.actionBtnText, { color: colors.textMuted }]}
                >
                  إلغاء
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.actionBtnSecondary,
                  { borderColor: colors.gold },
                ]}
                onPress={playThisAyah}
              >
                <Headphones size={15} color={colors.gold} />
                <Text
                  style={[styles.actionBtnSecondaryText, { color: colors.gold }]}
                >
                  استماع للآية
                </Text>
              </Pressable>
              <Pressable
                style={[styles.actionBtnPrimary, { backgroundColor: GOLD }]}
                onPress={saveStoppingPoint}
              >
                <Bookmark size={16} color="#1A1A1A" fill="#1A1A1A" />
                <Text style={styles.actionBtnPrimaryText}>حفظ مكان التوقف</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Mini audio player */}
      {audio.mode && (
        <View style={styles.miniPlayerWrap} pointerEvents="box-none">
          <View style={[styles.miniPlayer, { backgroundColor: colors.pillBg }]}>
            <Pressable
              style={styles.miniBtn}
              onPress={() =>
                audio.isPlaying ? audio.pause() : audio.resume()
              }
            >
              {audio.isPlaying ? (
                <Pause size={20} color={colors.gold} />
              ) : (
                <Play size={20} color={colors.gold} fill={colors.gold} />
              )}
            </Pressable>
            <Pressable style={styles.miniBtn} onPress={audio.prevAyah}>
              <SkipBack size={17} color={colors.textMuted} />
            </Pressable>
            <Pressable style={styles.miniBtn} onPress={audio.nextAyah}>
              <SkipForward size={17} color={colors.textMuted} />
            </Pressable>
            <Pressable style={styles.miniBtn} onPress={audio.stopAll}>
              <Square size={16} color={colors.danger} />
            </Pressable>
            <View style={styles.miniInfo}>
              <Text
                style={[styles.miniTitle, { color: colors.text }]}
                numberOfLines={1}
              >
                {audio.loading
                  ? 'جاري التحميل...'
                  : audio.mode === 'surah'
                  ? 'تشغيل السورة كاملة'
                  : 'استماع للآية'}
              </Text>
              <Pressable
                onPress={() => {
                  setReciterOpen(true);
                }}
              >
                <Text
                  style={[styles.miniReciter, { color: colors.gold }]}
                  numberOfLines={1}
                >
                  {reciter.nameAr}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Bottom floating pill bar */}
      <View style={styles.pillWrap} pointerEvents="box-none">
        <View style={[styles.pill, { backgroundColor: colors.pillBg }]}>
          <Pressable
            onPress={goPrev}
            disabled={page === 1}
            style={[styles.pillBtn, page === 1 && styles.disabled]}
          >
            <ChevronRight
              size={22}
              color={page === 1 ? colors.textMuted : colors.gold}
            />
          </Pressable>

          <Pressable
            style={styles.pageCounter}
            onPress={() => jumpTo(page + 1)}
          >
            <Text style={[styles.pageCounterText, { color: colors.text }]}>
              {toArabicNumber(page)} / ٦٠٤
            </Text>
          </Pressable>

          <View style={styles.pillDividerWrap}>
            <View style={[styles.pillDivider, { backgroundColor: colors.border }]} />
          </View>

          <Pressable onPress={decrease} style={styles.pillBtn}>
            <Minus size={17} color={colors.gold} />
          </Pressable>
          <Pressable onPress={increase} style={styles.pillBtn}>
            <Plus size={17} color={colors.gold} />
          </Pressable>

          <View style={styles.pillDividerWrap}>
            <View style={[styles.pillDivider, { backgroundColor: colors.border }]} />
          </View>

          <Pressable
            onPress={() => router.push('/(tabs)/bookmarks')}
            style={styles.pillBtn}
          >
            <Bookmark size={19} color={colors.gold} />
          </Pressable>

          <Pressable
            onPress={goNext}
            disabled={page === 604}
            style={[styles.pillBtn, page === 604 && styles.disabled]}
          >
            <ChevronLeft
              size={22}
              color={page === 604 ? colors.textMuted : colors.gold}
            />
          </Pressable>
        </View>
      </View>

      <SurahIndexModal
        visible={indexOpen}
        onClose={() => setIndexOpen(false)}
        onJump={jumpTo}
      />
      <ReciterSelector
        visible={reciterOpen}
        onClose={() => setReciterOpen(false)}
      />
    </View>
  );
}

const audioBarOffset = () => 100;

const makeStyles = (
  colors: ReturnType<typeof useTheme>['colors'],
  fontSize: number
) =>
  StyleSheet.create({
    root: { flex: 1 },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      gap: 12,
    },
    loadingText: { fontFamily: 'Inter-Regular', marginTop: 8 },
    errorText: {
      fontFamily: 'Inter-Regular',
      textAlign: 'center',
      fontSize: 16,
      lineHeight: 24,
    },
    retryButton: {
      paddingHorizontal: 24,
      paddingVertical: 10,
      borderRadius: 10,
      borderWidth: 1.5,
      marginTop: 8,
    },
    retryText: { fontFamily: 'Inter-SemiBold', fontSize: 14 },

    topBar: {
      paddingTop: 52,
      paddingBottom: 12,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: 'rgba(197,160,89,0.35)',
    },
    topBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(197,160,89,0.12)',
    },
    topCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
    topSurah: { fontFamily: 'Amiri-Bold', fontSize: 20 },
    topMeta: { fontFamily: 'Inter-Regular', fontSize: 11, marginTop: 2 },

    scroll: { flex: 1 },
    scrollContent: { padding: 16, paddingBottom: 140 },
    frameOuter: {
      borderRadius: 20,
      borderWidth: 2,
      borderColor: colors.frameOuter,
      padding: 3,
    },
    frameInner: {
      borderRadius: 17,
      borderWidth: 1,
      borderColor: colors.frameInner,
      padding: 2,
    },
    paper: {
      borderRadius: 15,
      paddingVertical: 28,
      paddingHorizontal: 18,
      minHeight: 420,
    },
    cornerTL: {
      position: 'absolute',
      top: 10,
      left: 10,
      width: 18,
      height: 18,
      borderTopWidth: 2,
      borderLeftWidth: 2,
      borderTopLeftRadius: 6,
    },
    cornerTR: {
      position: 'absolute',
      top: 10,
      right: 10,
      width: 18,
      height: 18,
      borderTopWidth: 2,
      borderRightWidth: 2,
      borderTopRightRadius: 6,
    },
    cornerBL: {
      position: 'absolute',
      bottom: 10,
      left: 10,
      width: 18,
      height: 18,
      borderBottomWidth: 2,
      borderLeftWidth: 2,
      borderBottomLeftRadius: 6,
    },
    cornerBR: {
      position: 'absolute',
      bottom: 10,
      right: 10,
      width: 18,
      height: 18,
      borderBottomWidth: 2,
      borderRightWidth: 2,
      borderBottomRightRadius: 6,
    },

    surahBannerWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginVertical: 14,
    },
    bannerLine: { flex: 1, height: 1, opacity: 0.5 },
    surahBanner: {
      borderWidth: 1.5,
      borderRadius: 10,
      paddingHorizontal: 18,
      paddingVertical: 8,
      alignItems: 'center',
    },
    bannerTitle: { fontFamily: 'Amiri-Bold', fontSize: 22 },
    bannerSub: { fontFamily: 'Inter-Regular', fontSize: 11, marginTop: 2 },
    playSurahBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 6,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: 'rgba(197,160,89,0.45)',
      backgroundColor: 'rgba(197,160,89,0.08)',
    },
    playSurahText: { fontFamily: 'Inter-SemiBold', fontSize: 11 },
    playingAyah: { color: GOLD },

    mushafText: {
      fontFamily: 'Amiri-Regular',
      lineHeight: fontSize * 2,
      textAlign: 'right',
      writingDirection: 'rtl' as const,
      textAlignVertical: 'top',
    },
    ayahInline: { fontFamily: 'Amiri-Regular' },
    ayahMarker: { fontFamily: 'Amiri-Bold', fontSize: fontSize * 0.72 },

    pageFooter: {
      fontFamily: 'Amiri-Bold',
      textAlign: 'center',
      marginTop: 24,
      fontSize: 14,
      opacity: 0.8,
    },

    actionBarWrap: {
      position: 'absolute',
      bottom: audioBarOffset(),
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    actionBar: {
      borderRadius: 18,
      paddingHorizontal: 16,
      paddingVertical: 12,
      width: '88%',
      maxWidth: 420,
      shadowColor: '#000',
      shadowOpacity: 0.18,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
      borderWidth: 1,
      borderColor: 'rgba(197,160,89,0.4)',
      gap: 10,
    },
    actionBarText: { fontFamily: 'Amiri-Bold', fontSize: 17, textAlign: 'center' },
    actionBarButtons: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
    actionBtn: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: 'rgba(128,128,128,0.14)',
    },
    actionBtnText: { fontFamily: 'Inter-SemiBold', fontSize: 13 },
    actionBtnSecondary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1.2,
      backgroundColor: 'rgba(197,160,89,0.08)',
    },
    actionBtnSecondaryText: { fontFamily: 'Inter-SemiBold', fontSize: 13 },
    actionBtnPrimary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
    },
    actionBtnPrimaryText: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 13,
      color: '#1A1A1A',
    },

    pillWrap: {
      position: 'absolute',
      bottom: audioBarOffset(),
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    miniPlayerWrap: {
      position: 'absolute',
      bottom: 24,
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    miniPlayer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 24,
      paddingLeft: 10,
      paddingRight: 14,
      paddingVertical: 8,
      gap: 4,
      width: '88%',
      maxWidth: 420,
      shadowColor: '#000',
      shadowOpacity: 0.18,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 5 },
      elevation: 7,
      borderWidth: 1,
      borderColor: 'rgba(197,160,89,0.4)',
    },
    miniBtn: { padding: 7, borderRadius: 18 },
    miniInfo: {
      flex: 1,
      alignItems: 'flex-end',
      marginLeft: 6,
    },
    miniTitle: { fontFamily: 'Inter-SemiBold', fontSize: 12 },
    miniReciter: { fontFamily: 'Amiri-Bold', fontSize: 14, marginTop: 2 },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 28,
      paddingHorizontal: 8,
      paddingVertical: 6,
      gap: 2,
      shadowColor: '#000',
      shadowOpacity: 0.16,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 5 },
      elevation: 7,
      borderWidth: 1,
      borderColor: 'rgba(197,160,89,0.35)',
    },
    pillBtn: { padding: 10, borderRadius: 20 },
    disabled: { opacity: 0.3 },
    pageCounter: { paddingHorizontal: 8 },
    pageCounterText: { fontFamily: 'Amiri-Bold', fontSize: 15 },
    pillDividerWrap: { paddingHorizontal: 4 },
    pillDivider: { width: 1, height: 22, opacity: 0.6 },
  });

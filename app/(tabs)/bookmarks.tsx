import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bookmark as BookmarkIcon, Trash2 } from 'lucide-react-native';
import { useBookmarks } from '@/hooks/useBookmarks';
import { useTheme } from '@/hooks/useTheme';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const toArabicNumber = (n: number) =>
  String(n).split('').map((d) => ARABIC_DIGITS[Number(d)]).join('');

export default function BookmarksScreen() {
  const { bookmarks, removeBookmark } = useBookmarks();
  const { colors } = useTheme();
  const router = useRouter();

  const openBookmark = (pageNumber: number) => {
    router.push({
      pathname: '/(tabs)/index',
      params: { jumpToPage: String(pageNumber) },
    });
  };

  const styles = makeStyles(colors);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: 'rgba(197,160,89,0.35)' }]}>
        <Text style={[styles.headerTitle, { color: colors.gold }]}>
          المحفوظات
        </Text>
        <Text style={[styles.headerCount, { color: colors.textMuted }]}>
          {bookmarks.length > 0
            ? `${toArabicNumber(bookmarks.length)} آية محفوظة`
            : 'لا شيء بعد'}
        </Text>
      </View>

      {bookmarks.length === 0 ? (
        <View style={styles.empty}>
          <View
            style={[
              styles.emptyIconWrap,
              { borderColor: colors.gold, backgroundColor: colors.goldSoft },
            ]}
          >
            <BookmarkIcon size={28} color={colors.gold} />
          </View>
          <Text style={[styles.emptyText, { color: colors.text }]}>
            لا توجد محفوظات بعد
          </Text>
          <Text style={[styles.emptySub, { color: colors.textMuted }]}>
            اضغط على أي آية في المصحف ثم اختر «حفظ مكان التوقف»
            ليظهر هنا.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {bookmarks.map((b, i) => (
            <View
              key={`${b.page}-${b.ayahNumberInSurah}-${i}`}
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.goldSoft },
              ]}
            >
              <Pressable
                style={styles.cardBody}
                onPress={() => openBookmark(b.page)}
              >
                <View style={styles.cardTopRow}>
                  <View style={styles.surahBadge}>
                    <Text style={[styles.surahName, { color: colors.gold }]}>
                      {b.surahName.replace(/^سُورَةُ\s*/, '')}
                    </Text>
                  </View>
                  <Text style={[styles.pageInfo, { color: colors.textMuted }]}>
                    آية {toArabicNumber(b.ayahNumberInSurah)} · صفحة{' '}
                    {toArabicNumber(b.page)}
                  </Text>
                </View>
                <Text
                  style={[styles.ayahText, { color: colors.text }]}
                  numberOfLines={3}
                >
                  {b.text}
                </Text>
              </Pressable>
              <Pressable
                style={styles.deleteBtn}
                onPress={() => removeBookmark(b)}
              >
                <Trash2 size={17} color={colors.danger} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    root: { flex: 1 },
    header: {
      paddingTop: 52,
      paddingBottom: 14,
      paddingHorizontal: 20,
      alignItems: 'center',
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    headerTitle: { fontFamily: 'Amiri-Bold', fontSize: 26 },
    headerCount: {
      fontFamily: 'Inter-Regular',
      fontSize: 12,
      marginTop: 2,
    },
    empty: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
      gap: 10,
    },
    emptyIconWrap: {
      width: 64,
      height: 64,
      borderRadius: 32,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 6,
    },
    emptyText: { fontFamily: 'Amiri-Bold', fontSize: 20 },
    emptySub: {
      fontFamily: 'Inter-Regular',
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 21,
      maxWidth: 280,
    },
    list: { padding: 16, gap: 12, paddingBottom: 40 },
    card: {
      borderRadius: 16,
      borderWidth: 1,
      flexDirection: 'row',
      alignItems: 'stretch',
      overflow: 'hidden',
    },
    cardBody: { flex: 1, padding: 14, gap: 8 },
    cardTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    surahBadge: {
      backgroundColor: colors.goldSoft,
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 8,
    },
    surahName: { fontFamily: 'Amiri-Bold', fontSize: 15 },
    pageInfo: { fontFamily: 'Inter-Regular', fontSize: 11 },
    ayahText: {
      fontFamily: 'Amiri-Regular',
      fontSize: 17,
      lineHeight: 30,
      textAlign: 'right',
      writingDirection: 'rtl' as const,
    },
    deleteBtn: {
      justifyContent: 'center',
      paddingHorizontal: 16,
      alignItems: 'center',
    },
  });

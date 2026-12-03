import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Search, X } from 'lucide-react-native';
import { JUZS, SURAHS } from '@/lib/quran';
import { useTheme } from '@/hooks/useTheme';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const toArabicNumber = (n: number) =>
  String(n).split('').map((d) => ARABIC_DIGITS[Number(d)]).join('');

interface Props {
  visible: boolean;
  onClose: () => void;
  onJump: (page: number) => void;
}

export default function SurahIndexModal({ visible, onClose, onJump }: Props) {
  const { colors, dark } = useTheme();
  const [tab, setTab] = useState<'surahs' | 'juzs'>('surahs');
  const [query, setQuery] = useState('');

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        s.en.toLowerCase().includes(q) ||
        s.name.includes(query.trim()) ||
        String(s.n) === q
    );
  }, [query]);

  const filteredJuzs = useMemo(() => {
    const q = query.trim();
    if (!q) return JUZS;
    return JUZS.filter((j) => String(j.n) === q || toArabicNumber(j.n).includes(q));
  }, [query]);

  const styles = makeStyles(colors, dark);

  const jump = (page: number) => {
    onJump(page);
    onClose();
    setQuery('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropTouch} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle}>
            <View style={styles.handleBar} />
          </View>

          <View style={styles.headerRow}>
            <Text style={styles.title}>فهرس القرآن</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={colors.text} />
            </Pressable>
          </View>

          <View style={styles.searchWrap}>
            <Search size={16} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder={tab === 'surahs' ? 'ابحث عن سورة...' : 'ابحث عن جزء...'}
              placeholderTextColor={colors.textMuted}
              value={query}
              onChangeText={setQuery}
            />
          </View>

          <View style={styles.tabs}>
            <Pressable
              style={[styles.tab, tab === 'surahs' && styles.tabActive]}
              onPress={() => setTab('surahs')}
            >
              <Text
                style={[
                  styles.tabText,
                  tab === 'surahs' && styles.tabTextActive,
                ]}
              >
                السور (١١٤)
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tab, tab === 'juzs' && styles.tabActive]}
              onPress={() => setTab('juzs')}
            >
              <Text
                style={[
                  styles.tabText,
                  tab === 'juzs' && styles.tabTextActive,
                ]}
              >
                الأجزاء (٣٠)
              </Text>
            </Pressable>
          </View>

          <FlatList
            data={tab === 'surahs' ? filteredSurahs : filteredJuzs}
            keyExtractor={(item: any) => String(item.n)}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              if (tab === 'surahs') {
                const s = item as (typeof SURAHS)[number];
                return (
                  <Pressable
                    style={styles.row}
                    onPress={() => jump(s.firstPage)}
                  >
                    <View style={styles.rowNumWrap}>
                      <Text style={styles.rowNum}>{toArabicNumber(s.n)}</Text>
                    </View>
                    <View style={styles.rowBody}>
                      <Text style={styles.rowTitle}>{s.name}</Text>
                      <Text style={styles.rowSub}>
                        {s.type === 'Meccan' ? 'مكية' : 'مدنية'} ·{' '}
                        {toArabicNumber(s.count)} آية · صفحة{' '}
                        {toArabicNumber(s.firstPage)}
                      </Text>
                    </View>
                  </Pressable>
                );
              }
              const j = item as (typeof JUZS)[number];
              return (
                <Pressable
                  style={styles.row}
                  onPress={() => jump(j.firstPage)}
                >
                  <View style={styles.rowNumWrap}>
                    <Text style={styles.rowNum}>{toArabicNumber(j.n)}</Text>
                  </View>
                  <View style={styles.rowBody}>
                    <Text style={styles.rowTitle}>
                      الجزء {toArabicNumber(j.n)}
                    </Text>
                    <Text style={styles.rowSub}>
                      صفحة {toArabicNumber(j.firstPage)}
                    </Text>
                  </View>
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors'], dark: boolean) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.scrim,
      justifyContent: 'flex-end',
    },
    backdropTouch: { flex: 1 },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      height: '82%',
      overflow: 'hidden',
    },
    handle: { alignItems: 'center', paddingTop: 10 },
    handleBar: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 8,
    },
    title: { fontFamily: 'Amiri-Bold', fontSize: 22, color: colors.text },
    closeBtn: { padding: 8, borderRadius: 20 },
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginHorizontal: 20,
      paddingHorizontal: 12,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      fontFamily: 'Inter-Regular',
      fontSize: 14,
      color: colors.text,
      textAlign: 'right',
    },
    tabs: {
      flexDirection: 'row',
      gap: 8,
      paddingHorizontal: 20,
      paddingVertical: 12,
    },
    tab: {
      flex: 1,
      height: 38,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    tabActive: {
      backgroundColor: colors.goldSoft,
      borderColor: colors.gold,
    },
    tabText: { fontFamily: 'Inter-SemiBold', fontSize: 13, color: colors.textMuted },
    tabTextActive: { color: colors.gold },
    listContent: { paddingHorizontal: 20, paddingBottom: 40, gap: 4 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 10,
      paddingHorizontal: 8,
      borderRadius: 12,
    },
    rowNumWrap: {
      width: 38,
      height: 38,
      borderRadius: 19,
      borderWidth: 1.5,
      borderColor: colors.gold,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.goldSoft,
    },
    rowNum: { fontFamily: 'Amiri-Bold', fontSize: 15, color: colors.gold },
    rowBody: { flex: 1 },
    rowTitle: { fontFamily: 'Amiri-Bold', fontSize: 17, color: colors.text },
    rowSub: { fontFamily: 'Inter-Regular', fontSize: 11, color: colors.textMuted, marginTop: 2 },
  });

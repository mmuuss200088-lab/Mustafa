import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Moon, Sun, Type } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useFontSize, MIN_FONT, MAX_FONT } from '@/hooks/useFontSize';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const toArabicNumber = (n: number) =>
  String(n).split('').map((d) => ARABIC_DIGITS[Number(d)]).join('');

export default function SettingsScreen() {
  const { colors, dark, toggle } = useTheme();
  const { fontSize, increase, decrease } = useFontSize();

  const styles = makeStyles(colors, fontSize);

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.header, { borderBottomColor: 'rgba(197,160,89,0.35)' }]}>
        <Text style={[styles.headerTitle, { color: colors.gold }]}>
          الإعدادات
        </Text>
      </View>

      {/* Appearance */}
      <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
        المظهر
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            {dark ? (
              <Moon size={20} color={colors.gold} />
            ) : (
              <Sun size={20} color={colors.gold} />
            )}
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              الوضع الليلي
            </Text>
          </View>
          <Switch
            value={dark}
            onValueChange={toggle}
            trackColor={{ false: colors.border, true: colors.gold }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Font size */}
      <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
        حجم الخط
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Type size={20} color={colors.gold} />
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              حجم نص المصحف
            </Text>
          </View>
          <View style={styles.fontControls}>
            <Pressable
              onPress={decrease}
              disabled={fontSize <= MIN_FONT}
              style={[
                styles.fontBtn,
                { borderColor: colors.gold, backgroundColor: colors.goldSoft },
                fontSize <= MIN_FONT && styles.disabled,
              ]}
            >
              <Text style={[styles.fontBtnText, { color: colors.gold }]}>−</Text>
            </Pressable>
            <Text style={[styles.fontSizeLabel, { color: colors.text }]}>
              {toArabicNumber(fontSize)}
            </Text>
            <Pressable
              onPress={increase}
              disabled={fontSize >= MAX_FONT}
              style={[
                styles.fontBtn,
                { borderColor: colors.gold, backgroundColor: colors.goldSoft },
                fontSize >= MAX_FONT && styles.disabled,
              ]}
            >
              <Text style={[styles.fontBtnText, { color: colors.gold }]}>+</Text>
            </Pressable>
          </View>
        </View>

        {/* Live preview in a mini mushaf frame */}
        <View
          style={[
            styles.previewFrame,
            { borderColor: colors.frameOuter, backgroundColor: colors.paper },
          ]}
        >
          <Text style={[styles.previewText, { color: colors.text, fontSize }]}>
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ{' '}
            <Text style={{ color: colors.gold }}>﴿١﴾</Text>
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const makeStyles = (
  colors: ReturnType<typeof useTheme>['colors'],
  fontSize: number
) =>
  StyleSheet.create({
    root: { flex: 1 },
    content: { paddingBottom: 40 },
    header: {
      paddingTop: 52,
      paddingBottom: 14,
      paddingHorizontal: 20,
      alignItems: 'center',
      borderBottomWidth: StyleSheet.hairlineWidth,
      marginBottom: 16,
    },
    headerTitle: { fontFamily: 'Amiri-Bold', fontSize: 26 },
    sectionTitle: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 12,
      paddingHorizontal: 20,
      marginBottom: 8,
      marginTop: 8,
      letterSpacing: 0.3,
    },
    card: {
      borderRadius: 16,
      borderWidth: 1,
      marginHorizontal: 16,
      marginBottom: 8,
      padding: 16,
      gap: 14,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    rowLabel: { fontFamily: 'Inter-SemiBold', fontSize: 15 },
    fontControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    fontBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    fontBtnText: { fontSize: 20, fontFamily: 'Inter-SemiBold' },
    fontSizeLabel: {
      fontFamily: 'Amiri-Bold',
      fontSize: 17,
      minWidth: 30,
      textAlign: 'center',
    },
    disabled: { opacity: 0.35 },
    previewFrame: {
      borderRadius: 12,
      borderWidth: 2,
      padding: 16,
      alignItems: 'center',
    },
    previewText: {
      fontFamily: 'Amiri-Regular',
      textAlign: 'center',
      lineHeight: fontSize * 1.9,
      writingDirection: 'rtl' as const,
    },
  });

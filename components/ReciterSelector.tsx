import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { RECITERS } from '@/lib/audio';
import { useTheme } from '@/hooks/useTheme';
import { useReciter } from '@/hooks/useReciter';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function ReciterSelector({ visible, onClose }: Props) {
  const { colors } = useTheme();
  const { reciter, setReciter } = useReciter();

  const pick = (id: string) => {
    const found = RECITERS.find((r) => r.id === id);
    if (found) {
      setReciter(found);
      onClose();
    }
  };

  const styles = makeStyles(colors);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropTouch} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>اختيار القارئ</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={colors.text} />
            </Pressable>
          </View>

          {RECITERS.map((r) => {
            const active = r.id === reciter.id;
            return (
              <Pressable
                key={r.id}
                style={[styles.row, active && { backgroundColor: colors.goldSoft }]}
                onPress={() => pick(r.id)}
              >
                <View style={styles.rowText}>
                  <Text style={[styles.nameAr, { color: colors.text }]}>
                    {r.nameAr}
                  </Text>
                  <Text style={[styles.nameEn, { color: colors.textMuted }]}>
                    {r.nameEn}
                  </Text>
                </View>
                {active && <Check size={20} color={colors.gold} />}
              </Pressable>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.scrim,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    backdropTouch: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    sheet: {
      backgroundColor: colors.card,
      borderRadius: 20,
      width: '100%',
      maxWidth: 420,
      padding: 20,
      gap: 6,
      borderWidth: 1,
      borderColor: colors.goldSoft,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    title: { fontFamily: 'Amiri-Bold', fontSize: 22, color: colors.gold },
    closeBtn: { padding: 6, borderRadius: 16 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
    },
    rowText: { flex: 1 },
    nameAr: { fontFamily: 'Amiri-Bold', fontSize: 17 },
    nameEn: { fontFamily: 'Inter-Regular', fontSize: 12, marginTop: 2 },
  });

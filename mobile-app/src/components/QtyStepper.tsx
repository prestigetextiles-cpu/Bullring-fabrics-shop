import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '@/lib/theme';

type Props = { value: number; onChange: (n: number) => void; min?: number; max?: number; unit?: string; disabled?: boolean; compact?: boolean };

export function QtyStepper({ value, onChange, min = 1, max = 99, unit, disabled, compact }: Props) {
  const h = compact ? 36 : 48;
  return (
    <View style={[s.wrap, { height: h }]} accessibilityRole="adjustable" accessibilityValue={{ now: value, min, max, text: `${value}${unit ? ' ' + unit : ''}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'increment') onChange(Math.min(max, value + 1));
        if (e.nativeEvent.actionName === 'decrement') onChange(Math.max(min, value - 1));
      }}>
      <Pressable hitSlop={8} disabled={disabled || value <= min} onPress={() => onChange(value - 1)} style={[s.btn, { width: h }]} accessibilityLabel="Decrease">
        <Ionicons name={value <= 1 && min === 0 ? 'trash-outline' : 'remove'} size={compact ? 16 : 20} color={value <= min ? colors.line : colors.ink} />
      </Pressable>
      <Text style={[s.val, compact && { fontSize: 14, minWidth: 48 }]}>
        {value}
        {unit ? <Text style={s.unit}> {unit}</Text> : null}
      </Text>
      <Pressable hitSlop={8} disabled={disabled || value >= max} onPress={() => onChange(value + 1)} style={[s.btn, { width: h }]} accessibilityLabel="Increase">
        <Ionicons name="add" size={compact ? 16 : 20} color={value >= max ? colors.line : colors.ink} />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.pill, backgroundColor: colors.surface, alignSelf: 'flex-start' },
  btn: { height: '100%', alignItems: 'center', justifyContent: 'center' },
  val: { fontFamily: fonts.bodySemi, fontSize: 16, color: colors.ink, minWidth: 64, textAlign: 'center' },
  unit: { fontFamily: fonts.body, color: colors.muted, fontSize: 13 },
});

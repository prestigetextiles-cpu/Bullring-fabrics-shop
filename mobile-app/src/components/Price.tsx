import { StyleSheet, Text, View } from 'react-native';
import { formatMoney, isOnSale } from '@/lib/format';
import type { Money } from '@/lib/shopify';
import { colors, fonts } from '@/lib/theme';

export function Price({ price, compareAt, size = 15, suffix }: { price: Money; compareAt?: Money | null; size?: number; suffix?: string }) {
  const sale = isOnSale(price, compareAt);
  return (
    <View style={s.row}>
      <Text style={[s.price, { fontSize: size, color: sale ? colors.sale : colors.ink }]}>{formatMoney(price)}</Text>
      {suffix ? <Text style={[s.suffix, { fontSize: size * 0.8 }]}>{suffix}</Text> : null}
      {sale ? <Text style={[s.was, { fontSize: size * 0.85 }]}>{formatMoney(compareAt)}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 },
  price: { fontFamily: fonts.bodySemi },
  suffix: { fontFamily: fonts.body, color: colors.muted },
  was: { fontFamily: fonts.body, color: colors.muted, textDecorationLine: 'line-through' },
});

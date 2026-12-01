import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { imgUrl } from '@/components/ProductCard';
import { QtyStepper } from '@/components/QtyStepper';
import { Empty, Loading } from '@/components/States';
import { Txt } from '@/components/Txt';
import { useCart } from '@/lib/cart';
import { formatMoney } from '@/lib/format';
import { colors, radius, space } from '@/lib/theme';

export default function CartScreen() {
  const { cart, loading, busy, update, remove, refresh } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);

  if (loading) return <Loading />;
  const lines = cart?.lines.nodes ?? [];
  if (!lines.length) {
    return <Empty title="Your basket is empty" body="Fabrics you add will appear here." action={<Button title="Start shopping" onPress={() => router.push('/shop')} />} />;
  }

  const safely = (fn: () => Promise<void>) => fn().catch((e) => Alert.alert('Basket not updated', e instanceof Error ? e.message : 'Please try again.'));

  const checkout = async () => {
    if (!cart) return;
    setCheckingOut(true);
    try {
      await WebBrowser.openBrowserAsync(cart.checkoutUrl, { controlsColor: colors.accent, toolbarColor: colors.ground });
    } finally {
      setCheckingOut(false);
      // If the order was placed the cart is gone; refresh picks that up.
      refresh();
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.ground }}>
      <FlatList
        data={lines}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ padding: space.lg, gap: space.lg }}
        renderItem={({ item }) => {
          const m = item.merchandise;
          return (
            <View style={s.line}>
              <Link href={{ pathname: '/product/[handle]', params: { handle: m.product.handle } }} asChild>
                <Pressable accessibilityRole="link" accessibilityLabel={m.product.title}>
                  <View style={s.thumb}>{m.image ? <Image source={{ uri: imgUrl(m.image.url, 240) }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}</View>
                </Pressable>
              </Link>
              <View style={{ flex: 1, gap: 4 }}>
                <Txt v="h3" numberOfLines={2}>{m.product.title}</Txt>
                {m.title !== 'Default Title' && m.title !== 'Default' ? <Txt v="small">{m.title.split(':')[0]}</Txt> : null}
                <Txt v="small">{formatMoney(m.price)} per metre</Txt>
                <View style={s.lineFoot}>
                  <QtyStepper compact value={item.quantity} min={0} unit="m" disabled={busy} onChange={(n) => safely(() => update(item.id, n))} />
                  <Txt v="label">{formatMoney(item.cost.totalAmount)}</Txt>
                </View>
              </View>
              <Pressable onPress={() => safely(() => remove(item.id))} hitSlop={10} accessibilityLabel={`Remove ${m.product.title}`} disabled={busy}>
                <Ionicons name="close" size={20} color={colors.muted} />
              </Pressable>
            </View>
          );
        }}
        ListFooterComponent={
          <Txt v="small" style={{ marginTop: space.sm }}>
            Multiple metres of the same fabric are cut as one continuous length. Shipping is calculated at checkout.
          </Txt>
        }
      />
      <View style={s.footer}>
        <View style={s.totalRow}>
          <Txt v="h3">Subtotal</Txt>
          <Txt v="h2">{formatMoney(cart?.cost.subtotalAmount)}</Txt>
        </View>
        <Button title="Checkout securely" onPress={checkout} loading={checkingOut} disabled={busy} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  line: { flexDirection: 'row', gap: space.md, backgroundColor: colors.surface, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line },
  thumb: { width: 84, height: 96, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.sand },
  lineFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sm },
  footer: { padding: space.lg, gap: space.md, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});

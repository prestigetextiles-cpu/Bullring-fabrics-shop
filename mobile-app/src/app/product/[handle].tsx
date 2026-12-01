import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Price } from '@/components/Price';
import { imgUrl } from '@/components/ProductCard';
import { QtyStepper } from '@/components/QtyStepper';
import { Empty, ErrorState, Loading } from '@/components/States';
import { Txt } from '@/components/Txt';
import { useCart } from '@/lib/cart';
import { STORE_URL } from '@/lib/config';
import { cleanOptionValue, formatMoney } from '@/lib/format';
import { getProduct, type Image as Img, type Variant } from '@/lib/shopify';
import { colors, fonts, radius, space } from '@/lib/theme';
import { useAsync } from '@/lib/useAsync';

export default function ProductScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const { data: product, error, loading, reload } = useAsync(() => getProduct(handle), handle);
  const { add, busy } = useCart();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [selected, setSelected] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [imgIndex, setImgIndex] = useState(0);
  const [added, setAdded] = useState(false);
  const gallery = useRef<FlatList<Img>>(null);

  // Default to the first in-stock variant; the shopper's picks override it.
  const defaults = useMemo(() => {
    const v = product?.variants.nodes.find((x) => x.availableForSale) ?? product?.variants.nodes[0];
    return v ? Object.fromEntries(v.selectedOptions.map((o) => [o.name, o.value])) : {};
  }, [product]);
  const choice = useMemo(() => ({ ...defaults, ...selected }), [defaults, selected]);
  const findVariant = (want: Record<string, string>): Variant | undefined =>
    product?.variants.nodes.find((v) => v.selectedOptions.every((o) => want[o.name] === o.value));
  const variant = findVariant(choice);

  const images = useMemo(() => {
    if (!product) return [];
    const list = product.images.nodes.length ? product.images.nodes : product.featuredImage ? [product.featuredImage] : [];
    return list;
  }, [product]);

  if (loading && !product) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!product) return <Empty title="Fabric not found" body="It may have sold out or been removed." />;

  const realOptions = product.options.filter((o) => !(o.optionValues.length === 1 && /^(Default( Title)?)$/i.test(o.optionValues[0].name)));
  const isAvailable = (name: string, value: string) => {
    const want = { ...choice, [name]: value };
    return product.variants.nodes.some((v) => v.availableForSale && v.selectedOptions.every((o) => want[o.name] === o.value));
  };

  const price = variant?.price ?? product.priceRange.minVariantPrice;
  const canBuy = !!variant?.availableForSale;
  const total = { amount: String(Number(price.amount) * qty), currencyCode: price.currencyCode };

  const pick = (name: string, value: string) => {
    setSelected((p) => ({ ...p, [name]: value }));
    // Jump the gallery to the chosen colour's photo.
    const v = findVariant({ ...choice, [name]: value });
    const i = v?.image ? images.findIndex((im) => im.url.split('?')[0] === v.image!.url.split('?')[0]) : -1;
    if (i >= 0 && i !== imgIndex) {
      setImgIndex(i);
      gallery.current?.scrollToIndex({ index: i, animated: true });
    }
  };

  const onAdd = async () => {
    if (!variant) return;
    try {
      await add(variant.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 4000);
    } catch (e) {
      Alert.alert('Couldn’t add to basket', e instanceof Error ? e.message : 'Please try again.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.ground }}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Pressable hitSlop={10} accessibilityLabel="Share" onPress={() => Share.share({ message: `${product.title} — ${STORE_URL}/products/${product.handle}` })}>
              <Ionicons name="share-outline" size={22} color={colors.ink} />
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxl }}>
        <FlatList
          ref={gallery}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(im, i) => im.url + i}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onMomentumScrollEnd={(e) => setImgIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <Image source={{ uri: imgUrl(item.url, 1000) }} style={{ width, height: width, backgroundColor: colors.sand }} contentFit="cover" transition={200} accessibilityLabel={item.altText ?? product.title} />
          )}
        />
        {images.length > 8 ? (
          <Txt v="small" style={{ textAlign: 'center', marginTop: space.md }}>{imgIndex + 1} / {images.length}</Txt>
        ) : images.length > 1 ? (
          <View style={s.dots}>
            {images.map((_, i) => <View key={i} style={[s.dot, i === imgIndex && s.dotOn]} />)}
          </View>
        ) : null}

        <View style={s.body}>
          <Txt v="h1">{product.title}</Txt>
          <View style={{ marginTop: space.sm }}>
            <Price price={price} compareAt={variant?.compareAtPrice} size={20} suffix="per metre" />
          </View>

          {realOptions.map((opt) => (
            <View key={opt.name} style={{ marginTop: space.xl }}>
              <Txt v="label" style={{ marginBottom: space.sm }}>
                {opt.name}: <Txt v="label" style={{ fontFamily: fonts.body, color: colors.muted }}>{cleanOptionValue(choice[opt.name] ?? '')}</Txt>
              </Txt>
              <View style={s.optWrap}>
                {opt.optionValues.map(({ name }) => {
                  const on = choice[opt.name] === name;
                  const ok = isAvailable(opt.name, name);
                  return (
                    <Pressable
                      key={name}
                      onPress={() => pick(opt.name, name)}
                      style={[s.opt, on && s.optOn, !ok && s.optOff]}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on, disabled: !ok }}
                      accessibilityLabel={`${cleanOptionValue(name)}${ok ? '' : ', sold out'}`}
                    >
                      <Txt v="label" style={[{ fontSize: 13, color: on ? '#fff' : colors.ink }, !ok && { textDecorationLine: 'line-through', color: on ? '#fff' : colors.muted }]}>
                        {cleanOptionValue(name)}
                      </Txt>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          <View style={{ marginTop: space.xl }}>
            <Txt v="label" style={{ marginBottom: space.sm }}>Length</Txt>
            <View style={s.qtyRow}>
              <QtyStepper value={qty} onChange={setQty} unit={qty === 1 ? 'metre' : 'metres'} max={100} />
              <Txt v="small">= {formatMoney(total)}</Txt>
            </View>
            <Txt v="small" style={{ marginTop: space.sm }}>Cut as one continuous length.</Txt>
          </View>

          {product.description ? (
            <View style={{ marginTop: space.xxl }}>
              <Txt v="eyebrow" style={{ marginBottom: space.sm }}>About this fabric</Txt>
              <Txt v="body" style={{ color: colors.muted }}>{product.description}</Txt>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[s.buyBar, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        {added ? (
          <Button title="Added ✓  View basket" kind="ink" onPress={() => router.push('/cart')} style={{ flex: 1 }} />
        ) : (
          <Button
            title={!variant ? 'Choose an option' : canBuy ? `Add to basket · ${formatMoney(total)}` : 'Sold out'}
            onPress={onAdd}
            disabled={!canBuy}
            loading={busy}
            style={{ flex: 1 }}
          />
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: space.md },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.ink, width: 18 },
  body: { padding: space.lg },
  optWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  opt: { paddingHorizontal: space.md + 2, paddingVertical: space.sm + 1, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface },
  optOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  optOff: { opacity: 0.6 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  buyBar: { paddingHorizontal: space.lg, paddingTop: space.md, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line, flexDirection: 'row' },
});

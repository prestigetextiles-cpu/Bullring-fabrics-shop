import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { isOnSale } from '@/lib/format';
import type { ProductCard as P } from '@/lib/shopify';
import { colors, fonts, radius } from '@/lib/theme';
import { Price } from './Price';

export function ProductCard({ product, width }: { product: P; width: number }) {
  const price = product.priceRange.minVariantPrice;
  const compareAt = product.compareAtPriceRange.minVariantPrice;
  const sale = isOnSale(price, compareAt);
  return (
    <View style={{ width }}>
    <Link href={{ pathname: '/product/[handle]', params: { handle: product.handle } }} asChild>
      <Pressable style={{ width }} accessibilityRole="link" accessibilityLabel={product.title}>
        <View style={[s.imgWrap, { height: width * 1.15 }]}>
          {product.featuredImage ? (
            <Image source={{ uri: imgUrl(product.featuredImage.url, 600) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessibilityIgnoresInvertColors />
          ) : null}
          {sale ? <Text style={[s.badge, { backgroundColor: colors.sale }]}>Sale</Text> : null}
          {!product.availableForSale ? <Text style={[s.badge, { backgroundColor: colors.muted }]}>Sold out</Text> : null}
        </View>
        <Text style={s.title} numberOfLines={2}>{product.title}</Text>
        <Price price={price} compareAt={compareAt} size={14} suffix="/m" />
      </Pressable>
    </Link>
    </View>
  );
}

export function imgUrl(url: string, w: number) {
  return url + (url.includes('?') ? '&' : '?') + `width=${w}`;
}

const s = StyleSheet.create({
  imgWrap: { borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.sand, marginBottom: 8 },
  badge: { position: 'absolute', top: 8, left: 8, color: '#fff', fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, overflow: 'hidden' },
  title: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 19, color: colors.ink, marginBottom: 4 },
});

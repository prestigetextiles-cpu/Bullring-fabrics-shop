import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { ProductCard, imgUrl } from '@/components/ProductCard';
import { ErrorState, Loading } from '@/components/States';
import { Txt } from '@/components/Txt';
import { STORE_URL } from '@/lib/config';
import { getCollections, getCollectionProducts, getProducts } from '@/lib/shopify';
import { colors, radius, space } from '@/lib/theme';
import { useAsync } from '@/lib/useAsync';

// Collection to feature on the home screen when it exists (falls back to best sellers).
const FEATURED_HANDLE = 'black-friday';

export default function Home() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { data, error, loading, reload } = useAsync(async () => {
    const [collections, featured, newest] = await Promise.all([
      getCollections(30),
      getCollectionProducts(FEATURED_HANDLE, 'BEST_SELLING', null, 10).catch(() => null),
      getProducts('CREATED', 10),
    ]);
    const best = featured?.products.nodes.length ? null : await getProducts('BEST_SELLING', 10);
    return { collections: collections.filter((c) => c.image), featured, best, newest };
  }, 'home');

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  const cardW = Math.min(180, (width - space.lg * 2) / 2.3);
  const featuredProducts = data.featured?.products.nodes.length ? data.featured.products.nodes : data.best ?? [];

  return (
    <ScrollView
      style={{ backgroundColor: colors.ground }}
      contentContainerStyle={{ paddingTop: insets.top + space.md, paddingBottom: space.xxl }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.accent} />}
    >
      <View style={s.pad}>
        <Txt v="eyebrow">Bull Ring Fabrics · Birmingham</Txt>
        <Txt v="display" style={{ marginTop: space.sm }}>Fabric by the metre, cut to order.</Txt>
        <Txt v="small" style={{ marginTop: space.md, fontSize: 16, lineHeight: 23 }}>
          Dressmaking, crafts and upholstery fabrics, sent in one continuous length.
        </Txt>
        <View style={s.heroBtns}>
          <Button title="Shop fabrics" onPress={() => router.push('/shop')} style={{ flex: 1 }} />
          <Button title="Search" kind="line" onPress={() => router.push('/search')} style={{ flex: 1 }} />
        </View>
      </View>

      {featuredProducts.length ? (
        <Section
          eyebrow={data.featured ? 'On now' : 'Customer favourites'}
          title={data.featured?.title ?? 'Best sellers'}
          href={data.featured ? FEATURED_HANDLE : undefined}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
            {featuredProducts.map((p) => <ProductCard key={p.id} product={p} width={cardW} />)}
          </ScrollView>
        </Section>
      ) : null}

      <Section eyebrow="Browse" title="Shop by fabric">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
          {data.collections.slice(0, 16).map((c) => (
            <View key={c.id} style={{ width: 120 }}>
            <Link href={{ pathname: '/collection/[handle]', params: { handle: c.handle } }} asChild>
              <Pressable style={{ width: 120 }} accessibilityRole="link" accessibilityLabel={c.title}>
                <Image source={{ uri: imgUrl(c.image!.url, 300) }} style={s.collImg} contentFit="cover" transition={200} />
                <Txt v="label" numberOfLines={2} style={{ marginTop: 6 }}>{c.title}</Txt>
              </Pressable>
            </Link>
            </View>
          ))}
        </ScrollView>
      </Section>

      <Section eyebrow="Just in" title="New arrivals">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
          {data.newest.map((p) => <ProductCard key={p.id} product={p} width={cardW} />)}
        </ScrollView>
      </Section>

      <View style={[s.pad, s.panel]}>
        <Txt v="h2" style={{ color: '#fff' }}>Need help choosing?</Txt>
        <Txt v="small" style={{ color: '#E4DCCD', marginTop: space.sm, marginBottom: space.lg }}>
          Visit the shop in Birmingham or get in touch — we’re happy to advise on weight, width and drape.
        </Txt>
        <Button title="Contact us" kind="line" style={{ borderColor: '#fff' }} onPress={() => WebBrowser.openBrowserAsync(`${STORE_URL}/pages/contact`)} />
      </View>
    </ScrollView>
  );
}

function Section({ eyebrow, title, href, children }: { eyebrow: string; title: string; href?: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: space.xxl }}>
      <View style={[s.pad, s.head]}>
        <View style={{ flex: 1 }}>
          <Txt v="eyebrow">{eyebrow}</Txt>
          <Txt v="h1" style={{ marginTop: 4 }}>{title}</Txt>
        </View>
        {href ? (
          <Link href={{ pathname: '/collection/[handle]', params: { handle: href } }}>
            <Txt v="label" style={{ color: colors.accent }}>See all</Txt>
          </Link>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: space.lg },
  heroBtns: { flexDirection: 'row', gap: space.md, marginTop: space.xl },
  head: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: space.lg },
  rail: { paddingHorizontal: space.lg, gap: space.lg },
  collImg: { width: 120, height: 120, borderRadius: radius.md, backgroundColor: colors.sand },
  panel: { backgroundColor: colors.accent, marginHorizontal: space.lg, marginTop: space.xxl, padding: space.xl, borderRadius: radius.md },
});

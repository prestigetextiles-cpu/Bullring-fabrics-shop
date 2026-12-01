import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ProductGrid } from '@/components/ProductGrid';
import { Empty, ErrorState, Loading } from '@/components/States';
import { Txt } from '@/components/Txt';
import { getCollectionProducts, type ProductCard, type ProductSort } from '@/lib/shopify';
import { colors, radius, space } from '@/lib/theme';

type Page = { token: string; title: string; products: ProductCard[]; cursor: string | null; hasMore: boolean; error: string | null; missing: boolean };

const SORTS: { key: ProductSort; label: string }[] = [
  { key: 'BEST_SELLING', label: 'Best selling' },
  { key: 'CREATED', label: 'Newest' },
  { key: 'PRICE_ASC', label: 'Price: low to high' },
  { key: 'PRICE_DESC', label: 'Price: high to low' },
];

export default function CollectionScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const [sort, setSort] = useState<ProductSort>('BEST_SELLING');
  const [nonce, setNonce] = useState(0);
  const token = `${handle}|${sort}|${nonce}`;
  const [page, setPage] = useState<Page>({ token: '', title: '', products: [], cursor: null, hasMore: false, error: null, missing: false });
  const [more, setMore] = useState(false);
  const loading = page.token !== token;

  useEffect(() => {
    let alive = true;
    getCollectionProducts(handle, sort).then(
      (c) =>
        alive &&
        setPage(
          c
            ? { token, title: c.title, products: c.products.nodes, cursor: c.products.pageInfo.endCursor, hasMore: c.products.pageInfo.hasNextPage, error: null, missing: false }
            : { token, title: '', products: [], cursor: null, hasMore: false, error: null, missing: true },
        ),
      (e) => alive && setPage((p) => ({ ...p, token, error: e instanceof Error ? e.message : 'Something went wrong.' })),
    );
    return () => {
      alive = false;
    };
  }, [handle, sort, token]);

  const reload = () => setNonce((n) => n + 1);
  const { title, products, missing } = page;
  const error = loading ? null : page.error;

  const loadMore = async () => {
    if (!page.hasMore || more || loading) return;
    setMore(true);
    try {
      const c = await getCollectionProducts(handle, sort, page.cursor);
      if (c) {
        setPage((p) =>
          p.token === token
            ? { ...p, products: [...p.products, ...c.products.nodes], cursor: c.products.pageInfo.endCursor, hasMore: c.products.pageInfo.hasNextPage }
            : p,
        );
      }
    } catch {}
    setMore(false);
  };

  const header = (
    <View style={{ paddingBottom: space.sm }}>
      <Txt v="h1" style={{ paddingHorizontal: space.lg }}>{title}</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.sorts}>
        {SORTS.map((o) => {
          const on = o.key === sort;
          return (
            <Pressable key={o.key} onPress={() => setSort(o.key)} style={[s.chip, on && s.chipOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
              <Txt v="label" style={{ color: on ? '#fff' : colors.ink, fontSize: 13 }}>{o.label}</Txt>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  let content: React.ReactElement;
  if (missing) content = <Empty title="Collection not found" />;
  else if (error && !products.length) content = <ErrorState message={error} onRetry={reload} />;
  else if (loading && !products.length) content = <Loading />;
  else
    content = (
      <ProductGrid
        products={products}
        header={header}
        onEndReached={loadMore}
        loadingMore={more}
        onRefresh={reload}
        refreshing={loading}
        empty={<Empty title="Nothing here yet" body="Check back soon for new fabrics." />}
      />
    );

  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      {content}
    </>
  );
}

const s = StyleSheet.create({
  sorts: { gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.md },
  chip: { paddingHorizontal: space.md + 2, paddingVertical: space.sm, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
});

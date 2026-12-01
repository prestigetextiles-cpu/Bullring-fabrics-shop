import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { ProductGrid } from '@/components/ProductGrid';
import { Empty, ErrorState, Loading } from '@/components/States';
import { Txt } from '@/components/Txt';
import { searchProducts, type ProductCard } from '@/lib/shopify';
import { colors, fonts, radius, space } from '@/lib/theme';

type Results = { term: string; nodes: ProductCard[]; total: number; cursor: string | null; hasMore: boolean; error: string | null };
const EMPTY: Results = { term: '', nodes: [], total: 0, cursor: null, hasMore: false, error: null };

const SUGGESTIONS = ['Cotton', 'Velvet', 'Lycra', 'Felt', 'Satin', 'Lace', 'Fleece', 'Christmas'];

export default function Search() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<Results>(EMPTY);
  const [more, setMore] = useState(false);
  const term = q.trim();
  const active = term.length >= 2;
  const loading = active && res.term !== term;

  useEffect(() => {
    if (term.length < 2) return;
    let alive = true;
    const t = setTimeout(() => {
      searchProducts(term).then(
        (r) => alive && setRes({ term, nodes: r.nodes.filter((n) => n?.id), total: r.totalCount, cursor: r.pageInfo.endCursor, hasMore: r.pageInfo.hasNextPage, error: null }),
        (e) => alive && setRes({ ...EMPTY, term, error: e instanceof Error ? e.message : 'Search failed' }),
      );
    }, 300);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [term]);

  const loadMore = async () => {
    if (!res.hasMore || more || loading) return;
    setMore(true);
    try {
      const r = await searchProducts(term, res.cursor);
      setRes((p) => (p.term === term ? { ...p, nodes: [...p.nodes, ...r.nodes.filter((n) => n?.id)], cursor: r.pageInfo.endCursor, hasMore: r.pageInfo.hasNextPage } : p));
    } catch {}
    setMore(false);
  };

  const results = active ? res.nodes : [];
  const total = res.total;
  const error = loading ? null : res.error;
  let body: React.ReactElement | null = null;
  if (!active) {
    body = (
      <View style={{ padding: space.lg }}>
        <Txt v="eyebrow" style={{ marginBottom: space.md }}>Popular searches</Txt>
        <View style={s.chips}>
          {SUGGESTIONS.map((t) => (
            <Pressable key={t} onPress={() => setQ(t)} style={s.chip} accessibilityRole="button">
              <Txt v="label">{t}</Txt>
            </Pressable>
          ))}
        </View>
      </View>
    );
  } else if (loading) body = <Loading />;
  else if (error) body = <ErrorState message={error} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.ground }}>
      <View style={s.bar}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search fabrics, colours, uses…"
          placeholderTextColor={colors.muted}
          style={s.input}
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
          accessibilityLabel="Search fabrics"
        />
        {q ? (
          <Pressable onPress={() => setQ('')} hitSlop={10} accessibilityLabel="Clear search">
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {body ?? (
        <ProductGrid
          products={results}
          onEndReached={loadMore}
          loadingMore={more}
          header={<Txt v="small" style={{ paddingHorizontal: space.lg }}>{total} result{total === 1 ? '' : 's'} for “{term}”</Txt>}
          empty={<Empty title="No matches" body="Try a different fabric type or colour." />}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.sm, margin: space.lg, paddingHorizontal: space.lg, height: 48, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.line },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.ink, height: '100%' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { paddingHorizontal: space.lg, paddingVertical: space.sm + 2, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
});

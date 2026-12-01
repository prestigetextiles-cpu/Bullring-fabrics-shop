import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { imgUrl } from '@/components/ProductCard';
import { ErrorState, Loading } from '@/components/States';
import { Txt } from '@/components/Txt';
import { getCollections } from '@/lib/shopify';
import { colors, radius, space } from '@/lib/theme';
import { useAsync } from '@/lib/useAsync';

export default function Shop() {
  const { width } = useWindowDimensions();
  const { data, error, loading, reload } = useAsync(() => getCollections(100), 'collections');
  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  const cols = width >= 700 ? 3 : 2;
  const w = (width - space.lg * 2 - space.lg * (cols - 1)) / cols;

  return (
    <FlatList
      key={cols}
      data={data ?? []}
      numColumns={cols}
      keyExtractor={(c) => c.id}
      onRefresh={reload}
      refreshing={loading}
      columnWrapperStyle={{ gap: space.lg, paddingHorizontal: space.lg }}
      contentContainerStyle={{ gap: space.xl, paddingVertical: space.lg }}
      renderItem={({ item }) => (
        <View style={{ width: w }}>
        <Link href={{ pathname: '/collection/[handle]', params: { handle: item.handle } }} asChild>
          <Pressable style={{ width: w }} accessibilityRole="link" accessibilityLabel={item.title}>
            <View style={[s.img, { width: w, height: w }]}>
              {item.image ? (
                <Image source={{ uri: imgUrl(item.image.url, 500) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
              ) : (
                <Txt v="display" style={s.initial}>{item.title.charAt(0)}</Txt>
              )}
            </View>
            <Txt v="h3" numberOfLines={2} style={{ marginTop: space.sm, width: w }}>{item.title}</Txt>
          </Pressable>
        </Link>
        </View>
      )}
    />
  );
}

const s = StyleSheet.create({
  img: { borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 56, lineHeight: 64, color: colors.brass },
});

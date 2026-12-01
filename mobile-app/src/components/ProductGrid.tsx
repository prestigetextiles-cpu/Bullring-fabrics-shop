import { ActivityIndicator, FlatList, useWindowDimensions, View, type ListRenderItem } from 'react-native';
import type { ReactElement } from 'react';
import type { ProductCard as P } from '@/lib/shopify';
import { colors, space } from '@/lib/theme';
import { ProductCard } from './ProductCard';

type Props = {
  products: P[];
  header?: ReactElement;
  empty?: ReactElement;
  onEndReached?: () => void;
  loadingMore?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
};

export function ProductGrid({ products, header, empty, onEndReached, loadingMore, onRefresh, refreshing }: Props) {
  const { width } = useWindowDimensions();
  const cols = width >= 700 ? 3 : 2;
  const gap = space.lg;
  const cardW = (width - space.lg * 2 - gap * (cols - 1)) / cols;
  const render: ListRenderItem<P> = ({ item }) => <ProductCard product={item} width={cardW} />;
  return (
    <FlatList
      key={cols}
      data={products}
      keyExtractor={(p) => p.id}
      renderItem={render}
      numColumns={cols}
      columnWrapperStyle={{ gap, paddingHorizontal: space.lg }}
      contentContainerStyle={{ gap: space.xl, paddingBottom: space.xxl }}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      onEndReachedThreshold={0.6}
      onEndReached={onEndReached}
      onRefresh={onRefresh}
      refreshing={refreshing ?? false}
      ListFooterComponent={loadingMore ? <View style={{ padding: space.lg }}><ActivityIndicator color={colors.accent} /></View> : undefined}
    />
  );
}

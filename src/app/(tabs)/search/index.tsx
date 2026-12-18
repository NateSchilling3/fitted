import { Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { EmptyState, SampleBadge, Segmented, usd } from '@/components/ui';
import { CLOTHING_COLORS, symbolTintOn, useColors } from '@/constants/colors';
import { CATEGORY_SYMBOLS } from '@/constants/symbols';
import { appCatalog } from '@/lib/app-catalog';
import type { PriceTier } from '@/lib/models';
import { search, type SearchResult } from '@/lib/search';
import { useStore } from '@/state/store';

const FILTERS = ['all', 'cheap', 'medium', 'expensive'] as const;

export default function Search() {
  const c = useColors();
  const { state } = useStore();
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<PriceTier | 'all'>('all');
  const results = useMemo(
    () => search(query, appCatalog.products, tier === 'all' ? null : tier, state.profile.gender),
    [query, tier, state.profile.gender],
  );

  const empty = appCatalog.error ? (
    <EmptyState symbol="exclamationmark.triangle" title="Couldn't load clothes" message={appCatalog.error} />
  ) : query.trim() === '' ? (
    <EmptyState symbol="magnifyingglass" title="Find a piece" message="Try “black boots” or “denim jacket”." />
  ) : (
    <EmptyState symbol="magnifyingglass" title={`No results for “${query.trim()}”`} message="Check the spelling or try another price range." />
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Search',
          headerSearchBarOptions: {
            placeholder: 'Clothes, colors, styles',
            hideWhenScrolling: false,
            autoCapitalize: 'none',
            onChangeText: (e) => setQuery(e.nativeEvent.text),
          },
        }}
      />
      <FlatList
        data={results}
        keyExtractor={(r) => r.id}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        style={{ backgroundColor: c.background }}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListHeaderComponent={
          <View style={{ padding: 16 }}>
            <Segmented options={FILTERS} value={tier} onChange={setTier} label={(t) => (t === 'all' ? 'All' : t[0].toUpperCase() + t.slice(1))} />
          </View>
        }
        renderItem={({ item }) => <ResultRow result={item} zip={state.profile.zip} />}
        ItemSeparatorComponent={() => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.separator, marginLeft: 84 }} />}
        ListEmptyComponent={empty}
      />
    </>
  );
}

function ResultRow({ result, zip }: { result: SearchResult; zip: string }) {
  const c = useColors();
  const { product, offer } = result;
  const tile = CLOTHING_COLORS[product.colors[0]] ?? '#8e8e93';
  return (
    <View style={[styles.row, { backgroundColor: c.card }]} accessible accessibilityLabel={[product.name, offer.store, usd(offer.price), offer.shippingDays ? `ships in ${offer.shippingDays} days` : '', offer.inStockNearby ? 'in stock nearby' : '', 'sample'].filter(Boolean).join(', ')}>
      <View style={[styles.tile, { backgroundColor: tile, borderColor: c.separator }]}>
        <SymbolView name={CATEGORY_SYMBOLS[product.category]} size={26} tintColor={symbolTintOn(product.colors[0])} style={styles.symbol} fallback={null} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.name, { color: c.label }]}>{product.name}</Text>
        <Text style={{ color: c.secondaryLabel, fontSize: 15 }}>{offer.store}</Text>
        {offer.shippingDays !== null && <Text style={{ color: c.secondaryLabel, fontSize: 13 }}>{`Ships in ${offer.shippingDays} days`}</Text>}
        {offer.inStockNearby === true && <Text style={{ color: c.success, fontSize: 13 }}>{zip ? `In stock near ${zip}` : 'In stock nearby'}</Text>}
      </View>
      <View style={{ alignItems: 'flex-end', gap: 6 }}>
        <Text style={[styles.name, { color: c.label }]}>{usd(offer.price)}</Text>
        <SampleBadge />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  tile: { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  symbol: { width: 30, height: 30, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },
  name: { fontSize: 17, fontWeight: '600' },
});

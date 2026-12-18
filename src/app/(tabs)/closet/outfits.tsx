import { Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { Text, View } from 'react-native';

import { Thumbnail } from '@/components/thumbnail';
import { EmptyState, SampleBadge, Screen, Section, usd } from '@/components/ui';
import { useColors } from '@/constants/colors';
import { CATEGORY_SYMBOLS } from '@/constants/symbols';
import { appCatalog } from '@/lib/app-catalog';
import { bestPrice } from '@/lib/models';
import { buildOutfits } from '@/lib/outfits';
import { useStore } from '@/state/store';

export default function Outfits() {
  const c = useColors();
  const { state } = useStore();
  const { closet, profile } = state;
  const outfits = useMemo(
    () => buildOutfits(closet, appCatalog.products, profile.weights, profile.gender),
    [closet, profile.weights, profile.gender],
  );
  const hasBasics = (['top', 'bottom', 'shoes'] as const).every((cat) => closet.some((i) => i.category === cat));

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Outfits' }} />
      {outfits.length === 0 &&
        (hasBasics ? (
          <EmptyState symbol="paintpalette" title="No matching outfits yet" message="Your colors clash. Add a neutral piece like black, white or denim." />
        ) : (
          <EmptyState symbol="tshirt" title="No outfits yet" message="Add a top, bottom and shoes to get outfits." />
        ))}
      {outfits.map((outfit, n) => (
        <Section key={outfit.id} header={`Outfit ${n + 1}`}>
          <View style={{ flexDirection: 'row', gap: 8, padding: 12 }}>
            {outfit.pieces.map((piece) => {
              const item = closet.find((i) => i.id === piece.id);
              return item ? <Thumbnail key={item.id} item={item} size={72} /> : null;
            })}
          </View>
          {outfit.suggestion && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderTopWidth: 0.5, borderTopColor: c.separator }}>
              <SymbolView name={CATEGORY_SYMBOLS[outfit.suggestion.category]} size={22} tintColor={c.secondaryLabel} fallback={null} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.secondaryLabel, fontSize: 13 }}>Complete the look</Text>
                <Text style={{ color: c.label, fontSize: 15 }}>{`${outfit.suggestion.name} · ${usd(bestPrice(outfit.suggestion))}`}</Text>
              </View>
              <SampleBadge />
            </View>
          )}
        </Section>
      ))}
    </Screen>
  );
}

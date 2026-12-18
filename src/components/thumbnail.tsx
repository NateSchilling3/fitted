import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { View } from 'react-native';

import { useColors } from '@/constants/colors';
import { CATEGORY_SYMBOLS } from '@/constants/symbols';
import { CATEGORY_TITLES } from '@/lib/models';
import type { OwnedItem } from '@/lib/store';

export function Thumbnail({ item, size }: { item: OwnedItem; size?: number }) {
  const c = useColors();
  return (
    <View
      accessible
      accessibilityLabel={`${item.colors.join(' ')} ${CATEGORY_TITLES[item.category].toLowerCase()}`}
      style={{ width: size, flex: size ? undefined : 1, aspectRatio: 1, borderRadius: 14, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
      {item.imageUri ? (
        <Image source={{ uri: item.imageUri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
      ) : (
        <SymbolView name={CATEGORY_SYMBOLS[item.category]} size={32} tintColor={c.secondaryLabel} fallback={null} />
      )}
    </View>
  );
}

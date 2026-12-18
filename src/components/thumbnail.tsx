import { Image } from 'expo-image';
import { Text, View } from 'react-native';

import { useColors } from '@/constants/colors';
import { CATEGORY_EMOJI } from '@/constants/symbols';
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
        <Text style={{ fontSize: 36 }}>{CATEGORY_EMOJI[item.category]}</Text>
      )}
    </View>
  );
}

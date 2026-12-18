import Ionicons from '@expo/vector-icons/Ionicons';
import type { ColorValue } from 'react-native';

import type { IconName } from '@/constants/symbols';

export function Icon({ name, size, color }: { name: IconName; size: number; color: ColorValue }) {
  return <Ionicons name={name} size={size} color={color as string} />;
}

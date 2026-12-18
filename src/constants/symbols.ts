import type Ionicons from '@expo/vector-icons/Ionicons';
import type { Category } from '@/lib/models';

export type IconName = keyof typeof Ionicons.glyphMap;

/** Apple's emoji render crisply on iPhone and need no image files. */
export const CATEGORY_EMOJI: Record<Category, string> = {
  top: '👕',
  bottom: '👖',
  outerwear: '🧥',
  shoes: '👟',
  accessory: '👜',
};

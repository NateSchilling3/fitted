import { Platform, PlatformColor, useColorScheme, type ColorValue } from 'react-native';

export type Palette = Record<'label' | 'secondaryLabel' | 'background' | 'card' | 'fill' | 'separator' | 'tint' | 'onTint' | 'destructive' | 'success', ColorValue>;

const light: Palette = {
  label: '#000000', secondaryLabel: '#3c3c4399', background: '#f2f2f7', card: '#ffffff', fill: '#7676801f',
  separator: '#3c3c434a', tint: '#007aff', onTint: '#ffffff', destructive: '#ff3b30', success: '#248a3d',
};
const dark: Palette = {
  label: '#ffffff', secondaryLabel: '#ebebf599', background: '#000000', card: '#1c1c1e', fill: '#7676803d',
  separator: '#54545899', tint: '#0a84ff', onTint: '#ffffff', destructive: '#ff453a', success: '#30d158',
};

/** iOS system colors (follow dark mode and Increase Contrast); hex fallbacks elsewhere. */
export function useColors(): Palette {
  const scheme = useColorScheme();
  if (Platform.OS === 'ios') {
    return {
      label: PlatformColor('label'), secondaryLabel: PlatformColor('secondaryLabel'),
      background: PlatformColor('systemGroupedBackground'), card: PlatformColor('secondarySystemGroupedBackground'),
      fill: PlatformColor('tertiarySystemFill'), separator: PlatformColor('separator'),
      tint: PlatformColor('systemBlue'), onTint: '#ffffff',
      destructive: PlatformColor('systemRed'), success: PlatformColor('systemGreen'),
    };
  }
  return scheme === 'dark' ? dark : light;
}

/** Pale clothing colors need a dark icon on top of them. */
export const symbolTintOn = (color: string | undefined) => (color && ['white', 'beige', 'yellow'].includes(color) ? '#1c1c1e' : '#ffffff');

export const CLOTHING_COLORS: Record<string, string> = {
  black: '#1c1c1e', white: '#f5f5f0', gray: '#8e8e93', navy: '#1f2a5c', beige: '#e6d7b8', brown: '#8b5a2b',
  denim: '#4f73a3', red: '#d0342c', green: '#2e8b57', blue: '#2f6fde', pink: '#f28cb1', yellow: '#f2c230',
  purple: '#7d4cc2', orange: '#f07c24',
};

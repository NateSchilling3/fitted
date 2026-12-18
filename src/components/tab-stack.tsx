import { Stack } from 'expo-router';

/** Each tab gets its own navigation stack with an iOS large title. */
export function TabStack({ transparent = true }: { transparent?: boolean }) {
  return (
    <Stack
      screenOptions={{
        headerLargeTitleEnabled: true,
        headerTransparent: transparent,
        headerBlurEffect: transparent ? 'systemMaterial' : undefined,
        headerLargeTitleShadowVisible: false,
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
      }}
    />
  );
}

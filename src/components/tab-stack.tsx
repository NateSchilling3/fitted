import { Stack } from 'expo-router';

import { useColors } from '@/constants/colors';

/** Each tab gets its own navigation stack (title bar + back button). */
export function TabStack() {
  const c = useColors();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTitleAlign: 'center',
        headerStyle: { backgroundColor: c.background as string },
        headerTitleStyle: { fontWeight: '700', fontSize: 20 },
        headerBackButtonDisplayMode: 'minimal',
      }}
    />
  );
}

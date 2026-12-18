import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { Icon } from '@/components/icon';
import { useColors } from '@/constants/colors';
import type { IconName } from '@/constants/symbols';

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ color, size }: { color: ColorValue; size: number }) => <Icon name={icon} size={size} color={color} />,
});

export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.tint as string,
        tabBarStyle: { backgroundColor: c.card as string, borderTopColor: c.separator as string },
      }}>
      <Tabs.Screen name="(discover)" options={tab('Discover', 'albums')} />
      <Tabs.Screen name="closet" options={tab('Closet', 'shirt')} />
      <Tabs.Screen name="search" options={tab('Search', 'search')} />
      <Tabs.Screen name="profile" options={tab('Profile', 'person-circle')} />
    </Tabs>
  );
}

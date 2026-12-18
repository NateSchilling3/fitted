import * as ImagePicker from 'expo-image-picker';
import { Link, router, Stack } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';

import { confirmAction } from '@/components/dialogs';
import { Icon } from '@/components/icon';
import { Thumbnail } from '@/components/thumbnail';
import { EmptyState, PrimaryButton } from '@/components/ui';
import { useColors } from '@/constants/colors';
import type { OwnedItem } from '@/lib/store';
import { useStore } from '@/state/store';

// On iPhone, Safari's photo picker itself offers Take Photo / Photo Library.
async function chooseSource() {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
  if (!result.canceled && result.assets[0]) router.push({ pathname: '/add-item', params: { uri: result.assets[0].uri } });
}

export default function Closet() {
  const c = useColors();
  const { state, removeItem } = useStore();

  const confirmDelete = (item: OwnedItem) => {
    if (confirmAction('Delete this item and its photo?')) removeItem(item.id);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Closet',
          headerLeft: () => (
            <Link href="/closet/outfits" asChild>
              <Pressable accessibilityRole="button" hitSlop={10}>
                <Text style={{ color: c.tint, fontSize: 17 }}>Outfits</Text>
              </Pressable>
            </Link>
          ),
          headerRight: () => (
            <Pressable onPress={chooseSource} accessibilityRole="button" accessibilityLabel="Add clothes" hitSlop={10}>
              <Icon name="add" size={28} color={c.tint} />
            </Pressable>
          ),
        }}
      />
      <FlatList
        data={state.closet}
        keyExtractor={(i) => i.id}
        numColumns={3}
        style={{ backgroundColor: c.background }}
        contentContainerStyle={{ padding: 12, gap: 12, flexGrow: 1 }}
        columnWrapperStyle={{ gap: 12 }}
        renderItem={({ item }) => (
          <Pressable onLongPress={() => confirmDelete(item)} accessibilityHint="Press and hold to delete" style={{ flex: 1 / 3 }}>
            <Thumbnail item={item} />
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            symbol="shirt-outline"
            title="Your closet is empty"
            message="Add photos of clothes you own and we'll put outfits together."
            action={<View style={{ marginTop: 8 }}><PrimaryButton title="Add clothes" onPress={chooseSource} /></View>}
          />
        }
      />
    </>
  );
}

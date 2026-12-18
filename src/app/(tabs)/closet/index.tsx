import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Link, router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ActionSheetIOS, Alert, FlatList, Platform, Pressable, Text, View } from 'react-native';

import { Thumbnail } from '@/components/thumbnail';
import { EmptyState, PrimaryButton } from '@/components/ui';
import { useColors } from '@/constants/colors';
import type { OwnedItem } from '@/lib/store';
import { useStore } from '@/state/store';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 };

async function pickPhoto(source: 'camera' | 'library') {
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera access is off', 'Turn it on in Settings to take photos of your clothes.');
      return;
    }
  }
  const result = source === 'camera' ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS) : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
  if (!result.canceled && result.assets[0]) router.push({ pathname: '/add-item', params: { uri: result.assets[0].uri } });
}

function chooseSource() {
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      { options: ['Take Photo', 'Choose from Library', 'Cancel'], cancelButtonIndex: 2 },
      (i) => (i === 0 ? pickPhoto('camera') : i === 1 ? pickPhoto('library') : undefined),
    );
  } else {
    pickPhoto('library');
  }
}

export default function Closet() {
  const c = useColors();
  const { state, removeItem } = useStore();

  const confirmDelete = (item: OwnedItem) =>
    Alert.alert('Delete this item and its photo?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeItem(item.id);
          try {
            if (item.imageUri) new File(item.imageUri).delete();
          } catch {
            // Photo already gone; nothing to clean up.
          }
        },
      },
    ]);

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
              <SymbolView name="plus" size={22} tintColor={c.tint} fallback={<Text style={{ color: c.tint, fontSize: 24 }}>+</Text>} />
            </Pressable>
          ),
        }}
      />
      <FlatList
        data={state.closet}
        keyExtractor={(i) => i.id}
        numColumns={3}
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: c.background }}
        contentContainerStyle={{ padding: 12, gap: 12, flexGrow: 1 }}
        columnWrapperStyle={{ gap: 12 }}
        renderItem={({ item }) => (
          <Pressable onLongPress={() => confirmDelete(item)} accessibilityHint="Long press to delete" style={{ flex: 1 / 3 }}>
            <Thumbnail item={item} />
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            symbol="hanger"
            title="Your closet is empty"
            message="Add photos of clothes you own and we'll put outfits together."
            action={<View style={{ marginTop: 8 }}><PrimaryButton title="Add clothes" onPress={chooseSource} /></View>}
          />
        }
      />
    </>
  );
}

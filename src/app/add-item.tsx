import { Directory, File, Paths } from 'expo-file-system';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { ChoiceList, Chips, Screen, Section } from '@/components/ui';
import { useColors } from '@/constants/colors';
import { CATEGORIES, CATEGORY_TITLES, COLOR_VOCABULARY, STYLE_VOCABULARY, type Category } from '@/lib/models';
import { useStore } from '@/state/store';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export default function AddItem() {
  const c = useColors();
  const { uri } = useLocalSearchParams<{ uri: string }>();
  const { addItem } = useStore();
  const [category, setCategory] = useState<Category>('top');
  const [colors, setColors] = useState<string[]>([]);
  const [styles, setStyles] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const id = newId();
    try {
      // The picker's file is temporary; keep a copy in the app's documents folder.
      const dir = new Directory(Paths.document, 'closet');
      if (!dir.exists) dir.create();
      const dest = new File(dir, `${id}.jpg`);
      await new File(uri).copy(dest);
      addItem({ id, category, colors, styles, imageUri: dest.uri, createdAt: Date.now() });
      router.back();
    } catch (e) {
      setSaving(false);
      Alert.alert("Couldn't save the photo", e instanceof Error ? e.message : 'Please try again.');
    }
  };

  const headerButton = (title: string, onPress: () => void, disabled = false, bold = false) => (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled }} hitSlop={10}>
      <Text style={{ color: c.tint, fontSize: 17, fontWeight: bold ? '600' : '400', opacity: disabled ? 0.35 : 1 }}>{title}</Text>
    </Pressable>
  );

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Add Clothes',
          headerLeft: () => headerButton('Cancel', () => router.back()),
          headerRight: () => headerButton('Save', save, colors.length === 0 || saving, true),
        }}
      />
      <View style={{ alignItems: 'center', marginTop: 16 }}>
        {uri ? <Image source={{ uri }} style={{ width: 220, height: 220, borderRadius: 16 }} contentFit="cover" accessibilityLabel="Your photo" /> : null}
      </View>
      <Section header="Type">
        <ChoiceList options={CATEGORIES} value={category} onChange={setCategory} label={(x) => CATEGORY_TITLES[x]} />
      </Section>
      <Section header="Colors" footer="Pick at least one." plain>
        <Chips swatches options={COLOR_VOCABULARY} selected={colors} onChange={setColors} />
      </Section>
      <Section header="Style" plain>
        <Chips options={STYLE_VOCABULARY} selected={styles} onChange={setStyles} />
      </Section>
    </Screen>
  );
}

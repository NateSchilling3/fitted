import { Stack } from 'expo-router';
import { Alert } from 'react-native';

import { GenderSection, MeasurementsSection, SizesSection, TierSection, ZipSection } from '@/components/profile-sections';
import { ActionRow, Screen, Section } from '@/components/ui';
import { useStore } from '@/state/store';

export default function Profile() {
  const { updateProfile, resetQuiz } = useStore();

  const retake = () =>
    Alert.alert('Retake the style quiz?', 'Your answers will replace what Discover has learned from your swipes.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Retake quiz', onPress: () => { resetQuiz(); updateProfile((p) => ({ ...p, onboarded: false })); } },
    ]);

  const resetSwipes = () =>
    Alert.alert('Show every item in Discover again?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => updateProfile((p) => ({ ...p, seenIds: [] })) },
    ]);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Profile' }} />
      <GenderSection header="I shop for" />
      <SizesSection basePath="/profile" />
      <MeasurementsSection />
      <ZipSection header="Location" footer="Used to show what's in stock near you." />
      <TierSection header="Budget" />
      <Section footer="Your info stays on this iPhone.">
        <ActionRow label="Retake style quiz" onPress={retake} />
        <ActionRow label="Reset swipe history" onPress={resetSwipes} destructive last />
      </Section>
    </Screen>
  );
}

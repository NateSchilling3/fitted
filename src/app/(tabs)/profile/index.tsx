import { Stack } from 'expo-router';
import { confirmAction } from '@/components/dialogs';
import { GenderSection, MeasurementsSection, SizesSection, TierSection, ZipSection } from '@/components/profile-sections';
import { ActionRow, Screen, Section } from '@/components/ui';
import { useStore } from '@/state/store';

export default function Profile() {
  const { updateProfile, resetQuiz } = useStore();

  const retake = () => {
    if (!confirmAction('Retake the style quiz? Your answers will replace what Discover has learned from your swipes.')) return;
    resetQuiz();
    updateProfile((p) => ({ ...p, onboarded: false }));
  };

  const resetSwipes = () => {
    if (confirmAction('Show every item in Discover again?')) updateProfile((p) => ({ ...p, seenIds: [] }));
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Profile' }} />
      <GenderSection header="I shop for" />
      <SizesSection basePath="/profile" />
      <MeasurementsSection />
      <ZipSection header="Location" footer="Used to show what's in stock near you." />
      <TierSection header="Budget" />
      <Section footer="Your info stays in this browser on this phone.">
        <ActionRow label="Retake style quiz" onPress={retake} />
        <ActionRow label="Reset swipe history" onPress={resetSwipes} destructive last />
      </Section>
    </Screen>
  );
}

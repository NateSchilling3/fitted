import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GenderSection, Hint, MeasurementsSection, SizesSection, TierSection, ZipSection } from '@/components/profile-sections';
import { Chips, PrimaryButton, Screen, Section } from '@/components/ui';
import { useColors } from '@/constants/colors';
import { CATEGORIES, CATEGORY_TITLES, COLOR_VOCABULARY, STYLE_VOCABULARY } from '@/lib/models';
import { fromQuiz } from '@/lib/preferences';
import { useStore } from '@/state/store';

// Pages: gender, one per category, colors, sizes, measurements, location + budget.
const COLORS_STEP = CATEGORIES.length + 1;
const SIZES_STEP = COLORS_STEP + 1;
const MEASUREMENTS_STEP = COLORS_STEP + 2;
const LAST_STEP = COLORS_STEP + 3;

function title(step: number): string {
  if (step === 0) return 'Welcome';
  if (step <= CATEGORIES.length) return CATEGORY_TITLES[CATEGORIES[step - 1]];
  if (step === COLORS_STEP) return 'Colors';
  if (step === SIZES_STEP) return 'Sizes';
  if (step === MEASUREMENTS_STEP) return 'Measurements';
  return 'Almost done';
}

const goTo = (n: number) => router.push({ pathname: '/onboarding/[step]', params: { step: String(n) } });

export function OnboardingStep({ step }: { step: number }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { quiz, updateProfile } = useStore();

  const next = () => {
    if (step < LAST_STEP) return goTo(step + 1);
    // Finishing flips the route guard in the root layout, which opens the tabs.
    updateProfile((p) => ({ ...p, weights: fromQuiz(quiz), onboarded: true }));
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen
        options={{
          title: title(step),
          headerRight: step === MEASUREMENTS_STEP ? () => <SkipButton onPress={() => goTo(step + 1)} /> : undefined,
        }}
      />
      <Screen>
        <Hint>{`Step ${step + 1} of ${LAST_STEP + 1}`}</Hint>
        <Page step={step} />
      </Screen>
      <View style={{ padding: 16, paddingBottom: Math.max(insets.bottom, 16), backgroundColor: c.background }}>
        <PrimaryButton title={step === LAST_STEP ? 'Finish' : 'Next'} onPress={next} />
      </View>
    </View>
  );
}

function Page({ step }: { step: number }) {
  const { quiz, setQuiz } = useStore();
  if (step === 0) {
    return <GenderSection header="Which clothes should we show you?" footer="This picks the clothes and size charts you see. You can change it any time in Profile." />;
  }
  if (step <= CATEGORIES.length) {
    const category = CATEGORIES[step - 1];
    return (
      <Section header={`Which ${CATEGORY_TITLES[category].toLowerCase()} styles do you like?`} footer="Pick as many as you want, or none." plain>
        <Chips
          options={STYLE_VOCABULARY}
          selected={quiz.likedStyles[category] ?? []}
          onChange={(v) => setQuiz((q) => ({ ...q, likedStyles: { ...q.likedStyles, [category]: v } }))}
        />
      </Section>
    );
  }
  if (step === COLORS_STEP) {
    return (
      <>
        <Section header="Colors you love" plain>
          <Chips swatches options={COLOR_VOCABULARY} selected={quiz.likedColors}
            onChange={(v) => setQuiz((q) => ({ ...q, likedColors: v, dislikedColors: q.dislikedColors.filter((x) => !v.includes(x)) }))} />
        </Section>
        <Section header="Colors you avoid" plain>
          <Chips swatches options={COLOR_VOCABULARY} selected={quiz.dislikedColors}
            onChange={(v) => setQuiz((q) => ({ ...q, dislikedColors: v, likedColors: q.likedColors.filter((x) => !v.includes(x)) }))} />
        </Section>
      </>
    );
  }
  if (step === SIZES_STEP) return <SizesSection basePath="/onboarding" />;
  if (step === MEASUREMENTS_STEP) return <MeasurementsSection />;
  return (
    <>
      <ZipSection header="Where are you?" footer="Used to show what's in stock near you." />
      <TierSection header="Budget" />
    </>
  );
}

function SkipButton({ onPress }: { onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={10}>
      <Text style={{ color: c.tint, fontSize: 17 }}>Skip</Text>
    </Pressable>
  );
}

export default function StepRoute() {
  const { step } = useLocalSearchParams<{ step: string }>();
  const n = Number(step);
  return <OnboardingStep step={Number.isInteger(n) && n >= 0 && n <= LAST_STEP ? n : 0} />;
}

import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Text, TextInput, View } from 'react-native';

import { useColors } from '@/constants/colors';
import { GENDER_LABELS, GENDERS, TIERS } from '@/lib/models';
import { sizesFor } from '@/lib/sizes';
import { chartFor, type Profile } from '@/lib/store';
import { useStore } from '@/state/store';
import { capitalize, ChoiceList, DONE_ACCESSORY_ID, NumberRow, Row, Screen, Section, Segmented } from './ui';

type SizeField = 'topSize' | 'bottomSize' | 'shoeSize';
const SIZE_ROWS: { field: SizeField; label: string; key: 'tops' | 'bottoms' | 'shoes' }[] = [
  { field: 'topSize', label: 'Tops', key: 'tops' },
  { field: 'bottomSize', label: 'Bottoms', key: 'bottoms' },
  { field: 'shoeSize', label: 'Shoes', key: 'shoes' },
];

export function GenderSection({ header, footer }: { header?: string; footer?: string }) {
  const { state, updateProfile } = useStore();
  return (
    <Section header={header} footer={footer}>
      <ChoiceList options={GENDERS} value={state.profile.gender} label={(g) => GENDER_LABELS[g]} onChange={(gender) => updateProfile((p) => ({ ...p, gender }))} />
    </Section>
  );
}

/** `basePath` is the stack the size picker opens in ("/onboarding" or "/profile"). */
export function SizesSection({ basePath }: { basePath: '/onboarding' | '/profile' }) {
  const { state, updateProfile } = useStore();
  const p = state.profile;
  const choosesChart = p.gender === 'nonbinary' || p.gender === 'unspecified';
  return (
    <Section header="Sizes (US)">
      {choosesChart && (
        <View style={{ padding: 12 }}>
          <Segmented options={['women', 'men'] as const} value={p.sizeChart} label={(v) => (v === 'women' ? "Women's" : "Men's")} onChange={(sizeChart) => updateProfile((x) => ({ ...x, sizeChart }))} />
        </View>
      )}
      {SIZE_ROWS.map((r, i) => (
        <Row
          key={r.field}
          label={r.label}
          value={p[r.field] || 'Not set'}
          last={i === SIZE_ROWS.length - 1}
          onPress={() => router.push({ pathname: `${basePath}/size`, params: { field: r.field } })}
        />
      ))}
    </Section>
  );
}

/** Pushed screen listing one size chart; picking a size goes back. */
export function SizePickerScreen() {
  const { field } = useLocalSearchParams<{ field: SizeField }>();
  const { state, updateProfile } = useStore();
  const row = SIZE_ROWS.find((r) => r.field === field) ?? SIZE_ROWS[0];
  const options = ['', ...sizesFor(chartFor(state.profile))[row.key]];
  return (
    <Screen>
      <Stack.Screen options={{ title: row.label, headerLargeTitleEnabled: false }} />
      <Section>
        <ChoiceList
          options={options}
          value={state.profile[row.field]}
          label={(v) => v || 'Not set'}
          onChange={(v) => {
            updateProfile((p) => ({ ...p, [row.field]: v }));
            router.back();
          }}
        />
      </Section>
    </Screen>
  );
}

export function MeasurementsSection() {
  const { state, updateProfile } = useStore();
  const p = state.profile;
  const chest = p.gender === 'men' ? 'Chest' : p.gender === 'women' ? 'Bust' : 'Chest / bust';
  const set = (key: 'chestIn' | 'waistIn' | 'hipsIn' | 'inseamIn') => (v: number | null) => updateProfile((x) => ({ ...x, [key]: v }));
  return (
    <Section header="Measurements (inches)" footer="Optional. Leave blank anything you don't know.">
      <NumberRow label={chest} value={p.chestIn} onChange={set('chestIn')} />
      <NumberRow label="Waist" value={p.waistIn} onChange={set('waistIn')} />
      <NumberRow label="Hips" value={p.hipsIn} onChange={set('hipsIn')} />
      <NumberRow label="Inseam" value={p.inseamIn} onChange={set('inseamIn')} last />
    </Section>
  );
}

export function ZipSection({ header, footer }: { header?: string; footer?: string }) {
  const c = useColors();
  const { state, updateProfile } = useStore();
  return (
    <Section header={header} footer={footer}>
      <View style={{ minHeight: 44, paddingHorizontal: 16, justifyContent: 'center' }}>
        <TextInput
          value={state.profile.zip}
          onChangeText={(t) => updateProfile((p) => ({ ...p, zip: t.replace(/\D/g, '').slice(0, 5) }))}
          placeholder="ZIP code"
          placeholderTextColor={c.secondaryLabel as string}
          keyboardType="number-pad"
          textContentType="postalCode"
          autoComplete="postal-code"
          inputAccessoryViewID={DONE_ACCESSORY_ID}
          accessibilityLabel="ZIP code"
          style={{ fontSize: 17, color: c.label, paddingVertical: 11 }}
        />
      </View>
    </Section>
  );
}

export function TierSection({ header }: { header?: string }) {
  const { state, updateProfile } = useStore();
  return (
    <Section header={header}>
      <ChoiceList options={TIERS} value={state.profile.tier} label={(t) => tierLabel(t)} onChange={(tier) => updateProfile((p) => ({ ...p, tier }))} />
    </Section>
  );
}

export const tierLabel = (t: Profile['tier']) =>
  ({ cheap: 'Cheap (under $40)', medium: 'Medium ($40–120)', expensive: 'Expensive (over $120)' })[t];

export function Hint({ children }: { children: string }) {
  const c = useColors();
  return <Text style={{ color: c.secondaryLabel, fontSize: 15, marginHorizontal: 32, marginTop: 8 }}>{capitalize(children)}</Text>;
}

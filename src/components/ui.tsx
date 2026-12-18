import { SymbolView, type SFSymbol } from 'expo-symbols';
import { useState, type ReactNode } from 'react';
import { InputAccessoryView, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewProps } from 'react-native';

import { CLOTHING_COLORS, useColors } from '@/constants/colors';

export const DONE_ACCESSORY_ID = 'keyboard-done';

/** Grouped-background scroll screen; content slides under the large title. */
export function Screen({ children, ...rest }: ScrollViewProps & { children: ReactNode }) {
  const c = useColors();
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="interactive"
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ paddingBottom: 32 }}
      {...rest}>
      {children}
      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={DONE_ACCESSORY_ID}>
          <View style={[styles.accessory, { backgroundColor: c.card, borderTopColor: c.separator }]}>
            <Pressable onPress={Keyboard.dismiss} accessibilityRole="button" hitSlop={12}>
              <Text style={[styles.body, { color: c.tint, fontWeight: '600' }]}>Done</Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      )}
    </ScrollView>
  );
}

/** Inset grouped section, like a Settings list. */
export function Section({ header, footer, children, plain }: { header?: string; footer?: string; children: ReactNode; plain?: boolean }) {
  const c = useColors();
  return (
    <View style={styles.section}>
      {header ? <Text style={[styles.header, { color: c.secondaryLabel }]}>{header}</Text> : null}
      <View style={[styles.card, { backgroundColor: c.card }, plain && styles.plainCard]}>{children}</View>
      {footer ? <Text style={[styles.footer, { color: c.secondaryLabel }]}>{footer}</Text> : null}
    </View>
  );
}

export function Row({ label, value, onPress, last, accessory }: { label: string; value?: string; onPress?: () => void; last?: boolean; accessory?: ReactNode }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={value ? `${label}, ${value}` : label}
      style={({ pressed }) => [styles.row, pressed && onPress && { backgroundColor: c.fill }]}>
      <Text style={[styles.body, { color: c.label, flexShrink: 1 }]}>{label}</Text>
      <View style={styles.rowRight}>
        {value !== undefined ? <Text style={[styles.body, { color: c.secondaryLabel }]}>{value}</Text> : null}
        {accessory}
        {onPress ? <SymbolView name="chevron.right" size={13} tintColor={c.secondaryLabel} fallback={<Text style={{ color: c.secondaryLabel }}>›</Text>} /> : null}
      </View>
      {!last && <View style={[styles.separator, { backgroundColor: c.separator }]} />}
    </Pressable>
  );
}

export function ActionRow({ label, onPress, destructive, last }: { label: string; onPress: () => void; destructive?: boolean; last?: boolean }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.fill }]}>
      <Text style={[styles.body, { color: destructive ? c.destructive : c.tint }]}>{label}</Text>
      {!last && <View style={[styles.separator, { backgroundColor: c.separator }]} />}
    </Pressable>
  );
}

/** One-of-many list with a checkmark, like an inline Picker. */
export function ChoiceList<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: (v: T) => string }) {
  const c = useColors();
  return (
    <>
      {options.map((o, i) => (
        <Pressable
          key={o}
          onPress={() => onChange(o)}
          accessibilityRole="radio"
          accessibilityState={{ checked: o === value }}
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.fill }]}>
          <Text style={[styles.body, { color: c.label }]}>{label(o)}</Text>
          {o === value && <SymbolView name="checkmark" size={17} tintColor={c.tint} weight="semibold" fallback={<Text style={{ color: c.tint }}>✓</Text>} />}
          {i < options.length - 1 && <View style={[styles.separator, { backgroundColor: c.separator }]} />}
        </Pressable>
      ))}
    </>
  );
}

/** Wrapping toggle chips. Wraps naturally at large text sizes. */
export function Chips({ options, selected, onChange, swatches }: { options: string[]; selected: string[]; onChange: (v: string[]) => void; swatches?: boolean }) {
  const c = useColors();
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <Pressable
            key={o}
            onPress={() => onChange(on ? selected.filter((s) => s !== o) : [...selected, o])}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={[styles.chip, { backgroundColor: on ? c.tint : c.fill }]}>
            {swatches && <View style={[styles.swatch, { backgroundColor: CLOTHING_COLORS[o], borderColor: c.separator }]} />}
            <Text style={[styles.chipText, { color: on ? c.onTint : c.label }]}>{capitalize(o)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: (v: T) => string }) {
  const c = useColors();
  return (
    <View style={[styles.segmented, { backgroundColor: c.fill }]} accessibilityRole="tablist">
      {options.map((o) => (
        <Pressable
          key={o}
          onPress={() => onChange(o)}
          accessibilityRole="tab"
          accessibilityState={{ selected: o === value }}
          style={[styles.segment, o === value && [styles.segmentOn, { backgroundColor: c.card }]]}>
          <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.segmentText, { color: c.label }, o === value && { fontWeight: '600' }]}>
            {label(o)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Text field that keeps what you type ("32.") and stores a number or null. */
export function NumberRow({ label, value, onChange, last }: { label: string; value: number | null; onChange: (v: number | null) => void; last?: boolean }) {
  const c = useColors();
  const [text, setText] = useState(value === null ? '' : String(value));
  return (
    <View style={styles.row}>
      <Text style={[styles.body, { color: c.label }]}>{label}</Text>
      <TextInput
        value={text}
        onChangeText={(t) => {
          setText(t);
          const n = parseFloat(t.replace(',', '.'));
          onChange(t.trim() === '' || Number.isNaN(n) ? null : n);
        }}
        keyboardType="decimal-pad"
        inputAccessoryViewID={DONE_ACCESSORY_ID}
        placeholder="—"
        placeholderTextColor={c.secondaryLabel as string}
        accessibilityLabel={`${label} in inches`}
        style={[styles.body, styles.input, { color: c.label }]}
      />
      {!last && <View style={[styles.separator, { backgroundColor: c.separator }]} />}
    </View>
  );
}

export function PrimaryButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.primary, { backgroundColor: c.tint, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }]}>
      <Text style={[styles.primaryText, { color: c.onTint }]}>{title}</Text>
    </Pressable>
  );
}

export function SampleBadge() {
  const c = useColors();
  return (
    <View style={[styles.badge, { backgroundColor: c.fill }]}>
      <Text style={[styles.badgeText, { color: c.secondaryLabel }]}>Sample</Text>
    </View>
  );
}

export function EmptyState({ symbol, title, message, action }: { symbol: SFSymbol; title: string; message: string; action?: ReactNode }) {
  const c = useColors();
  return (
    <View style={styles.empty}>
      <SymbolView name={symbol} size={48} tintColor={c.secondaryLabel} fallback={null} />
      <Text style={[styles.emptyTitle, { color: c.label }]}>{title}</Text>
      <Text style={[styles.body, { color: c.secondaryLabel, textAlign: 'center' }]}>{message}</Text>
      {action}
    </View>
  );
}

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const usd = (n: number) => `$${n.toFixed(2)}`;

const styles = StyleSheet.create({
  body: { fontSize: 17 },
  section: { marginTop: 24, marginHorizontal: 16 },
  header: { fontSize: 13, textTransform: 'uppercase', marginLeft: 16, marginBottom: 6 },
  footer: { fontSize: 13, marginHorizontal: 16, marginTop: 6 },
  card: { borderRadius: 10, overflow: 'hidden' },
  plainCard: { padding: 12 },
  row: { minHeight: 44, paddingHorizontal: 16, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },
  separator: { position: 'absolute', left: 16, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
  input: { flex: 1, textAlign: 'right', paddingVertical: 0 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, minHeight: 40 },
  chipText: { fontSize: 15, fontWeight: '500' },
  swatch: { width: 14, height: 14, borderRadius: 7, borderWidth: StyleSheet.hairlineWidth },
  segmented: { flexDirection: 'row', borderRadius: 9, padding: 2 },
  segment: { flex: 1, paddingVertical: 7, borderRadius: 7, alignItems: 'center' },
  segmentOn: { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  segmentText: { fontSize: 13 },
  primary: { borderRadius: 14, minHeight: 50, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  primaryText: { fontSize: 17, fontWeight: '600' },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  empty: { alignItems: 'center', gap: 10, padding: 32, marginTop: 40 },
  emptyTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  accessory: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth },
});

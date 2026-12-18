import * as Haptics from 'expo-haptics';
import { Stack } from 'expo-router';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, View } from 'react-native';

import { ProductCard } from '@/components/product-card';
import { EmptyState, PrimaryButton, Segmented } from '@/components/ui';
import { useColors } from '@/constants/colors';
import { appCatalog } from '@/lib/app-catalog';
import type { PriceTier, Product } from '@/lib/models';
import { ranked, record } from '@/lib/preferences';
import { useStore } from '@/state/store';

type TierFilter = PriceTier | 'all';
const FILTERS = ['all', 'cheap', 'medium', 'expensive'] as const;
const SWIPE_DISTANCE = 120;

export default function Discover() {
  const c = useColors();
  const { state, updateProfile } = useStore();
  const profile = state.profile;
  const [tier, setTier] = useState<TierFilter>(profile.tier);
  useEffect(() => setTier(profile.tier), [profile.tier]);

  const deck = useMemo(
    () => ranked(profile.weights, appCatalog.products, new Set(profile.seenIds), tier === 'all' ? null : tier, profile.gender),
    [profile.weights, profile.seenIds, tier, profile.gender],
  );
  const top = deck[0];

  const swipe = (product: Product, liked: boolean) => {
    Haptics.selectionAsync();
    updateProfile((p) => ({ ...p, weights: record(p.weights, product, liked), seenIds: [...p.seenIds, product.id] }));
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen options={{ title: 'Discover', headerLargeTitleEnabled: false, headerStyle: { backgroundColor: c.background as string } }} />
      <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <Segmented options={FILTERS} value={tier} onChange={setTier} label={(t) => (t === 'all' ? 'All' : t[0].toUpperCase() + t.slice(1))} />
      </View>
      {appCatalog.error ? (
        <EmptyState symbol="exclamationmark.triangle" title="Couldn't load clothes" message={appCatalog.error} />
      ) : top ? (
        <Deck key={top.id} product={top} onSwipe={(liked) => swipe(top, liked)} />
      ) : (
        <EmptyState
          symbol="checkmark.circle"
          title="You've seen everything"
          message="Try another price range, or start over."
          action={<PrimaryButton title="Start over" onPress={() => updateProfile((p) => ({ ...p, seenIds: [] }))} />}
        />
      )}
    </View>
  );
}

function Deck({ product, onSwipe }: { product: Product; onSwipe: (liked: boolean) => void }) {
  const pan = useRef(new Animated.ValueXY()).current;
  const onSwipeRef = useRef(onSwipe);
  onSwipeRef.current = onSwipe;

  const fly = (liked: boolean, dy = 0) =>
    Animated.timing(pan, { toValue: { x: liked ? 600 : -600, y: dy }, duration: 220, useNativeDriver: false }).start(() => onSwipeRef.current(liked));

  const responder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8,
        onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) > SWIPE_DISTANCE) fly(g.dx > 0, g.dy);
          else Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const rotate = pan.x.interpolate({ inputRange: [-300, 0, 300], outputRange: ['-12deg', '0deg', '12deg'] });
  const likeOpacity = pan.x.interpolate({ inputRange: [0, SWIPE_DISTANCE], outputRange: [0, 1], extrapolate: 'clamp' });
  const passOpacity = pan.x.interpolate({ inputRange: [-SWIPE_DISTANCE, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View style={styles.deck}>
      <Animated.View
        {...responder.panHandlers}
        accessibilityHint="Swipe right to like, left to pass, or use the buttons below"
        style={[styles.cardWrap, { transform: [{ translateX: pan.x }, { translateY: Animated.multiply(pan.y, 0.2) }, { rotate }] }]}>
        <ProductCard product={product} />
        <Animated.View pointerEvents="none" style={[styles.stamp, styles.stampLike, { opacity: likeOpacity }]}>
          <SymbolView name="heart.fill" size={44} tintColor="#30d158" fallback={null} />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.stamp, styles.stampPass, { opacity: passOpacity }]}>
          <SymbolView name="xmark" size={44} tintColor="#ff453a" fallback={null} />
        </Animated.View>
      </Animated.View>
      <View style={styles.buttons}>
        <RoundButton symbol="xmark" label="Pass" color="#ff3b30" onPress={() => fly(false)} />
        <RoundButton symbol="heart.fill" label="Like" color="#34c759" onPress={() => fly(true)} />
      </View>
    </View>
  );
}

function RoundButton({ symbol, label, color, onPress }: { symbol: SFSymbol; label: string; color: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.round, { backgroundColor: c.card, transform: [{ scale: pressed ? 0.92 : 1 }] }]}>
      <SymbolView name={symbol} size={28} tintColor={color} weight="bold" fallback={null} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  deck: { flex: 1, padding: 16, gap: 20 },
  cardWrap: { flex: 1 },
  stamp: { position: 'absolute', top: 24, padding: 10, borderRadius: 40, backgroundColor: '#ffffffd9' },
  stampLike: { right: 24 },
  stampPass: { left: 24 },
  buttons: { flexDirection: 'row', justifyContent: 'center', gap: 48, paddingBottom: 8 },
  round: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
});

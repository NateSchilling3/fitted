import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { CLOTHING_COLORS, symbolTintOn, useColors } from '@/constants/colors';
import { CATEGORY_SYMBOLS } from '@/constants/symbols';
import { bestPrice, type Product } from '@/lib/models';
import { capitalize, SampleBadge, usd } from './ui';

export function ProductCard({ product }: { product: Product }) {
  const c = useColors();
  const [first, second] = product.colors.map((x) => CLOTHING_COLORS[x] ?? '#8e8e93');
  return (
    <View style={[styles.card, { backgroundColor: c.card }]} accessible accessibilityLabel={`${product.name}, ${usd(bestPrice(product))}, ${product.styles.join(', ')}, sample item`}>
      <View style={[styles.art, { backgroundColor: first ?? '#8e8e93' }]}>
        {second && <View style={[styles.stripe, { backgroundColor: second }]} />}
        <SymbolView name={CATEGORY_SYMBOLS[product.category]} size={110} tintColor={symbolTintOn(product.colors[0])} style={styles.symbol} fallback={null} />
        <View style={styles.badge}>
          <SampleBadge />
        </View>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: c.label }]}>{product.name}</Text>
        <Text style={[styles.price, { color: c.label }]}>{usd(bestPrice(product))}</Text>
        <Text style={[styles.styles, { color: c.secondaryLabel }]}>{product.styles.map(capitalize).join(' · ')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 24, borderCurve: 'continuous', overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  stripe: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '30%' },
  symbol: { width: 130, height: 130, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 8 },
  badge: { position: 'absolute', top: 14, left: 14 },
  info: { padding: 18, gap: 4 },
  name: { fontSize: 24, fontWeight: '700' },
  price: { fontSize: 17, fontWeight: '600' },
  styles: { fontSize: 15 },
});

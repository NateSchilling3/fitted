import { genderAllows, tierOf, type Gender, type Offer, type PriceTier, type Product } from './models';

export type SearchResult = { id: string; product: Product; offer: Offer };

export function search(query: string, products: Product[], tier: PriceTier | null, gender: Gender): SearchResult[] {
  const tokens = query.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter(Boolean);
  if (tokens.length === 0) return [];

  const results: SearchResult[] = [];
  for (const p of products) {
    if (!genderAllows(gender, p.fit)) continue;
    const fields = [p.name, p.category, ...p.colors, ...p.styles].map((f) => f.toLowerCase());
    const matches = tokens.every((t) => {
      // "tees" should find "Tee": also try the token without a trailing "s".
      const singular = t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : t;
      return fields.some((f) => f.includes(t) || f.includes(singular));
    });
    if (!matches) continue;
    for (const offer of p.offers) {
      if (tier === null || tierOf(offer.price) === tier) results.push({ id: `${p.id}|${offer.store}`, product: p, offer });
    }
  }
  return results.sort((a, b) => a.offer.price - b.offer.price || a.offer.store.localeCompare(b.offer.store));
}

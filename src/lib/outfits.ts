import { genderAllows, NEUTRAL_COLORS, tags, type Category, type ClosetItem, type Gender, type Product } from './models';
import { score as productScore, type TagWeights } from './preferences';

export type Outfit = { id: string; pieces: ClosetItem[]; suggestion: Product | null; score: number };

/** Neutrals go with anything; two colorful pieces need a shared color. */
export function colorsCompatible(a: string[], b: string[]): boolean {
  const colorful = (xs: string[]) => new Set(xs.map((x) => x.toLowerCase()).filter((x) => !NEUTRAL_COLORS.has(x)));
  const ca = colorful(a);
  const cb = colorful(b);
  return ca.size === 0 || cb.size === 0 || [...ca].some((c) => cb.has(c));
}

const fits = (x: { colors: string[] }, pieces: ClosetItem[]) => pieces.every((p) => colorsCompatible(x.colors, p.colors));

function outfitScore(pieces: ClosetItem[], prefs: TagWeights): number {
  const sets = pieces.map((p) => new Set(p.styles.map((s) => s.toLowerCase())));
  const shared = [...sets[0]].filter((s) => sets.every((set) => set.has(s))).length;
  const pref = pieces.flatMap(tags).reduce((sum, t) => sum + (prefs[t] ?? 0), 0);
  return 2 * shared + pref;
}

const byScoreThenId = (a: { score: number; id: string }, b: { score: number; id: string }) =>
  b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

function suggestion(pieces: ClosetItem[], catalog: Product[], prefs: TagWeights, gender: Gender): Product | null {
  const missing: Category = pieces.some((p) => p.category === 'outerwear') ? 'accessory' : 'outerwear';
  const options = catalog
    .filter((p) => p.category === missing && genderAllows(gender, p.fit) && fits(p, pieces))
    .map((p) => ({ p, score: productScore(prefs, p), id: p.id }))
    .sort(byScoreThenId);
  return options[0]?.p ?? null;
}

export function buildOutfits(closet: ClosetItem[], catalog: Product[], prefs: TagWeights, gender: Gender, limit = 10): Outfit[] {
  const of = (c: Category) => closet.filter((i) => i.category === c);
  const candidates: Omit<Outfit, 'suggestion'>[] = [];

  for (const top of of('top'))
    for (const bottom of of('bottom').filter((b) => fits(b, [top])))
      for (const shoes of of('shoes').filter((s) => fits(s, [top, bottom]))) {
        const base = [top, bottom, shoes];
        const layer = of('outerwear')
          .filter((o) => fits(o, base))
          .map((o) => ({ o, score: outfitScore([...base, o], prefs), id: o.id }))
          .sort(byScoreThenId)[0];
        const pieces = layer ? [...base, layer.o] : base;
        candidates.push({ id: pieces.map((p) => p.id).join('+'), pieces, score: outfitScore(pieces, prefs) });
      }

  // Suggestions only for the outfits we keep (scanning the catalog per combination is slow).
  return candidates
    .sort(byScoreThenId)
    .slice(0, limit)
    .map((o) => ({ ...o, suggestion: suggestion(o.pieces, catalog, prefs, gender) }));
}

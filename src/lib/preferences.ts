import { genderAllows, tags, tierOfProduct, type Category, type Gender, type PriceTier, type Product } from './models';

export type TagWeights = Record<string, number>;

export type QuizAnswers = {
  likedStyles: Partial<Record<Category, string[]>>;
  likedColors: string[];
  dislikedColors: string[];
};

export const WEIGHT_LIMIT = 10;
export const WEIGHT_STEP = 1;

export function fromQuiz(a: QuizAnswers): TagWeights {
  const w: TagWeights = {};
  for (const s of new Set(Object.values(a.likedStyles).flat())) if (s) w[`style:${s.toLowerCase()}`] = 3;
  for (const c of a.likedColors) w[`color:${c.toLowerCase()}`] = 3;
  for (const c of a.dislikedColors) w[`color:${c.toLowerCase()}`] = -3;
  return w;
}

export function record(weights: TagWeights, p: Product, liked: boolean): TagWeights {
  const next = { ...weights };
  for (const t of tags(p)) {
    const v = (next[t] ?? 0) + (liked ? WEIGHT_STEP : -WEIGHT_STEP);
    next[t] = Math.min(WEIGHT_LIMIT, Math.max(-WEIGHT_LIMIT, v));
  }
  return next;
}

export function score(weights: TagWeights, p: Product): number {
  return tags(p).reduce((sum, t) => sum + (weights[t] ?? 0), 0);
}

export function ranked(weights: TagWeights, products: Product[], seen: Set<string>, tier: PriceTier | null, gender: Gender): Product[] {
  return products
    .filter((p) => !seen.has(p.id) && genderAllows(gender, p.fit) && (tier === null || tierOfProduct(p) === tier))
    .map((p) => ({ p, s: score(weights, p) }))
    .sort((a, b) => b.s - a.s || (a.p.id < b.p.id ? -1 : a.p.id > b.p.id ? 1 : 0))
    .map((x) => x.p);
}

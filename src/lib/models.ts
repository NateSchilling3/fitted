export const CATEGORIES = ['top', 'bottom', 'outerwear', 'shoes', 'accessory'] as const;
export type Category = (typeof CATEGORIES)[number];

export const FITS = ['men', 'women', 'unisex'] as const;
export type Fit = (typeof FITS)[number];

export const GENDERS = ['men', 'women', 'nonbinary', 'unspecified'] as const;
export type Gender = (typeof GENDERS)[number];

export const TIERS = ['cheap', 'medium', 'expensive'] as const;
export type PriceTier = (typeof TIERS)[number];

export type Offer = {
  store: string;
  price: number; // USD
  shippingDays: number | null;
  inStockNearby: boolean | null;
  url: string | null;
};

export type Product = {
  id: string;
  name: string;
  category: Category;
  fit: Fit;
  colors: string[];
  styles: string[];
  offers: Offer[];
};

export type ClosetItem = {
  id: string;
  category: Category;
  colors: string[];
  styles: string[];
};

export const GENDER_LABELS: Record<Gender, string> = {
  men: 'Men',
  women: 'Women',
  nonbinary: 'Non-binary',
  unspecified: 'Prefer not to say',
};

export const CATEGORY_TITLES: Record<Category, string> = {
  top: 'Tops',
  bottom: 'Bottoms',
  outerwear: 'Outerwear',
  shoes: 'Shoes',
  accessory: 'Accessories',
};

export const STYLE_VOCABULARY = ['casual', 'streetwear', 'classic', 'minimal', 'sporty', 'boho', 'preppy', 'edgy'];
export const COLOR_VOCABULARY = ['black', 'white', 'gray', 'navy', 'beige', 'brown', 'denim', 'red', 'green', 'blue', 'pink', 'yellow', 'purple', 'orange'];
export const NEUTRAL_COLORS = new Set(['black', 'white', 'gray', 'navy', 'beige', 'brown', 'denim']);

/** cheap < $40, medium $40–120, expensive > $120 */
export function tierOf(price: number): PriceTier {
  return price < 40 ? 'cheap' : price <= 120 ? 'medium' : 'expensive';
}

export function genderAllows(g: Gender, f: Fit): boolean {
  if (g === 'men') return f !== 'women';
  if (g === 'women') return f !== 'men';
  return true;
}

export function bestPrice(p: Product): number {
  return Math.min(...p.offers.map((o) => o.price));
}

export function tierOfProduct(p: Product): PriceTier {
  return tierOf(bestPrice(p));
}

export function tags(x: { category: Category; colors: string[]; styles: string[] }): string[] {
  return [`category:${x.category}`, ...x.colors.map((c) => `color:${c.toLowerCase()}`), ...x.styles.map((s) => `style:${s.toLowerCase()}`)];
}

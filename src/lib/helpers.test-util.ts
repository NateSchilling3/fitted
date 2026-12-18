import type { Category, Fit, Product, ClosetItem } from './models';

export function product(id: string, category: Category = 'top', opts: { fit?: Fit; colors?: string[]; styles?: string[]; price?: number } = {}): Product {
  return {
    id, name: id, category, fit: opts.fit ?? 'unisex',
    colors: opts.colors ?? ['black'], styles: opts.styles ?? ['casual'],
    offers: [{ store: 'S', price: opts.price ?? 50, shippingDays: null, inStockNearby: null, url: null }],
  };
}

let n = 0;
export function item(category: Category, colors: string[], styles: string[] = ['casual']): ClosetItem {
  n += 1;
  return { id: `item-${String(n).padStart(4, '0')}`, category, colors, styles };
}

import { sampleProducts } from './catalog';
import type { Product } from './models';

/** Loaded once; screens show `error` instead of crashing if the bundled catalog is bad. */
export const appCatalog: { products: Product[]; error: string | null } = (() => {
  try {
    return { products: sampleProducts(), error: null };
  } catch (e) {
    return { products: [], error: e instanceof Error ? e.message : String(e) };
  }
})();

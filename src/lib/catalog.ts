import { CATEGORIES, FITS, type Product } from './models';
import sample from './sample-catalog.json';

const isStrings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string');

/** Validates untrusted catalog data; throws on anything malformed. */
export function validateCatalog(data: unknown): Product[] {
  if (!Array.isArray(data)) throw new Error('Catalog is not a list');
  for (const p of data) {
    const ok =
      p && typeof p.id === 'string' && typeof p.name === 'string' &&
      CATEGORIES.includes(p.category) && FITS.includes(p.fit) &&
      isStrings(p.colors) && isStrings(p.styles) &&
      Array.isArray(p.offers) && p.offers.length > 0 &&
      p.offers.every((o: any) => o && typeof o.store === 'string' && typeof o.price === 'number');
    if (!ok) throw new Error(`Bad catalog item: ${JSON.stringify(p).slice(0, 80)}`);
  }
  return data as Product[];
}

export function parseCatalog(json: string): Product[] {
  return validateCatalog(JSON.parse(json));
}

export function sampleProducts(): Product[] {
  return validateCatalog(sample);
}

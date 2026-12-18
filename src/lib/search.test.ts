/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { search } from './search';
import type { Product } from './models';

const offer = (store: string, price: number, shippingDays: number | null = null) => ({ store, price, shippingDays, inStockNearby: null, url: null });
const boots: Product = { id: 'boots', name: 'Chelsea Boots', category: 'shoes', fit: 'men', colors: ['black'], styles: ['classic'], offers: [offer('B', 90), offer('A', 70, 3)] };
const tee: Product = { id: 'tee', name: 'Plain Tee', category: 'top', fit: 'women', colors: ['black'], styles: ['casual'], offers: [offer('A', 15)] };
const ids = (q: string, g: Parameters<typeof search>[3] = 'unspecified') => new Set(search(q, [boots, tee], null, g).map((r) => r.product.id));

test('search matches all tokens', () => {
  assert.deepEqual(ids('black boots'), new Set(['boots']));
  assert.equal(search('black', [boots, tee], null, 'unspecified').length, 3);
  assert.equal(search('shoes', [boots, tee], null, 'unspecified').length, 2);
});

test('search normalizes query', () => {
  const a = search('  BLACK,  boots! ', [boots, tee], null, 'unspecified');
  assert.deepEqual(a, search('black boots', [boots, tee], null, 'unspecified'));
  assert.ok(a.length > 0);
  assert.deepEqual(search('   ', [boots, tee], null, 'unspecified'), []);
  assert.deepEqual(search('?!', [boots, tee], null, 'unspecified'), []);
});

test('one result per offer sorted by price', () => {
  const r = search('boots', [boots], null, 'unspecified');
  assert.deepEqual(r.map((x) => x.offer.store), ['A', 'B']);
  assert.deepEqual(r.map((x) => x.id), ['boots|A', 'boots|B']);
});

test('tier filters by offer price', () => {
  const pricey: Product = { id: 'p', name: 'Boots', category: 'shoes', fit: 'unisex', colors: [], styles: [], offers: [offer('A', 100), offer('B', 150)] };
  assert.deepEqual(search('boots', [pricey], 'expensive', 'unspecified').map((r) => r.offer.store), ['B']);
});

test('plural tokens match singular names', () => {
  assert.deepEqual(ids('black boot'), new Set(['boots']));
  assert.deepEqual(ids('black tees'), new Set(['tee']));
});

test('search filters gender', () => {
  assert.deepEqual(ids('black', 'women'), new Set(['tee']));
  assert.deepEqual(ids('black', 'men'), new Set(['boots']));
});

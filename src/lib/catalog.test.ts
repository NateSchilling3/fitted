/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, FITS, TIERS, tierOf, genderAllows, tags, STYLE_VOCABULARY, COLOR_VOCABULARY, bestPrice, tierOfProduct } from './models';
import { sampleProducts, parseCatalog } from './catalog';

test('sample catalog loads', () => {
  const products = sampleProducts();
  assert.ok(products.length >= 60);
  for (const c of CATEGORIES) for (const f of FITS)
    assert.ok(products.some((p) => p.category === c && p.fit === f), `missing ${c} ${f}`);
  assert.deepEqual(new Set(products.map(tierOfProduct)), new Set(TIERS));
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  for (const p of products) {
    assert.ok(p.offers.length > 0, p.id);
    assert.ok(p.colors.every((c) => COLOR_VOCABULARY.includes(c)), p.id);
    assert.ok(p.styles.every((s) => STYLE_VOCABULARY.includes(s)), p.id);
  }
});

test('tier boundaries', () => {
  assert.equal(tierOf(39.99), 'cheap');
  assert.equal(tierOf(40), 'medium');
  assert.equal(tierOf(120), 'medium');
  assert.equal(tierOf(120.01), 'expensive');
});

test('malformed catalog throws', () => {
  assert.throws(() => parseCatalog('{oops'));
  assert.throws(() => parseCatalog('{"not":"a list"}'));
  assert.throws(() => parseCatalog('[{"id":"x"}]'));
});

test('gender allows', () => {
  assert.ok(genderAllows('men', 'men'));
  assert.ok(genderAllows('men', 'unisex'));
  assert.ok(!genderAllows('men', 'women'));
  assert.ok(genderAllows('women', 'women'));
  assert.ok(genderAllows('women', 'unisex'));
  assert.ok(!genderAllows('women', 'men'));
  for (const g of ['nonbinary', 'unspecified'] as const) assert.ok(FITS.every((f) => genderAllows(g, f)));
});

test('tags lowercased', () => {
  assert.deepEqual(tags({ category: 'top', colors: ['Black'], styles: ['Casual'] }), ['category:top', 'color:black', 'style:casual']);
  assert.deepEqual(tags({ category: 'shoes', colors: ['White'], styles: [] }), ['category:shoes', 'color:white']);
});

test('best price is the cheapest offer', () => {
  const p = sampleProducts()[0];
  assert.equal(bestPrice(p), Math.min(...p.offers.map((o) => o.price)));
});

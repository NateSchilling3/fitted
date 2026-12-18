/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildOutfits, colorsCompatible } from './outfits';
import { item, product } from './helpers.test-util';

const basics = [item('top', ['black']), item('bottom', ['denim']), item('shoes', ['white'])];

test('no outfits without required categories', () => {
  assert.deepEqual(buildOutfits([], [], {}, 'unspecified'), []);
  assert.deepEqual(buildOutfits(basics.slice(0, 2), [], {}, 'unspecified'), []);
  assert.equal(buildOutfits(basics, [], {}, 'unspecified').length, 1);
});

test('clashing colors excluded', () => {
  const closet = [item('top', ['red']), item('bottom', ['green']), item('shoes', ['white'])];
  assert.deepEqual(buildOutfits(closet, [], {}, 'unspecified'), []);
  assert.ok(!colorsCompatible(['red'], ['green']));
  assert.ok(colorsCompatible(['red', 'black'], ['red']));
});

test('neutrals match anything', () => {
  assert.ok(colorsCompatible(['navy', 'white'], ['orange']));
  const closet = [item('top', ['pink']), item('bottom', ['gray']), item('shoes', ['black'])];
  assert.equal(buildOutfits(closet, [], {}, 'unspecified').length, 1);
});

test('shared style scores higher', () => {
  const edgyTop = item('top', ['black'], ['edgy']);
  const r = buildOutfits([...basics, edgyTop], [], {}, 'unspecified');
  assert.equal(r.length, 2);
  assert.equal(r[0].pieces[0], basics[0]);
  assert.ok(r[0].score > r[1].score);
});

test('outerwear added when compatible', () => {
  const jacket = item('outerwear', ['brown']);
  const r = buildOutfits([...basics, jacket], [], {}, 'unspecified');
  assert.equal(r[0].pieces.length, 4);
  assert.ok(r[0].pieces.includes(jacket));
});

test('suggestion fills missing category', () => {
  const catalog = [product('coat', 'outerwear', { colors: ['beige'] }), product('hat', 'accessory', { colors: ['black'] })];
  assert.equal(buildOutfits(basics, catalog, {}, 'unspecified')[0].suggestion?.id, 'coat');
  const withJacket = buildOutfits([...basics, item('outerwear', ['black'])], catalog, {}, 'unspecified');
  assert.equal(withJacket[0].suggestion?.id, 'hat');
});

test('suggestion respects gender', () => {
  const catalog = [product('womens-coat', 'outerwear', { fit: 'women', colors: ['beige'] })];
  assert.equal(buildOutfits(basics, catalog, {}, 'men')[0].suggestion, null);
  assert.equal(buildOutfits(basics, catalog, {}, 'women')[0].suggestion?.id, 'womens-coat');
});

test('limit', () => {
  const tops = Array.from({ length: 5 }, () => item('top', ['black']));
  assert.equal(buildOutfits([...tops, item('bottom', ['denim']), item('shoes', ['white'])], [], {}, 'unspecified', 3).length, 3);
});

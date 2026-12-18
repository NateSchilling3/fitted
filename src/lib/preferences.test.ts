/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromQuiz, record, score, ranked, WEIGHT_LIMIT } from './preferences';
import { product } from './helpers.test-util';

test('quiz seeds weights', () => {
  const w = fromQuiz({ likedStyles: { top: ['streetwear'], shoes: ['streetwear'] }, likedColors: ['black'], dislikedColors: ['pink'] });
  assert.equal(w['style:streetwear'], 3);
  assert.equal(w['color:black'], 3);
  assert.equal(w['color:pink'], -3);
});

test('swipe adjusts all tags', () => {
  const p = product('a', 'top', { colors: ['red'], styles: ['edgy'] });
  let w = record({}, p, true);
  assert.deepEqual(w, { 'category:top': 1, 'color:red': 1, 'style:edgy': 1 });
  w = record(record(w, p, false), p, false);
  assert.equal(w['style:edgy'], -1);
});

test('record does not mutate its input', () => {
  const before = { 'style:casual': 2 };
  record(before, product('a'), true);
  assert.deepEqual(before, { 'style:casual': 2 });
});

test('weights clamp', () => {
  let w = {};
  const p = product('a');
  for (let i = 0; i < 15; i++) w = record(w, p, true);
  assert.equal((w as Record<string, number>)['style:casual'], WEIGHT_LIMIT);
  for (let i = 0; i < 30; i++) w = record(w, p, false);
  assert.equal((w as Record<string, number>)['style:casual'], -WEIGHT_LIMIT);
});

test('ranked orders by score then id', () => {
  const w = { 'style:edgy': 5 };
  const ps = [product('b'), product('a'), product('z', 'top', { styles: ['edgy'] })];
  assert.deepEqual(ranked(w, ps, new Set(), null, 'unspecified').map((p) => p.id), ['z', 'a', 'b']);
  assert.equal(score(w, ps[2]), 5);
});

test('ranked filters tier', () => {
  const ps = [product('cheap', 'top', { price: 10 }), product('mid', 'top', { price: 80 }), product('pricey', 'top', { price: 300 })];
  assert.deepEqual(ranked({}, ps, new Set(), 'cheap', 'unspecified').map((p) => p.id), ['cheap']);
  assert.equal(ranked({}, ps, new Set(), null, 'unspecified').length, 3);
});

test('ranked filters gender', () => {
  const ps = [product('m', 'top', { fit: 'men' }), product('w', 'top', { fit: 'women' }), product('u', 'top', { fit: 'unisex' })];
  assert.deepEqual(ranked({}, ps, new Set(), null, 'men').map((p) => p.id), ['m', 'u']);
  assert.deepEqual(ranked({}, ps, new Set(), null, 'women').map((p) => p.id), ['u', 'w']);
  assert.equal(ranked({}, ps, new Set(), null, 'nonbinary').length, 3);
});

test('ranked excludes seen', () => {
  const ps = [product('a'), product('b')];
  assert.deepEqual(ranked({}, ps, new Set(['a']), null, 'unspecified').map((p) => p.id), ['b']);
  assert.deepEqual(ranked({}, ps, new Set(['a', 'b']), null, 'unspecified'), []);
});

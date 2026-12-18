/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, serialize, deserialize, clearInvalidSizes, chartFor } from './store';
import { sizesFor } from './sizes';

test('state survives a save and reload', () => {
  const s = defaultState();
  s.profile.gender = 'women';
  s.profile.waistIn = 28.5;
  s.profile.seenIds = ['a', 'b'];
  s.profile.weights = { 'style:boho': 4 };
  s.closet.push({ id: 'x', category: 'top', colors: ['red'], styles: [], imageUri: 'file:///x.jpg', createdAt: 1 });
  assert.deepEqual(deserialize(serialize(s)), s);
});

test('missing or corrupt saved data gives defaults', () => {
  assert.deepEqual(deserialize(null), defaultState());
  assert.deepEqual(deserialize('{oops'), defaultState());
  assert.deepEqual(deserialize('"hello"'), defaultState());
});

test('older saved data gets new fields filled in', () => {
  const s = deserialize(JSON.stringify({ profile: { onboarded: true, gender: 'men' }, closet: [] }));
  assert.equal(s.profile.onboarded, true);
  assert.equal(s.profile.gender, 'men');
  assert.equal(s.profile.tier, 'medium');
  assert.deepEqual(s.profile.seenIds, []);
});

test('size chart follows gender, or the chosen chart', () => {
  const p = defaultState().profile;
  assert.equal(chartFor({ ...p, gender: 'men' }), 'men');
  assert.equal(chartFor({ ...p, gender: 'women', sizeChart: 'men' }), 'women');
  assert.equal(chartFor({ ...p, gender: 'nonbinary', sizeChart: 'men' }), 'men');
});

test('switching charts clears sizes from the other chart', () => {
  const p = { ...defaultState().profile, gender: 'women' as const, topSize: 'XXL', bottomSize: '32x30', shoeSize: '8' };
  const cleared = clearInvalidSizes(p);
  assert.equal(cleared.topSize, '');
  assert.equal(cleared.bottomSize, '');
  assert.equal(cleared.shoeSize, '8');
});

test('US size charts', () => {
  assert.deepEqual(sizesFor('women').tops, ['XS', 'S', 'M', 'L', 'XL']);
  assert.equal(sizesFor('women').bottoms[0], '0');
  assert.equal(sizesFor('women').bottoms.at(-1), '16');
  assert.ok(sizesFor('men').bottoms.includes('32x30'));
  assert.deepEqual([sizesFor('men').shoes[0], sizesFor('men').shoes[1], sizesFor('men').shoes.at(-1)], ['7', '7.5', '14']);
  assert.deepEqual([sizesFor('women').shoes[0], sizesFor('women').shoes.at(-1)], ['5', '12']);
});

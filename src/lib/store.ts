import type { ClosetItem, Gender, PriceTier } from './models';
import type { TagWeights } from './preferences';
import { sizesFor, type SizeChart } from './sizes';

export type Profile = {
  onboarded: boolean;
  gender: Gender;
  sizeChart: SizeChart; // used only for non-binary / prefer not to say
  topSize: string;
  bottomSize: string;
  shoeSize: string;
  chestIn: number | null;
  waistIn: number | null;
  hipsIn: number | null;
  inseamIn: number | null;
  zip: string;
  tier: PriceTier;
  weights: TagWeights;
  seenIds: string[];
};

export type OwnedItem = ClosetItem & { imageUri: string | null; createdAt: number };

export type AppState = { profile: Profile; closet: OwnedItem[] };

export function defaultState(): AppState {
  return {
    profile: {
      onboarded: false, gender: 'unspecified', sizeChart: 'women',
      topSize: '', bottomSize: '', shoeSize: '',
      chestIn: null, waistIn: null, hipsIn: null, inseamIn: null,
      zip: '', tier: 'medium', weights: {}, seenIds: [],
    },
    closet: [],
  };
}

export function serialize(s: AppState): string {
  return JSON.stringify(s);
}

/** Never throws: corrupt or missing data falls back to defaults, older data gets new fields filled in. */
export function deserialize(json: string | null): AppState {
  const fresh = defaultState();
  if (!json) return fresh;
  try {
    const raw = JSON.parse(json);
    if (!raw || typeof raw !== 'object') return fresh;
    return {
      profile: { ...fresh.profile, ...(raw.profile ?? {}) },
      closet: Array.isArray(raw.closet) ? raw.closet : [],
    };
  } catch {
    return fresh;
  }
}

export function chartFor(p: Profile): SizeChart {
  return p.gender === 'men' || p.gender === 'women' ? p.gender : p.sizeChart;
}

/** A size from the other chart (e.g. "32x30" after switching to women's) would show as blank; clear it instead. */
export function clearInvalidSizes(p: Profile): Profile {
  const chart = sizesFor(chartFor(p));
  return {
    ...p,
    topSize: chart.tops.includes(p.topSize) ? p.topSize : '',
    bottomSize: chart.bottoms.includes(p.bottomSize) ? p.bottomSize : '',
    shoeSize: chart.shoes.includes(p.shoeSize) ? p.shoeSize : '',
  };
}

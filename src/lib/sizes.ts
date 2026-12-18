export type SizeChart = 'men' | 'women';

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);

/** US size charts. */
export function sizesFor(chart: SizeChart): { tops: string[]; bottoms: string[]; shoes: string[] } {
  if (chart === 'women') {
    return {
      tops: ['XS', 'S', 'M', 'L', 'XL'],
      bottoms: range(0, 16, 2).map(String),
      shoes: range(5, 12, 0.5).map(String),
    };
  }
  return {
    tops: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    bottoms: range(28, 40, 2).flatMap((waist) => [30, 32, 34].map((inseam) => `${waist}x${inseam}`)),
    shoes: range(7, 14, 0.5).map(String),
  };
}

import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
import { readAmount, readTyped } from './typed';

const names: Record<string, string> = {
  tuk: 'Three-wheeler', bus: 'Bus', tea: 'Tea', short_eats: 'Short eats', meal: 'Meal', petrol: 'Petrol',
  vendor: 'Vendor', parking: 'Parking', other: 'Other',
};
const tiles = [
  ...Object.keys(names).map((key) => ({ id: key, key, label: null as string | null })),
  { id: 'mine', key: null, label: 'Canteen coffee' },
];
const nameOf = (t: (typeof tiles)[number]) => t.label ?? names[t.key!]!;
const read = (s: string) => {
  const r = readTyped(s, tiles, nameOf);
  return [r.tile?.id ?? null, r.amount, r.note];
};

describe('the typed line', () => {
  it('reads English, Singlish and Sinhala', () => {
    expect(read('tuk 350')).toEqual(['tuk', 350, null]);
    expect(read('350 tuk')).toEqual(['tuk', 350, null]);
    expect(read('three wheeler 400')).toEqual(['tuk', 400, null]);
    expect(read('kiri te 120')).toEqual(['tea', 120, null]);
    expect(read('බස් 60')).toEqual(['bus', 60, null]);
    expect(read('තේ 100')).toEqual(['tea', 100, null]);
    expect(read('ත්‍රීවීල් 300')).toEqual(['tuk', 300, null]);
    expect(read('ත්රීවීල් 300')).toEqual(['tuk', 300, null]); // typed without the joiner
    expect(read('kottu 950')).toEqual(['meal', 950, null]);
  });
  it('the longest phrase wins, and leftover words become the note', () => {
    expect(read('short eats 240')).toEqual(['short_eats', 240, null]);
    expect(read('tea 100 at the canteen')).toEqual(['tea', 100, 'at the canteen']);
    expect(read('tuk 350 to hospital')).toEqual(['tuk', 350, 'to hospital']);
  });
  it("the person's own tile names come first", () => {
    expect(read('canteen coffee 150')).toEqual(['mine', 150, null]);
  });
  it('reads amounts the way people write them', () => {
    expect(readAmount('Rs. 1,250')?.amount).toBe(1250);
    expect(readAmount('රු 60')?.amount).toBe(60);
    expect(readAmount('350/-')?.amount).toBe(350);
    expect(readAmount('1.5k')?.amount).toBe(1500);
    expect(readAmount('99.50')?.amount).toBe(99.5);
    expect(readAmount('tea')).toBeNull();
  });
  it('no tile or no amount: says so, guesses nothing', () => {
    expect(read('xyz 300')).toEqual([null, 300, null]);
    expect(read('tea')).toEqual(['tea', null, null]);
    expect(read('')).toEqual([null, null, null]);
  });
});

describe('litres after a Petrol entry', () => {
  it('reads a sensible fill, nothing else', async () => {
    const { readLitres } = await import('@/components/quick/LitresSheet');
    expect(readLitres('20')).toBe(20);
    expect(readLitres('18.5')).toBe(18.5);
    expect(readLitres('18,5')).toBe(18.5);
    expect(readLitres('0')).toBeNull();
    expect(readLitres('500')).toBeNull();
    expect(readLitres('abc')).toBeNull();
  });
});

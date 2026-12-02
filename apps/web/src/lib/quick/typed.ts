// Quick spend's typed line (v0.13.2, promised in Phase 12 as 0.12.1): "tuk 350", "tea 100 canteen",
// "බස් 60", "kiri te 120" → a tile, an amount and (whatever words are left) a note. Fixed rules, no AI:
// the person's own tile names first, then a word list per starter tile in English, Singlish and
// Sinhala. Pure, so it is unit-tested.

export interface TypedTile {
  id: string;
  key: string | null;
  /** The person's own name for the tile (null = the starter name). */
  label: string | null;
}

export interface Typed<T extends TypedTile> {
  tile: T | null;
  amount: number | null;
  note: string | null;
}

/** Words for each starter tile. A phrase is matched as whole words, in order. */
export const STARTER_WORDS: Record<string, string[]> = {
  tuk: ['tuk', 'tuktuk', 'tuk tuk', 'three wheeler', 'threewheeler', 'three-wheeler', 'three wheel', '3 wheeler', '3wheeler', 'trishaw', 'wheel', 'ත්‍රීවීල්', 'ත්‍රී වීල්', 'ත්‍රීරෝද', 'ටුක්'],
  bus: ['bus', 'bas', 'බස්'],
  tea: ['tea', 'te', 'tey', 'plain tea', 'kiri te', 'kiri tea', 'milk tea', 'coffee', 'kopi', 'තේ', 'කිරි තේ', 'කෝපි'],
  short_eats: ['short eats', 'shorteats', 'short eat', 'roll', 'rolls', 'patty', 'patties', 'pastry', 'vadai', 'wade', 'wadai', 'bun', 'buns', 'cutlet', 'cutlets', 'samosa', 'ෂෝට් ඊට්ස්', 'රෝල්', 'වඩේ', 'පැටිස්', 'බනිස්', 'කට්ලට්'],
  meal: ['meal', 'lunch', 'dinner', 'breakfast', 'rice', 'rice and curry', 'kottu', 'bath', 'kema', 'kaema', 'food', 'කෑම', 'බත්', 'කොත්තු', 'උදේ කෑම', 'දවල් කෑම', 'රෑ කෑම'],
  petrol: ['petrol', 'fuel', 'පෙට්‍රල්', 'ඉන්ධන'],
  vendor: ['vendor', 'veg', 'vegetables', 'fruit', 'fruits', 'kade', 'එළවළු', 'පළතුරු', 'කඩේ', 'වෙළෙන්දා'],
  parking: ['parking', 'park', 'පාකිං'],
  other: ['other', 'වෙනත්'],
  train: ['train', 'rail', 'kochchiya', 'කෝච්චිය', 'දුම්රිය'],
  water: ['water', 'bottle', 'වතුර'],
  pharmacy: ['pharmacy', 'medicine', 'tablets', 'behet', 'බෙහෙත්', 'ෆාමසිය'],
  donation: ['donation', 'dana', 'pin', 'charity', 'පිං', 'දන්', 'පරිත්‍යාග'],
  gave: ['gave', 'gave cash', 'දුන්නා'],
};

/** Lower case, NFKC, Sinhala joiners (ZWJ / ZWNJ) dropped so "ත්‍රී" and "ත්රී" are the same. */
export function foldWord(s: string): string {
  return s.normalize('NFKC').toLowerCase().replace(/[‌‍]/g, '');
}

const tokensOf = (s: string) =>
  foldWord(s)
    .replace(/[,.;:!?()"'/]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

/** "350", "1,200", "Rs. 350", "රු 60", "350/-", "1.5k" → rupees; null when there is no amount. */
export function readAmount(text: string): { amount: number; start: number; end: number } | null {
  const re = /(?:(?:rs|lkr|රු)\.?\s*)?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?\s*(k\b|\/-)?/gi;
  for (const m of text.matchAll(re)) {
    const whole = Number(m[1]!.replace(/,/g, ''));
    let amount = whole + (m[2] ? Number(`0.${m[2]}`) : 0);
    if (m[3]?.toLowerCase() === 'k') amount *= 1000;
    if (amount > 0) return { amount: Math.round(amount * 100) / 100, start: m.index!, end: m.index! + m[0].length };
  }
  return null;
}

/**
 * Read a typed line. `tiles` in the order they are shown (that order breaks ties); `nameOf` gives a
 * tile's shown name (the person's own or the translated starter name), which is matched too.
 */
export function readTyped<T extends TypedTile>(text: string, tiles: readonly T[], nameOf: (t: T) => string): Typed<T> {
  const found = readAmount(text);
  const rest = found ? text.slice(0, found.start) + ' ' + text.slice(found.end) : text;
  const words = tokensOf(rest);

  let best: { tile: T; at: number; len: number; chars: number } | null = null;
  tiles.forEach((tile, order) => {
    const phrases = [nameOf(tile), ...(tile.label ? [tile.label] : []), ...(tile.key ? (STARTER_WORDS[tile.key] ?? []) : [])];
    for (const phrase of phrases) {
      const p = tokensOf(phrase);
      if (p.length === 0) continue;
      for (let i = 0; i + p.length <= words.length; i++) {
        if (!p.every((w, j) => words[i + j] === w)) continue;
        const chars = p.join(' ').length;
        // The longest phrase wins ("short eats" over "short"); then the tile shown first.
        if (!best || chars > best.chars || (chars === best.chars && order < tiles.indexOf(best.tile))) {
          best = { tile, at: i, len: p.length, chars };
        }
      }
    }
  });

  const chosen = best as { tile: T; at: number; len: number } | null;
  const left = chosen ? [...words.slice(0, chosen.at), ...words.slice(chosen.at + chosen.len)] : words;
  return {
    tile: chosen?.tile ?? null,
    amount: found?.amount ?? null,
    note: chosen && left.length ? left.join(' ').slice(0, 200) : null,
  };
}

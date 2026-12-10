// One product or printed name in Insights › Spending (v0.14.1): what the old ledger's product card
// showed — quantity, the price of each purchase, and the price at each shop — worked out from the
// bill lines the view already reads. Pure.

export interface ItemLine {
  line_id: string;
  transaction_id: string;
  occurred_on: string;
  amount: number;
  qty: number | null;
  unit_text: string | null;
  merchant_name: string | null;
}

export interface ItemSummary {
  /** Total quantity, only when every line has one and they share one unit. */
  quantity: number | null;
  /** That unit as written on the bills ('' when the bills give none). */
  unit: string | null;
  /** Rs per unit for each purchase, oldest first (only when the units agree). */
  points: Array<{ line: ItemLine; price: number }>;
  /** Weighted average Rs per unit over those purchases. */
  average: number | null;
  /** Average Rs per unit at each shop, cheapest first, with how much cheaper than the dearest. */
  shops: Array<{ name: string | null; price: number; purchases: number; cheaperPct: number | null }>;
}

const unitKey = (u: string | null) => (u ?? '').trim().toLowerCase();

export function itemSummary(lines: readonly ItemLine[]): ItemSummary {
  const priced = lines.filter((l) => l.qty !== null && l.qty > 0 && l.amount > 0);
  const units = new Set(priced.map((l) => unitKey(l.unit_text)));
  const oneUnit = units.size === 1;
  // The usual spelling of that unit on the bills ("pcs" over a one-off "PCS").
  const spellings = new Map<string, number>();
  for (const l of priced) spellings.set((l.unit_text ?? '').trim(), (spellings.get((l.unit_text ?? '').trim()) ?? 0) + 1);
  const unit = oneUnit
    ? [...spellings].sort((a, b) => b[1] - a[1] || Number(a[0] !== a[0].toLowerCase()) - Number(b[0] !== b[0].toLowerCase()))[0]![0]
    : null;
  const allHaveQty = lines.length > 0 && priced.length === lines.filter((l) => l.amount > 0).length;
  const quantity = oneUnit && allHaveQty ? Math.round(priced.reduce((s, l) => s + l.qty!, 0) * 10000) / 10000 : null;
  if (!oneUnit) return { quantity: null, unit: null, points: [], average: null, shops: [] };

  const points = [...priced]
    .sort((a, b) => a.occurred_on.localeCompare(b.occurred_on) || a.line_id.localeCompare(b.line_id))
    .map((line) => ({ line, price: Math.round((line.amount / line.qty!) * 100) / 100 }));
  const qty = priced.reduce((s, l) => s + l.qty!, 0);
  const average = qty > 0 ? Math.round((priced.reduce((s, l) => s + l.amount, 0) / qty) * 100) / 100 : null;

  const byShop = new Map<string, { name: string | null; amount: number; qty: number; purchases: number }>();
  for (const l of priced) {
    const k = l.merchant_name ?? '';
    const s = byShop.get(k) ?? { name: l.merchant_name, amount: 0, qty: 0, purchases: 0 };
    s.amount += l.amount;
    s.qty += l.qty!;
    s.purchases += 1;
    byShop.set(k, s);
  }
  const rows = [...byShop.values()].map((s) => ({ name: s.name, price: Math.round((s.amount / s.qty) * 100) / 100, purchases: s.purchases }));
  const dearest = Math.max(0, ...rows.map((r) => r.price));
  const shops = rows
    .sort((a, b) => a.price - b.price || (a.name ?? '').localeCompare(b.name ?? ''))
    .map((r) => ({ ...r, cheaperPct: rows.length > 1 && r.price < dearest ? Math.round((1 - r.price / dearest) * 100) : null }));
  return { quantity, unit, points, average, shops };
}

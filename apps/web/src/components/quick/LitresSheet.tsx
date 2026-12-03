// "+ litres" after a Petrol entry (v0.13.2, promised in the Phase 12 plan): the litres go onto the
// entry's line (qty + unit L), so the database works out the price per litre itself
// (transaction_line.price_per_base, rule 4). The entry is changed through rpc_save_transaction like
// any edit (rule 1): same fingerprint, same line fingerprint, nothing else changes. Online only.
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet } from '@/components/ui/sheet';
import type { Json } from '@/lib/db.types';
import { formatLKR } from '@/lib/money/format';
import { invalidateMoney } from '@/lib/money/queries';
import { supabase } from '@/lib/supabase';

/** Litres as typed ("20", "18.5", "18,5") → a number, or null when it isn't a sensible fill. */
export function readLitres(text: string): number | null {
  const s = text.trim().replace(',', '.');
  if (!/^\d{1,3}(\.\d{1,3})?$/.test(s)) return null;
  const n = Number(s);
  return n > 0 && n <= 200 ? n : null;
}

export default function LitresSheet({ householdId, transactionId, onClose }: { householdId: string; transactionId: string; onClose: () => void }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [text, setText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const tx = useQuery({
    queryKey: ['quick-litres', transactionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('money_transaction')
        .select('id, type, account_id, payee_text, occurred_on, occurred_at, notes, total, fingerprint, transaction_line (raw_name, category_id, qty, unit_text, amount, fingerprint, line_no)')
        .eq('id', transactionId)
        .single();
      if (error) throw error;
      return data;
    },
  });
  const line = tx.data?.transaction_line.length === 1 ? tx.data.transaction_line[0]! : null;
  const value = text ?? (line?.qty && /^l$/i.test(line.unit_text ?? '') ? String(line.qty) : '');
  const litres = readLitres(value);
  const perLitre = litres && line ? line.amount / litres : null;

  async function save() {
    if (!tx.data || !line || !litres) return;
    setBusy(true);
    try {
      const d = tx.data;
      const { error } = await supabase.rpc('rpc_save_transaction', {
        p: {
          id: d.id, household_id: householdId, type: d.type, account_id: d.account_id, payee_text: d.payee_text,
          occurred_on: d.occurred_on, occurred_at: d.occurred_at, notes: d.notes, total: d.total,
          lines: [{
            raw_name: line.raw_name, category_id: line.category_id, qty: litres, unit_text: 'L',
            amount: line.amount, destiny: 'expense', fingerprint: line.fingerprint,
          }],
        } as unknown as Json,
      });
      if (error) throw error;
      await invalidateMoney(qc, householdId);
      toast.success(t('quick.litres.saved', { litres, price: formatLKR(line.amount / litres) }));
      onClose();
    } catch {
      toast.error(t('quick.litres.failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet open onClose={onClose} title={t('quick.litres.title')}>
      {tx.isError ? (
        <p className="text-[14px] text-muted">{t('quick.litres.failed')}</p>
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <label className="flex items-center gap-3">
            <Input
              autoFocus
              inputMode="decimal"
              aria-label={t('quick.litres.title')}
              placeholder="20"
              value={value}
              onChange={(e) => setText(e.target.value)}
              className="tabular w-32 font-mono text-[20px]"
              data-testid="quick-litres-input"
            />
            <span className="text-[15px] text-muted">L</span>
          </label>
          <p className="tabular text-[13.5px] text-muted" aria-live="polite">
            {perLitre !== null ? t('quick.litres.per', { price: formatLKR(perLitre) }) : t('quick.litres.hint')}
          </p>
          <Button type="submit" disabled={busy || !litres || !line} data-testid="quick-litres-save">
            {t('common.save')}
          </Button>
        </form>
      )}
    </Sheet>
  );
}

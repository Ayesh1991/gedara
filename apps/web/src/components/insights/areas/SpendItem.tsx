// The product card at the bill-lines level of Insights › Spending (v0.14.1), like the old ledger's:
// total spent · purchases · quantity, the price of each purchase over time, and the price at each
// shop — for pantry-linked products and for names printed on bills alike.
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { StatTile } from '@/components/aurora/StatTile';
import { BarList, LineChart } from '@/components/insights/charts';
import type { InsightsSearch } from '@/lib/insights/drill';
import { itemSummary, type ItemLine } from '@/lib/insights/item';
import type { SpendGroup } from '@/lib/insights/queries';
import { formatLKR } from '@/lib/money/format';
import { formatDay } from '@/lib/time';
import { areaTo, Empty, lkr, Section } from './common';

export function SpendItem({
  group,
  lines,
  truncated,
  search,
  locale,
}: {
  group: SpendGroup | undefined;
  lines: ItemLine[];
  truncated: boolean;
  search: InsightsSearch;
  locale: string;
}) {
  const { t } = useTranslation();
  const s = itemSummary(lines);
  const per = (v: number) => (s.unit ? t('insights.item.perUnit', { price: formatLKR(v), unit: s.unit }) : formatLKR(v));
  const year = new Date().getFullYear().toString();
  return (
    <div className="flex flex-col gap-4" data-testid="spend-item">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <StatTile label={t('insights.item.total')} value={<span className="tabular">{lkr(group?.amount ?? 0)}</span>} />
        <StatTile label={t('insights.item.purchases')} value={<span className="tabular">{group?.bills ?? lines.length}</span>} />
        <StatTile
          label={t('insights.item.quantity')}
          empty={s.quantity === null}
          value={<span className="tabular">{s.quantity === null ? '—' : `${s.quantity.toLocaleString(locale)} ${s.unit ?? ''}`.trim()}</span>}
        />
      </div>

      <Section title={t('insights.item.priceTrend')} action={s.average !== null ? <span className="tabular text-[13px] text-muted">{t('insights.item.average', { price: per(s.average) })}</span> : undefined}>
        {s.points.length >= 2 ? (
          <LineChart
            label={t('insights.item.priceTrend')}
            format={(v) => formatLKR(v)}
            points={s.points.map((p) => ({
              key: p.line.line_id,
              label: formatDay(p.line.occurred_on, locale, year),
              value: p.price,
              to: { to: '/money/tx/$txId', params: { txId: p.line.transaction_id }, search: { line: p.line.line_id } },
            }))}
          />
        ) : (
          <Empty>{s.unit === null && lines.some((l) => l.qty) ? t('insights.item.mixedUnits') : t('insights.item.fewPrices')}</Empty>
        )}
      </Section>

      {s.shops.length > 0 && (
        <Section
          title={t('insights.item.byShop')}
          action={
            search.product ? (
              <Link to="/insights/$area" params={{ area: 'prices' }} search={{ product: search.product, from: search.from, to: search.to }} className="text-[13px] text-accent-b hover:underline">
                {t('insights.item.morePrices')}
              </Link>
            ) : undefined
          }
        >
          <BarList
            label={t('insights.item.byShop')}
            format={(v) => formatLKR(v)}
            rows={s.shops.map((x) => ({
              key: x.name ?? 'none',
              label: x.name ?? t('insights.noShop'),
              sub: [t('insights.item.timesBought', { count: x.purchases }), x.cheaperPct ? t('insights.item.cheaper', { pct: x.cheaperPct }) : null].filter(Boolean).join(' · '),
              value: x.price,
              valueText: per(x.price),
              to: areaTo('spend', search),
            }))}
          />
        </Section>
      )}
      {truncated && <p className="text-[12.5px] text-muted">{t('insights.item.truncated', { count: lines.length })}</p>}
    </div>
  );
}

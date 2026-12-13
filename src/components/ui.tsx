import { formatMarketCap, formatShares, type Company } from '@/lib/types';
import { formatCr, formatDate, type Transaction } from '@/lib/types';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

export function PriceChange({ pct }: { pct: number }) {
  const up = pct > 0;
  const down = pct < 0;
  return (
    <span
      className={`mono inline-flex items-center gap-1 text-xs font-medium ${
        up ? 'text-bull-500' : down ? 'text-bear-500' : 'text-slate-400'
      }`}
    >
      {up ? <TrendingUp size={13} /> : down ? <TrendingDown size={13} /> : <Minus size={13} />}
      {up ? '+' : ''}
      {pct.toFixed(2)}%
    </span>
  );
}

export function TypeBadge({ type }: { type: string }) {
  const isBuy = ['Acquisition', 'Buy', 'Award of ESOP'].includes(type);
  const isSell = ['Disposal', 'Sell'].includes(type);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
        isBuy
          ? 'bg-bull-500/10 text-bull-500 ring-1 ring-bull-500/30'
          : isSell
            ? 'bg-bear-500/10 text-bear-500 ring-1 ring-bear-500/30'
            : 'bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/30'
      }`}
    >
      {type}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: string }) {
  const styles =
    severity === 'high'
      ? 'bg-bear-500/10 text-bear-500 ring-1 ring-bear-500/30'
      : severity === 'medium'
        ? 'bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/30'
        : 'bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/30';
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${styles}`}>
      {severity}
    </span>
  );
}

export function CompanyCell({ symbol, name }: { symbol: string; name: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-[11px] font-bold text-brand-400 ring-1 ring-brand-500/25">
        {symbol.slice(0, 2)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white">{name}</p>
        <p className="mono text-[11px] uppercase tracking-wide text-slate-500">{symbol}</p>
      </div>
    </div>
  );
}

export function TransactionRow({ t }: { t: Transaction }) {
  return (
    <tr className="border-b border-navy-800/70 transition-colors hover:bg-navy-800/40">
      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">{formatDate(t.disclosure_date)}</td>
      <td className="px-4 py-3">
        <CompanyCell symbol={t.company_symbol} name={t.company_name} />
      </td>
      <td className="px-4 py-3">
        <p className="text-sm font-medium text-white">{t.insider_name}</p>
        <p className="text-[11px] text-slate-500">{t.insider_role}</p>
      </td>
      <td className="px-4 py-3">
        <TypeBadge type={t.transaction_type} />
      </td>
      <td className="mono hidden px-4 py-3 text-xs text-slate-400 md:table-cell">{formatShares(t.quantity)}</td>
      <td className="mono px-4 py-3 text-sm font-semibold text-white">{formatCr(t.value_cr)}</td>
    </tr>
  );
}

export function CompanyRow({ c, onSymbolClick }: { c: Company; onSymbolClick?: (symbol: string) => void }) {
  return (
    <tr
      className="cursor-pointer border-b border-navy-800/70 transition-colors hover:bg-navy-800/40"
      onClick={() => onSymbolClick?.(c.symbol)}
    >
      <td className="px-4 py-3">
        <CompanyCell symbol={c.symbol} name={c.name} />
      </td>
      <td className="hidden px-4 py-3 text-sm text-slate-400 lg:table-cell">{c.sector}</td>
      <td className="mono hidden px-4 py-3 text-sm text-white md:table-cell">{formatMarketCap(c.market_cap_cr)}</td>
      <td className="mono px-4 py-3 text-sm font-semibold text-white">₹{c.price.toLocaleString('en-IN')}</td>
      <td className="px-4 py-3">
        <PriceChange pct={c.price_change_pct} />
      </td>
    </tr>
  );
}

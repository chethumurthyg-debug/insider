import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Star, StarOff } from 'lucide-react';
import { formatCr, formatMarketCap, type Company, type Transaction, type WatchlistItem } from '@/lib/types';
import { PriceChange } from '@/components/ui';
import { useNavigate } from '../router';

export function CompaniesView({
  companies,
  transactions,
  watchlist,
  onToggleWatch,
}: {
  companies: Company[];
  transactions: Transaction[];
  watchlist: WatchlistItem[];
  onToggleWatch: (company: Company) => void;
}) {
  const [search, setSearch] = useState('');
  const [sector, setSector] = useState('all');
  const { navigate } = useNavigate();

  const sectors = useMemo(() => [...new Set(companies.map((c) => c.sector))].sort(), [companies]);
  const watchSymbols = useMemo(() => new Set(watchlist.map((w) => w.symbol)), [watchlist]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return companies.filter((c) => {
      if (sector !== 'all' && c.sector !== sector) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.symbol.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [companies, search, sector]);

  const txBySymbol = useMemo(() => {
    const map = new Map<string, { count: number; value: number }>();
    for (const t of transactions) {
      const e = map.get(t.company_symbol) ?? { count: 0, value: 0 };
      e.count += 1;
      e.value += t.value_cr;
      map.set(t.company_symbol, e);
    }
    return map;
  }, [transactions]);

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="card p-4 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company or ticker…"
              className="w-full rounded-lg border border-navy-700 bg-navy-800/60 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="rounded-lg border border-navy-700 bg-navy-800/60 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
          >
            <option value="all">All sectors</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c, i) => {
          const tx = txBySymbol.get(c.symbol) ?? { count: 0, value: 0 };
          const watched = watchSymbols.has(c.symbol);
          return (
            <motion.div
              key={c.symbol}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.03, 0.3) }}
              className="card group p-5 shadow-card transition-colors hover:border-brand-500/40"
            >
              <div className="flex items-start justify-between gap-3">
                <button className="flex items-center gap-3 text-left" onClick={() => navigate(`transactions?symbol=${c.symbol}`)}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-xs font-bold text-brand-400 ring-1 ring-brand-500/25">
                    {c.symbol.slice(0, 3)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white group-hover:text-brand-300">{c.name}</p>
                    <p className="mono text-[11px] uppercase tracking-wide text-slate-500">
                      {c.symbol} · {c.exchange}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => onToggleWatch(c)}
                  title={watched ? 'Remove from watchlist' : 'Add to watchlist'}
                  className={`rounded-lg p-1.5 transition-colors ${
                    watched ? 'text-amber-400 hover:bg-navy-800' : 'text-slate-600 hover:bg-navy-800 hover:text-slate-300'
                  }`}
                >
                  {watched ? <Star size={16} fill="currentColor" /> : <StarOff size={16} />}
                </button>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="mono text-xl font-semibold text-white">₹{c.price.toLocaleString('en-IN')}</p>
                  <PriceChange pct={c.price_change_pct} />
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wide text-slate-500">Market Cap</p>
                  <p className="mono text-sm font-semibold text-slate-200">{formatMarketCap(c.market_cap_cr)}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-navy-800 pt-3">
                <span className="rounded-full bg-navy-800 px-2 py-0.5 text-[11px] font-medium text-slate-400">{c.sector}</span>
                <button
                  onClick={() => navigate(`transactions?symbol=${c.symbol}`)}
                  className="text-xs font-medium text-brand-400 transition-colors hover:text-brand-300"
                >
                  {tx.count > 0 ? `${tx.count} disclosures · ${formatCr(tx.value)}` : 'No disclosures yet'} →
                </button>
              </div>
            </motion.div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-sm text-slate-500">No companies match your filters.</div>
        )}
      </div>
    </div>
  );
}

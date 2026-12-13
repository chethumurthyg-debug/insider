import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { formatCr, formatDate, formatShares, type Transaction } from '@/lib/types';
import { CompanyCell, TypeBadge } from '@/components/ui';

const TYPES = ['all', 'Acquisition', 'Disposal', 'Buy', 'Sell', 'Pledge Release', 'Award of ESOP'];

export function TransactionsView({ transactions, symbols }: { transactions: Transaction[]; symbols: string[] }) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [symbol, setSymbol] = useState('all');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return transactions.filter((t) => {
      if (type !== 'all' && t.transaction_type !== type) return false;
      if (symbol !== 'all' && t.company_symbol !== symbol) return false;
      if (
        q &&
        !t.insider_name.toLowerCase().includes(q) &&
        !t.company_name.toLowerCase().includes(q) &&
        !t.company_symbol.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [transactions, search, type, symbol]);

  const totalValue = filtered.reduce((sum, t) => sum + t.value_cr, 0);

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="card p-4 shadow-card">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search insider, company, or ticker…"
              className="w-full rounded-lg border border-navy-700 bg-navy-800/60 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal size={15} className="text-slate-500" />
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="rounded-lg border border-navy-700 bg-navy-800/60 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
            >
              <option value="all">All companies</option>
              {symbols.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-lg border border-navy-700 bg-navy-800/60 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t === 'all' ? 'All types' : t}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-navy-800 pt-3">
          <p className="text-xs text-slate-500">
            <span className="mono font-semibold text-white">{filtered.length}</span> disclosures ·{' '}
            <span className="mono font-semibold text-white">{formatCr(totalValue)}</span> total value
          </p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }} className="card overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-navy-800 bg-navy-900/80 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-medium">Disclosed</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Insider</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Qty</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">Price</th>
                <th className="px-4 py-3 text-right font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-b border-navy-800/70 transition-colors hover:bg-navy-800/40">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">{formatDate(t.disclosure_date)}</td>
                  <td className="px-4 py-3">
                    <CompanyCell symbol={t.company_symbol} name={t.company_name} />
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-white">{t.insider_name}</p>
                    <p className="text-[11px] text-slate-500">
                      {t.insider_role}
                      {t.relation !== 'Self' ? ` · ${t.relation}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <TypeBadge type={t.transaction_type} />
                  </td>
                  <td className="mono hidden px-4 py-3 text-xs text-slate-400 md:table-cell">{formatShares(t.quantity)}</td>
                  <td className="mono hidden px-4 py-3 text-xs text-slate-400 lg:table-cell">₹{t.price.toLocaleString('en-IN')}</td>
                  <td className="mono px-4 py-3 text-sm font-semibold text-white">{formatCr(t.value_cr)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                    No disclosures match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

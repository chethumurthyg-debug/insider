import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { formatDate, type Alert } from '@/lib/types';
import { SeverityBadge } from '@/components/ui';

const FILTERS = ['all', 'high', 'medium', 'low'] as const;

export function AlertsView({ alerts, onResolve }: { alerts: Alert[]; onResolve: (alert: Alert) => void }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const [hideResolved, setHideResolved] = useState(false);

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (filter !== 'all' && a.severity !== filter) return false;
      if (hideResolved && a.resolved) return false;
      return true;
    });
  }, [alerts, filter, hideResolved]);

  const counts = useMemo(
    () => ({
      high: alerts.filter((a) => !a.resolved && a.severity === 'high').length,
      medium: alerts.filter((a) => !a.resolved && a.severity === 'medium').length,
      low: alerts.filter((a) => !a.resolved && a.severity === 'low').length,
    }),
    [alerts]
  );

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="card p-4 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  filter === f ? 'bg-brand-500 text-white' : 'bg-navy-800 text-slate-400 hover:bg-navy-700 hover:text-slate-200'
                }`}
              >
                {f === 'all' ? 'All severities' : f}
                {f !== 'all' && counts[f] > 0 && (
                  <span className="mono ml-1.5 rounded bg-black/20 px-1 py-0.5 text-[10px]">{counts[f]}</span>
                )}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer select-none items-center gap-2 text-xs text-slate-400">
            <input
              type="checkbox"
              checked={hideResolved}
              onChange={(e) => setHideResolved(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-navy-600 bg-navy-800 accent-brand-500"
            />
            Hide resolved
          </label>
        </div>
      </motion.div>

      <div className="space-y-3">
        {filtered.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: Math.min(i * 0.03, 0.25) }}
            className={`card p-5 shadow-card ${a.resolved ? 'opacity-60' : ''}`}
          >
            <div className="flex items-start gap-4">
              <span
                className={`mt-0.5 rounded-lg p-2 ${
                  a.severity === 'high' ? 'bg-bear-500/10 text-bear-500' : a.severity === 'medium' ? 'bg-amber-500/10 text-amber-500' : 'bg-brand-500/10 text-brand-400'
                }`}
              >
                {a.severity === 'high' ? <ShieldAlert size={18} /> : <AlertTriangle size={18} />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold leading-snug text-white">{a.title}</h3>
                  <SeverityBadge severity={a.severity} />
                  {a.resolved && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-bull-500/10 px-2 py-0.5 text-[11px] font-semibold text-bull-500 ring-1 ring-bull-500/30">
                      <CheckCircle2 size={11} /> Resolved
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{a.description}</p>
                <div className="mono mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-wide text-slate-500">
                  <span className="font-semibold text-slate-400">{a.symbol}</span>
                  <span className="text-slate-700">|</span>
                  <span>{a.alert_type.replace(/_/g, ' ')}</span>
                  {a.insider_name && (
                    <>
                      <span className="text-slate-700">|</span>
                      <span>
                        {a.insider_name}
                        {a.insider_role ? ` · ${a.insider_role}` : ''}
                      </span>
                    </>
                  )}
                  <span className="text-slate-700">|</span>
                  <span>{formatDate(a.trigger_date)}</span>
                </div>
              </div>
              <button
                onClick={() => onResolve(a)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  a.resolved
                    ? 'bg-navy-800 text-slate-400 hover:bg-navy-700 hover:text-slate-200'
                    : 'bg-brand-500/15 text-brand-400 hover:bg-brand-500/25'
                }`}
              >
                {a.resolved ? 'Reopen' : 'Resolve'}
              </button>
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="card p-12 text-center shadow-card">
            <CheckCircle2 size={28} className="mx-auto mb-3 text-bull-500" />
            <p className="text-sm font-medium text-white">All clear</p>
            <p className="mt-1 text-xs text-slate-500">No alerts match the current filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

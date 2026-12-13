import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Layers,
  ReceiptText,
  ShieldAlert,
} from 'lucide-react';
import { formatCr, formatDate, type DashboardStats } from '@/lib/types';
import { SeverityBadge, TransactionRow } from '@/components/ui';
import { Link } from './Link';

const TYPE_COLORS = ['#2F6FED', '#22C55E', '#F59E0B', '#EF4444', '#8FAFD0', '#5E93F3', '#15803D', '#B91C1C'];

function StatCard({ label, value, sub, icon, accent }: { label: string; value: string; sub: string; icon: React.ReactNode; accent: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="card p-5 shadow-card"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="stat-label">{label}</p>
          <p className="stat-value mt-2">{value}</p>
          <p className={`mt-1 text-xs font-medium ${accent}`}>{sub}</p>
        </div>
        <span className="rounded-lg bg-navy-800 p-2 text-brand-400">{icon}</span>
      </div>
    </motion.div>
  );
}

function ChartTooltip({ active, payload, label, formatter }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-navy-700 bg-navy-900 px-3 py-2 shadow-card">
      <p className="mono mb-1 text-[11px] uppercase tracking-wide text-slate-400">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="mono text-sm font-semibold" style={{ color: p.color ?? p.fill }}>
          {p.name}: {formatter ? formatter(p.value) : p.value}
        </p>
      ))}
    </div>
  );
}

export function DashboardView({ stats }: { stats: DashboardStats }) {
  const netFlow = stats.buyValueCr - stats.sellValueCr;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Disclosed Value"
          value={formatCr(stats.totalValueCr)}
          sub={`${stats.totalTransactions} transactions tracked`}
          icon={<ReceiptText size={20} />}
          accent="text-slate-400"
        />
        <StatCard
          label="Net Insider Flow"
          value={`${netFlow >= 0 ? '+' : '-'}${formatCr(Math.abs(netFlow))}`}
          sub={`${formatCr(stats.buyValueCr)} bought · ${formatCr(stats.sellValueCr)} sold`}
          icon={netFlow >= 0 ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
          accent={netFlow >= 0 ? 'text-bull-500' : 'text-bear-500'}
        />
        <StatCard
          label="Active Alerts"
          value={String(stats.activeAlerts)}
          sub={`${stats.highSeverityAlerts} high severity`}
          icon={<ShieldAlert size={20} />}
          accent={stats.highSeverityAlerts > 0 ? 'text-bear-500' : 'text-slate-400'}
        />
        <StatCard
          label="Companies Covered"
          value={String(stats.companiesCovered)}
          sub={`${stats.sectorsCovered} sectors on NSE & BSE`}
          icon={<Building2 size={20} />}
          accent="text-slate-400"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="card p-5 shadow-card lg:col-span-3"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Daily Insider Flow</h3>
              <p className="text-xs text-slate-500">Buy vs sell value by disclosure date (₹ Cr)</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-bull-500">
                <span className="h-2 w-2 rounded-full bg-bull-500" /> Buy
              </span>
              <span className="flex items-center gap-1.5 text-bear-500">
                <span className="h-2 w-2 rounded-full bg-bear-500" /> Sell
              </span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.dailyNetFlow} margin={{ top: 4, right: 4, bottom: 0, left: -14 }}>
                <defs>
                  <linearGradient id="buyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22C55E" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="sellGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#15294A" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={(d: string) => formatDate(d).slice(0, 6)}
                  axisLine={{ stroke: '#15294A' }}
                  tickLine={false}
                />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip formatter={(v: number) => formatCr(v)} />} />
                <Area type="monotone" dataKey="buy" name="Buy" stroke="#22C55E" strokeWidth={2} fill="url(#buyGrad)" />
                <Area type="monotone" dataKey="sell" name="Sell" stroke="#EF4444" strokeWidth={2} fill="url(#sellGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="card p-5 shadow-card lg:col-span-2"
        >
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-white">Value by Transaction Type</h3>
            <p className="text-xs text-slate-500">Total disclosed value per filing type</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.typeBreakdown.slice(0, 6)} layout="vertical" margin={{ top: 0, right: 12, bottom: 0, left: 24 }}>
                <CartesianGrid stroke="#15294A" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="type"
                  width={92}
                  tick={{ fill: '#94A3B8', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip formatter={(v: number) => formatCr(v)} />} cursor={{ fill: '#0E1C36' }} />
                <Bar dataKey="value" name="Value" radius={[0, 4, 4, 0]} barSize={14}>
                  {stats.typeBreakdown.slice(0, 6).map((_, i) => (
                    <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.15 }} className="card p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <ArrowUpRight size={16} className="text-bull-500" />
            <h3 className="text-sm font-semibold text-white">Top Insider Buyers</h3>
          </div>
          <div className="space-y-3">
            {stats.topBuyers.map((b, i) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-lg bg-navy-800/40 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{b.insider}</p>
                  <p className="mono text-[11px] uppercase tracking-wide text-slate-500">
                    {b.symbol} · {b.role}
                  </p>
                </div>
                <span className="mono shrink-0 text-sm font-semibold text-bull-500">+{formatCr(b.value)}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.2 }} className="card p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <ArrowDownRight size={16} className="text-bear-500" />
            <h3 className="text-sm font-semibold text-white">Top Insider Sellers</h3>
          </div>
          <div className="space-y-3">
            {stats.topSellers.map((s, i) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-lg bg-navy-800/40 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{s.insider}</p>
                  <p className="mono text-[11px] uppercase tracking-wide text-slate-500">
                    {s.symbol} · {s.role}
                  </p>
                </div>
                <span className="mono shrink-0 text-sm font-semibold text-bear-500">−{formatCr(s.value)}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.25 }} className="card shadow-card lg:col-span-3">
          <div className="flex items-center justify-between border-b border-navy-800 px-5 py-4">
            <h3 className="text-sm font-semibold text-white">Latest Disclosures</h3>
            <Link to="transactions" className="text-xs font-medium text-brand-400 transition-colors hover:text-brand-300">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-navy-800 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5 font-medium">Date</th>
                  <th className="px-4 py-2.5 font-medium">Company</th>
                  <th className="px-4 py-2.5 font-medium">Insider</th>
                  <th className="px-4 py-2.5 font-medium">Type</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Qty</th>
                  <th className="px-4 py-2.5 text-right font-medium">Value</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentTransactions.map((t) => (
                  <TransactionRow key={t.id} t={t} />
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.3 }} className="card shadow-card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-navy-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-500" />
              <h3 className="text-sm font-semibold text-white">Unusual Activity Alerts</h3>
            </div>
            <Link to="alerts" className="text-xs font-medium text-brand-400 transition-colors hover:text-brand-300">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-navy-800/70">
            {stats.topAlerts.map((a) => (
              <div key={a.id} className="px-5 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-snug text-white">{a.title}</p>
                  <SeverityBadge severity={a.severity} />
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">{a.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="mono text-[11px] uppercase tracking-wide text-slate-500">{a.symbol}</span>
                  <span className="text-[11px] text-slate-600">·</span>
                  <span className="text-[11px] text-slate-500">{formatDate(a.trigger_date)}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="card p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <Layers size={16} className="text-brand-400" />
          <h3 className="text-sm font-semibold text-white">Sector Exposure</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.sectorBreakdown.slice(0, 8).map((s) => {
            const max = stats.sectorBreakdown[0]?.value || 1;
            return (
              <div key={s.sector} className="rounded-lg bg-navy-800/40 px-3 py-2.5">
                <div className="flex items-center justify-between">
                  <p className="truncate text-xs font-medium text-slate-300">{s.sector}</p>
                  <span className="mono text-xs font-semibold text-white">{formatCr(s.value)}</span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-navy-700">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${(s.value / max) * 100}%` }} />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">{s.count} transactions</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-5 py-4">
        <AlertTriangle size={18} className="shrink-0 text-amber-500" />
        <p className="text-xs leading-relaxed text-slate-400">
          Unusual activity alerts and flow metrics are automated statistical observations of public exchange disclosures.
          They are <span className="font-semibold text-amber-500">not</span> proof of illegal insider trading.
        </p>
      </div>
    </div>
  );
}

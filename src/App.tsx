import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Building2,
  RefreshCw,
  Star,
  TrendingUp,
} from 'lucide-react';
import { DashboardView } from '@/views/DashboardView';
import { TransactionsView } from '@/views/TransactionsView';
import { CompaniesView } from '@/views/CompaniesView';
import { AlertsView } from '@/views/AlertsView';
import { Link } from '@/views/Link';
import { useRouter } from '@/router';
import { addToWatchlist, fetchAlerts, fetchCompanies, fetchDashboard, fetchTransactions, fetchWatchlist, removeFromWatchlist } from '@/lib/api';
import type { Alert, Company, DashboardStats, Transaction, WatchlistItem } from '@/lib/types';
import { ChatWidget } from '@/components/ChatWidget';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: Activity },
  { id: 'transactions', label: 'Transactions', icon: TrendingUp },
  { id: 'companies', label: 'Companies', icon: Building2 },
  { id: 'alerts', label: 'Alerts', icon: Bell },
];

interface AppData {
  stats: DashboardStats;
  transactions: Transaction[];
  companies: Company[];
  alerts: Alert[];
  watchlist: WatchlistItem[];
}

export default function App() {
  const { route } = useRouter();
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function load(setSpinner = false) {
    if (setSpinner) setRefreshing(true);
    try {
      const [stats, transactions, companies, alerts, watchlist] = await Promise.all([
        fetchDashboard(),
        fetchTransactions(),
        fetchCompanies(),
        fetchAlerts(),
        fetchWatchlist(),
      ]);
      setData({ stats, transactions, companies, alerts, watchlist });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data');
    } finally {
      if (setSpinner) setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleWatch(company: Company) {
    if (!data) return;
    const watched = data.watchlist.some((w) => w.symbol === company.symbol);
    try {
      if (watched) {
        await removeFromWatchlist(company.symbol);
        setData({ ...data, watchlist: data.watchlist.filter((w) => w.symbol !== company.symbol) });
      } else {
        await addToWatchlist(company.symbol, company.name);
        const item: WatchlistItem = {
          id: `tmp-${company.symbol}`,
          symbol: company.symbol,
          company_name: company.name,
          created_at: new Date().toISOString(),
        };
        setData({ ...data, watchlist: [item, ...data.watchlist] });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update watchlist');
    }
  }

  async function toggleResolve(alert: Alert) {
    if (!data) return;
    const { error: err } = await import('@/lib/supabase').then((m) =>
      m.supabase.from('alerts').update({ resolved: !alert.resolved }).eq('id', alert.id)
    );
    if (err) {
      setError(err.message);
      return;
    }
    setData({
      ...data,
      alerts: data.alerts.map((a) => (a.id === alert.id ? { ...a, resolved: !a.resolved } : a)),
      stats: { ...data.stats, topAlerts: data.stats.topAlerts.map((a) => (a.id === alert.id ? { ...a, resolved: !a.resolved } : a)) },
    });
  }

  const baseRoute = route.split('?')[0];
  const routeParams = new URLSearchParams(route.split('?')[1] ?? '');

  return (
    <div className="min-h-screen bg-navy-950">
      <header className="sticky top-0 z-30 border-b border-navy-800 bg-navy-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white glow-brand">
              <TrendingUp size={19} strokeWidth={2.5} />
            </span>
            <div>
              <p className="font-display text-base font-bold leading-tight text-white">
                Insider<span className="text-brand-400">Watch</span>
              </p>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">NSE · BSE Disclosure Intelligence</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 rounded-xl border border-navy-800 bg-navy-900/70 p-1 md:flex">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = baseRoute === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.id}
                  className={`relative flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-brand-500/20 ring-1 ring-brand-500/40" transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }} />
                  )}
                  <Icon size={14} className="relative" />
                  <span className="relative">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {data && data.stats.highSeverityAlerts > 0 && (
              <Link
                to="alerts"
                className="relative hidden rounded-lg bg-bear-500/10 p-2 text-bear-500 ring-1 ring-bear-500/30 transition-colors hover:bg-bear-500/20 sm:block"
                title={`${data.stats.highSeverityAlerts} high-severity alerts`}
              >
                <AlertTriangle size={17} />
                <span className="mono absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-bear-500 px-1 text-[9px] font-bold text-white">
                  {data.stats.highSeverityAlerts}
                </span>
              </Link>
            )}
            <button
              onClick={() => load(true)}
              disabled={refreshing}
              className="rounded-lg bg-navy-800 p-2 text-slate-300 transition-colors hover:bg-navy-700 hover:text-white disabled:opacity-50"
              title="Refresh data"
            >
              <RefreshCw size={17} className={refreshing ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto border-t border-navy-800/70 px-4 py-1.5 md:hidden">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = baseRoute === item.id;
            return (
              <Link
                key={item.id}
                to={item.id}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active ? 'bg-brand-500/20 text-brand-300 ring-1 ring-brand-500/40' : 'text-slate-400'
                }`}
              >
                <Icon size={13} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {error && (
          <div className="mb-5 rounded-xl border border-bear-500/30 bg-bear-500/10 px-5 py-4">
            <p className="text-sm font-semibold text-bear-400">Could not load data</p>
            <p className="mt-1 text-xs text-slate-400">{error}</p>
          </div>
        )}

        {!data && !error && (
          <div className="flex min-h-[60vh] items-center justify-center">
            <div className="text-center">
              <RefreshCw size={26} className="mx-auto animate-spin text-brand-400" />
              <p className="mt-3 text-sm text-slate-400">Loading disclosure data…</p>
            </div>
          </div>
        )}

        {data && (
          <>
            {baseRoute === 'dashboard' && <DashboardView stats={data.stats} />}
            {baseRoute === 'transactions' && (
              <TransactionsView
                transactions={
                  routeParams.get('symbol')
                    ? data.transactions.filter((t) => t.company_symbol === routeParams.get('symbol'))
                    : data.transactions
                }
                symbols={data.companies.map((c) => c.symbol)}
              />
            )}
            {baseRoute === 'companies' && (
              <CompaniesView companies={data.companies} transactions={data.transactions} watchlist={data.watchlist} onToggleWatch={toggleWatch} />
            )}
            {baseRoute === 'alerts' && <AlertsView alerts={data.alerts} onResolve={toggleResolve} />}
          </>
        )}

        <footer className="mt-10 border-t border-navy-800 pt-6 pb-4">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Star size={12} className="text-amber-500" />
              <span>
                {data ? `${data.watchlist.length} companies on your watchlist` : 'Watchlist'} · InsiderWatch monitors public disclosures only
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              Data represents publicly disclosed insider transactions under SEBI PIT regulations. Not investment advice.
            </p>
          </div>
        </footer>
      </main>

      <ChatWidget />
    </div>
  );
}

import { supabase } from './supabase';
import type { Alert, Company, DashboardStats, Transaction, WatchlistItem } from './types';
import { isBuyType, isSellType } from './types';

function statsFrom(transactions: Transaction[], alerts: Alert[], companies: Company[]): DashboardStats {
  let totalValueCr = 0;
  let buyValueCr = 0;
  let sellValueCr = 0;
  let buyCount = 0;
  let sellCount = 0;

  const typeMap = new Map<string, { count: number; value: number }>();
  const sectorMap = new Map<string, { value: number; count: number }>();
  const dailyMap = new Map<string, { buy: number; sell: number }>();
  const buyerMap = new Map<string, { insider: string; role: string; symbol: string; value: number }>();
  const sellerMap = new Map<string, { insider: string; role: string; symbol: string; value: number }>();

  for (const t of transactions) {
    totalValueCr += t.value_cr;
    const typeEntry = typeMap.get(t.transaction_type) ?? { count: 0, value: 0 };
    typeEntry.count += 1;
    typeEntry.value += t.value_cr;
    typeMap.set(t.transaction_type, typeEntry);

    const company = companies.find((c) => c.symbol === t.company_symbol);
    const sector = company?.sector ?? 'Other';
    const sectorEntry = sectorMap.get(sector) ?? { value: 0, count: 0 };
    sectorEntry.value += t.value_cr;
    sectorEntry.count += 1;
    sectorMap.set(sector, sectorEntry);

    const day = dailyMap.get(t.transaction_date) ?? { buy: 0, sell: 0 };
    if (isBuyType(t.transaction_type)) {
      day.buy += t.value_cr;
      buyValueCr += t.value_cr;
      buyCount += 1;
    } else if (isSellType(t.transaction_type)) {
      day.sell += t.value_cr;
      sellValueCr += t.value_cr;
      sellCount += 1;
    }
    dailyMap.set(t.transaction_date, day);

    const key = `${t.insider_name}|${t.company_symbol}`;
    const entry = { insider: t.insider_name, role: t.insider_role, symbol: t.company_symbol, value: t.value_cr };
    if (isBuyType(t.transaction_type)) {
      const prev = buyerMap.get(key);
      if (prev) prev.value += t.value_cr;
      else buyerMap.set(key, entry);
    } else if (isSellType(t.transaction_type)) {
      const prev = sellerMap.get(key);
      if (prev) prev.value += t.value_cr;
      else sellerMap.set(key, entry);
    }
  }

  const dailyNetFlow = [...dailyMap.entries()]
    .map(([date, d]) => ({ date, buy: d.buy, sell: d.sell, net: d.buy - d.sell }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const typeBreakdown = [...typeMap.entries()]
    .map(([type, v]) => ({ type, ...v }))
    .sort((a, b) => b.value - a.value);

  const sectorBreakdown = [...sectorMap.entries()]
    .map(([sector, v]) => ({ sector, ...v }))
    .sort((a, b) => b.value - a.value);

  const toRankedList = (m: Map<string, { insider: string; role: string; symbol: string; value: number }>) =>
    [...m.values()].sort((a, b) => b.value - a.value).slice(0, 5);

  const activeAlerts = alerts.filter((a) => !a.resolved);

  return {
    totalTransactions: transactions.length,
    totalValueCr,
    buyValueCr,
    sellValueCr,
    buyCount,
    sellCount,
    activeAlerts: activeAlerts.length,
    highSeverityAlerts: activeAlerts.filter((a) => a.severity === 'high').length,
    companiesCovered: companies.length,
    sectorsCovered: new Set(companies.map((c) => c.sector)).size,
    dailyNetFlow,
    typeBreakdown,
    sectorBreakdown,
    topBuyers: toRankedList(buyerMap),
    topSellers: toRankedList(sellerMap),
    recentTransactions: [...transactions]
      .sort((a, b) => b.disclosure_date.localeCompare(a.disclosure_date))
      .slice(0, 8),
    topAlerts: activeAlerts.slice(0, 5),
  };
}

export async function fetchDashboard(): Promise<DashboardStats> {
  const [txRes, alertRes, companyRes] = await Promise.all([
    supabase.from('transactions').select('*').order('disclosure_date', { ascending: false }).limit(1000),
    supabase.from('alerts').select('*').order('trigger_date', { ascending: false }).limit(200),
    supabase.from('companies').select('*').order('market_cap_cr', { ascending: false }).limit(500),
  ]);
  if (txRes.error) throw txRes.error;
  if (alertRes.error) throw alertRes.error;
  if (companyRes.error) throw companyRes.error;
  return statsFrom(txRes.data as Transaction[], alertRes.data as Alert[], companyRes.data as Company[]);
}

export interface TransactionFilters {
  symbol?: string;
  type?: string;
  search?: string;
}

export async function fetchTransactions(filters: TransactionFilters = {}): Promise<Transaction[]> {
  let query = supabase
    .from('transactions')
    .select('*')
    .order('disclosure_date', { ascending: false })
    .limit(1000);

  if (filters.symbol && filters.symbol !== 'all') {
    query = query.eq('company_symbol', filters.symbol);
  }
  if (filters.type && filters.type !== 'all') {
    query = query.eq('transaction_type', filters.type);
  }
  const { data, error } = await query;
  if (error) throw error;

  const rows = data as Transaction[];
  if (filters.search) {
    const q = filters.search.toLowerCase();
    return rows.filter(
      (t) =>
        t.insider_name.toLowerCase().includes(q) ||
        t.company_name.toLowerCase().includes(q) ||
        t.company_symbol.toLowerCase().includes(q)
    );
  }
  return rows;
}

export async function fetchCompanies(): Promise<Company[]> {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .order('market_cap_cr', { ascending: false })
    .limit(500);
  if (error) throw error;
  return data as Company[];
}

export async function fetchAlerts(): Promise<Alert[]> {
  const { data, error } = await supabase
    .from('alerts')
    .select('*')
    .order('trigger_date', { ascending: false })
    .limit(200);
  if (error) throw error;
  return data as Alert[];
}

export async function fetchWatchlist(): Promise<WatchlistItem[]> {
  const { data, error } = await supabase
    .from('watchlist')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as WatchlistItem[];
}

export async function addToWatchlist(symbol: string, companyName: string): Promise<void> {
  const { error } = await supabase.from('watchlist').insert({ symbol, company_name: companyName });
  if (error) throw error;
}

export async function removeFromWatchlist(symbol: string): Promise<void> {
  const { error } = await supabase.from('watchlist').delete().eq('symbol', symbol);
  if (error) throw error;
}

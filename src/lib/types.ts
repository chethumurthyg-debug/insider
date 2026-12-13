export interface Company {
  id: string;
  symbol: string;
  name: string;
  sector: string;
  exchange: string;
  market_cap_cr: number;
  price: number;
  price_change_pct: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  company_symbol: string;
  company_name: string;
  insider_name: string;
  insider_role: string;
  relation: string;
  transaction_type: string;
  quantity: number;
  value_cr: number;
  price: number;
  transaction_date: string;
  disclosure_date: string;
  created_at: string;
}

export interface Alert {
  id: string;
  symbol: string;
  company_name: string;
  alert_type: string;
  severity: 'high' | 'medium' | 'low' | string;
  title: string;
  description: string;
  insider_name: string | null;
  insider_role: string | null;
  trigger_date: string;
  resolved: boolean;
  created_at: string;
}

export interface WatchlistItem {
  id: string;
  symbol: string;
  company_name: string;
  created_at: string;
}

export interface DashboardStats {
  totalTransactions: number;
  totalValueCr: number;
  buyValueCr: number;
  sellValueCr: number;
  buyCount: number;
  sellCount: number;
  activeAlerts: number;
  highSeverityAlerts: number;
  companiesCovered: number;
  sectorsCovered: number;
  dailyNetFlow: { date: string; buy: number; sell: number; net: number }[];
  typeBreakdown: { type: string; count: number; value: number }[];
  sectorBreakdown: { sector: string; value: number; count: number }[];
  topBuyers: { insider: string; role: string; symbol: string; value: number }[];
  topSellers: { insider: string; role: string; symbol: string; value: number }[];
  recentTransactions: Transaction[];
  topAlerts: Alert[];
}

const BUY_TYPES = ['Acquisition', 'Buy', 'Award of ESOP'];
const SELL_TYPES = ['Disposal', 'Sell'];
const PLEDGE_TYPES = ['Pledge Release', 'Pledge'];

export function isBuyType(t: string): boolean {
  return BUY_TYPES.includes(t);
}

export function isSellType(t: string): boolean {
  return SELL_TYPES.includes(t);
}

export function isPledgeType(t: string): boolean {
  return PLEDGE_TYPES.includes(t);
}

export function formatCr(value: number): string {
  if (Math.abs(value) >= 100) return `₹${value.toFixed(0)} Cr`;
  if (Math.abs(value) >= 1) return `₹${value.toFixed(2)} Cr`;
  return `₹${(value * 100).toFixed(0)} L`;
}

export function formatShares(q: number): string {
  if (q >= 10000000) return `${(q / 10000000).toFixed(2)} Cr`;
  if (q >= 100000) return `${(q / 100000).toFixed(2)} L`;
  if (q >= 1000) return `${(q / 1000).toFixed(1)}K`;
  return String(q);
}

export function formatMarketCap(v: number): string {
  if (v >= 100000) return `₹${(v / 100000).toFixed(2)}L Cr`;
  return `₹${(v / 1000).toFixed(1)}K Cr`;
}

export function formatDate(d: string): string {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

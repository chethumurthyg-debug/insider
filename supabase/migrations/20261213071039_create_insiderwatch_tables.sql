/*
# Create InsiderWatch tables (single-tenant, public read-only data)

1. New Tables
- `companies` — listed companies on NSE/BSE with sector, market cap, exchange listings, and price data.
  - `id` (uuid, primary key), `symbol` (text, unique NSE ticker), `name`, `sector`, `exchange` (text: NSE / BSE / NSE,BSE), `market_cap_cr` (numeric, ₹ crore), `price` (numeric, last traded price in ₹), `price_change_pct` (numeric, daily change %), `created_at`.
- `transactions` — publicly disclosed insider transactions.
  - `id` (uuid, pk), `company_symbol` (text, FK → companies.symbol), `company_name`, `insider_name`, `insider_role` (text: Promoter, Director, CFO, CEO, etc.), `relation` (text: self, spouse, HUF...), `transaction_type` (text: Acquisition, Disposal, Pledge, Sell, Buy, Gift, Award of ESOP, Interaction), `quantity` (bigint), `value_cr` (numeric, ₹ crore), `price` (numeric, per-share ₹), `transaction_date` (date), `disclosure_date` (date), `created_at`.
- `alerts` — automated statistical flags generated from disclosure patterns.
  - `id` (uuid, pk), `symbol`, `company_name`, `alert_type` (text: ClUSTER_BUYING, REPEATED_SELLING, LARGE_DISPOSAL, CLUSTER_SELLING, REPEATED_PURCHASES, LARGE_ACQUISITION, PROMOTER_PLEDGE), `severity` (text: high / medium / low), `title`, `description`, `insider_name`, `insider_role`, `trigger_date` (date), `resolved` (boolean), `created_at`.
- `watchlist` — user-curated symbols (single shared list, no auth).
  - `id` (uuid, pk), `symbol` (text, unique), `company_name`, `created_at`.

2. Security
- Enable RLS on all four tables.
- Grant SELECT/INSERT/UPDATE/DELETE to `anon` + `authenticated` (no sign-in in this app; data is intentionally public/shared).
- Read-mostly: all four verbs granted so the watchlist can be curated; policies use `USING (true)` / `WITH CHECK (true)` because the dataset is intentionally public disclosure data, not per-user private data.
*/

CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol text UNIQUE NOT NULL,
  name text NOT NULL,
  sector text NOT NULL,
  exchange text NOT NULL DEFAULT 'NSE',
  market_cap_cr numeric NOT NULL DEFAULT 0,
  price numeric NOT NULL DEFAULT 0,
  price_change_pct numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_symbol text NOT NULL REFERENCES companies(symbol) ON DELETE CASCADE,
  company_name text NOT NULL,
  insider_name text NOT NULL,
  insider_role text NOT NULL,
  relation text NOT NULL DEFAULT 'Self',
  transaction_type text NOT NULL,
  quantity bigint NOT NULL DEFAULT 0,
  value_cr numeric NOT NULL DEFAULT 0,
  price numeric NOT NULL DEFAULT 0,
  transaction_date date NOT NULL,
  disclosure_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol text NOT NULL,
  company_name text NOT NULL,
  alert_type text NOT NULL,
  severity text NOT NULL DEFAULT 'medium',
  title text NOT NULL,
  description text NOT NULL,
  insider_name text,
  insider_role text,
  trigger_date date NOT NULL,
  resolved boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS watchlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol text UNIQUE NOT NULL,
  company_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_symbol ON transactions(company_symbol);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(transaction_type);
CREATE INDEX IF NOT EXISTS idx_alerts_symbol ON alerts(symbol);
CREATE INDEX IF NOT EXISTS idx_companies_sector ON companies(sector);

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON companies TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON transactions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON alerts TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON watchlist TO anon, authenticated;

DROP POLICY IF EXISTS "public_select_companies" ON companies;
CREATE POLICY "public_select_companies" ON companies FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_companies" ON companies;
CREATE POLICY "public_insert_companies" ON companies FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_companies" ON companies;
CREATE POLICY "public_update_companies" ON companies FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_companies" ON companies;
CREATE POLICY "public_delete_companies" ON companies FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_select_transactions" ON transactions;
CREATE POLICY "public_select_transactions" ON transactions FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_transactions" ON transactions;
CREATE POLICY "public_insert_transactions" ON transactions FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_transactions" ON transactions;
CREATE POLICY "public_update_transactions" ON transactions FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_transactions" ON transactions;
CREATE POLICY "public_delete_transactions" ON transactions FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_select_alerts" ON alerts;
CREATE POLICY "public_select_alerts" ON alerts FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_alerts" ON alerts;
CREATE POLICY "public_insert_alerts" ON alerts FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_alerts" ON alerts;
CREATE POLICY "public_update_alerts" ON alerts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_alerts" ON alerts;
CREATE POLICY "public_delete_alerts" ON alerts FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_select_watchlist" ON watchlist;
CREATE POLICY "public_select_watchlist" ON watchlist FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_watchlist" ON watchlist;
CREATE POLICY "public_insert_watchlist" ON watchlist FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_watchlist" ON watchlist;
CREATE POLICY "public_update_watchlist" ON watchlist FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_watchlist" ON watchlist;
CREATE POLICY "public_delete_watchlist" ON watchlist FOR DELETE TO anon, authenticated USING (true);

# Project memory

## Product intent & audience

- InsiderWatch: insider trading intelligence dashboard for Indian markets (NSE/BSE).
- Audience: investors/analysts tracking insider disclosures (buys, sells, pledges, ESOPs) across companies.
- Core features: dashboard with stats/charts, transaction table with search/filters, company profiles with persistent watchlist, automated pattern alerts (cluster buying, repeated selling, large disposals) with resolve/reopen.
- In-app chat assistant: floating chat bubble on every screen; explains the app, summarizes live data, defines insider-trading concepts. Suggested starter prompts shown when chat is empty.

## Brand personality & voice

- Financial-intelligence tone: data-forward, precise, professional.
- Alerts framed carefully — includes disclaimer that flags are statistical observations, not proof of wrongdoing.
- Chatbot shares this guardrail: never presents alerts as proof of wrongdoing, never gives investment advice.

## Visual design & UX direction

- Design system built with Tailwind v3 theme tokens in CSS (custom theme layer, not component libraries).
- Icons: lucide-react for logos/icons.
- Layout: app shell with sidebar navigation and header; four views (Dashboard, Transactions, Companies, Alerts).
- Dashboard: headline stat cards, buy-vs-sell flow chart over time, value-by-transaction-type chart, top insider buyers/sellers, latest disclosures, unusual activity alerts, sector exposure bars.
- Data visualizations and status badges (buy/sell/pledge/ESOP) are a core pattern; severity filters on alerts.
- Values denominated in ₹ crore.
- Chat widget: floating bottom-right panel with persisted history (restored on reopen), markdown-lite rendering, suggested prompts on empty state, clear-history button.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind CSS, `@/` path alias to `src/`.
- Data persistence via Supabase; tables: companies, transactions, alerts, watchlist, plus a chat history table. Alert statuses, watchlist, and conversation persist across reloads.
- Seeded with ~40 realistic demo insider disclosures across 16 companies (demo figures, not live data).
- Chatbot answers via a server-side Supabase Edge Function (keeps AI key out of the client); injects a live snapshot of companies/disclosures/active alerts so replies cite real names and ₹ crore figures.
- Gemini used server-side; model names were updated to current Gemini models (primary plus a lighter backup model) after older names proved retired for new keys — backup also covers transient "high demand" errors.
- User supplied a Gemini API key and it was verified against Google's servers; the key value is never stored in memory or client code. It must be added as an Edge Function secret (`GEMINI_API_KEY`) in the Supabase dashboard — pending user action; no code changes needed once set.
- Without the configured secret, a built-in rules-engine fallback handles common questions (navigation, alerts, top buyers/sellers, company lookups) using the same live-data snapshot — bot works either way.
- No extra UI/icon packages beyond template defaults unless necessary.
- Alerts were once reset to active after testing left them all resolved, to keep dashboard data meaningful.

## Open questions & assumptions

- No live data feed — assumes periodic/manual refresh of Supabase data is acceptable for now.
- No authentication implemented; watchlist and chat history are not per-user.
- Gemini secret not yet set server-side; until then AI replies stay on fallback engine.
- Alert-detection heuristics (cluster buying, repeated selling thresholds) are hardcoded assumptions; may need tuning.
- Currency formatting (₹ crore) assumed appropriate; USD formatting not addressed.
- Chatbot scope is app explanation + data summarization + concept definitions; deeper analytical Q&A not yet explored.
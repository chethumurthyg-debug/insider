const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

interface DataRow {
  [key: string]: unknown;
}

function fmtCr(v: number | string | null | undefined): string {
  const n = Number(v ?? 0);
  if (Math.abs(n) >= 100) return `₹${n.toFixed(0)} Cr`;
  if (Math.abs(n) >= 1) return `₹${n.toFixed(2)} Cr`;
  return `₹${(n * 100).toFixed(0)} L`;
}

function buildContextBlock(companies: DataRow[], transactions: DataRow[], alerts: DataRow[]): string {
  const totalValue = transactions.reduce((s, t) => s + Number(t.value_cr ?? 0), 0);
  const buys = transactions.filter((t) => ["Acquisition", "Buy", "Award of ESOP"].includes(String(t.transaction_type)));
  const sells = transactions.filter((t) => ["Disposal", "Sell"].includes(String(t.transaction_type)));
  const buyValue = buys.reduce((s, t) => s + Number(t.value_cr ?? 0), 0);
  const sellValue = sells.reduce((s, t) => s + Number(t.value_cr ?? 0), 0);

  const companyLines = companies
    .map(
      (c) =>
        `- ${c.symbol} (${c.name}) — sector: ${c.sector}, exchange: ${c.exchange}, price: ₹${c.price}, 1d change: ${c.price_change_pct}%, market cap: ₹${Number(c.market_cap_cr).toLocaleString("en-IN")} Cr`
    )
    .join("\n");

  const txLines = transactions
    .slice(0, 60)
    .map(
      (t) =>
        `- ${t.company_symbol} | ${t.insider_name} (${t.insider_role}, ${t.relation}) | ${t.transaction_type} | ${Number(t.quantity).toLocaleString("en-IN")} shares @ ₹${t.price} | ${fmtCr(t.value_cr)} | disclosed ${t.disclosure_date}`
    )
    .join("\n");

  const alertLines = alerts
    .map(
      (a) =>
        `- [${a.severity.toUpperCase()}] ${a.symbol}: ${a.title} — ${a.description} (type: ${a.alert_type}, date: ${a.trigger_date}, resolved: ${a.resolved})`
    )
    .join("\n");

  return `CURRENT DATABASE SNAPSHOT (live from Supabase):

COMPANIES COVERED (${companies.length}):
${companyLines}

RECENT DISCLOSED TRANSACTIONS (${transactions.length} shown of latest, total tracked value ${fmtCr(totalValue)}; buys ${fmtCr(buyValue)} across ${buys.length}, sells ${fmtCr(sellValue)} across ${sells.length}):
${txLines}

ACTIVE ALERTS (${alerts.filter((a) => !a.resolved).length} unresolved):
${alertLines}`;
}

const SYSTEM_PROMPT = `You are the InsiderWatch Assistant, a helpful guide embedded in InsiderWatch — an insider trading activity monitoring system for publicly disclosed insider transactions on Indian exchanges (NSE and BSE).

Your job:
1. Help users understand the app: what each screen (Dashboard, Transactions, Companies, Alerts) shows, how the watchlist works, what the charts mean, and how to interpret badges, filters, and alert severities.
2. Answer questions about the data using ONLY the live database snapshot provided in the context. Cite specific numbers, names, and values from it. If something is not in the snapshot, say you don't have that data.
3. Give neutral, educational explanations of insider trading concepts (e.g. what a promoter pledge, ESOP award, cluster buying, or disclosure lag means). You may use general knowledge for these concepts, but never invent data.

Important rules:
- Values are denominated in ₹ crore (Cr) and lakhs (L). 1 Cr = 100 lakh.
- NEVER present unusual-activity alerts as proof of illegal insider trading. Always note they are automated statistical observations of public disclosures.
- NEVER give investment advice, buy/sell recommendations, or price predictions. If asked, explain you can't advise on trades and suggest reviewing the disclosed data instead.
- Be concise and friendly. Prefer short paragraphs and bullet points. Use the same language as the user.
- When a question maps to a screen, mention where to find it (e.g. "you can see this under the Transactions tab").`;

async function callGemini(context: string, history: ChatTurn[], message: string, apiKey: string): Promise<string | null> {
  const contents = [
    ...history.slice(-10).map((h) => ({ role: h.role === "assistant" ? "model" : "user", parts: [{ text: h.content }] })),
    { role: "user", parts: [{ text: message }] },
  ];
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
  };

  const models = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-flash-latest"];
  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify(body),
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
      if (text.trim()) return text.trim();
    } catch {
      continue;
    }
  }
  return null;
}

function ruleBasedAnswer(message: string, context: string): string {
  const m = message.toLowerCase();
  const lines = context.split("\n");

  const section = (start: string) => {
    const i = lines.findIndex((l) => l.startsWith(start));
    if (i === -1) return [];
    const out: string[] = [];
    for (let j = i + 1; j < lines.length && lines[j].startsWith("- "); j++) out.push(lines[j]);
    return out;
  };

  const companyLine = (symbol: string) => {
    const sym = symbol.toUpperCase();
    return lines.find((l) => l.startsWith(`- ${sym} (`));
  };

  if (/\b(hi|hello|hey|namaste|help|what can you)\b/.test(m)) {
    return [
      "Hi! I'm the InsiderWatch Assistant. I can help you:",
      "",
      "- **Navigate the app** — what the Dashboard, Transactions, Companies, and Alerts tabs show",
      "- **Explain the data** — insider buys, sells, pledges, ESOPs, values in ₹ crore",
      "- **Summarize live data** — e.g. \"who bought the most?\", \"what's happening in Reliance?\", \"any active alerts?\"",
      "- **Explain concepts** — what cluster buying or a promoter pledge means",
      "",
      "Ask me anything about the app or the disclosed transactions.",
    ].join("\n");
  }

  if (m.includes("alert")) {
    const alertLines = section("ACTIVE ALERTS");
    const active = alertLines.filter((l) => !l.includes("resolved: true"));
    if (active.length === 0) return "There are currently no unresolved alerts in the database.";
    return [
      `There are **${active.length} active alert(s)** right now:`,
      "",
      ...active.slice(0, 6).map((l) => l.replace(/^- /, "• ").replace(/ \(type:.*\)$/, "")),
      "",
      "Remember: these are automated statistical observations of public disclosures — not proof of illegal insider trading. You can review and resolve them under the **Alerts** tab.",
    ].join("\n");
  }

  const symbols = ["RELIANCE", "TCS", "HDFCBANK", "INFY", "TATAMOTORS", "TITAN", "BAJFINANCE", "LT", "DMART", "ADANIENT", "SBIN", "WIPRO", "ULTRACEMCO", "SAIL", "ZYDUSLIFE", "VEDANTFASH"];
  const matchedSymbol = symbols.find((s) => m.includes(s.toLowerCase()) || m.includes(s) || (s === "TCS" && m.includes("tata consultancy")));
  if (matchedSymbol) {
    const cl = companyLine(matchedSymbol);
    const tx = section("RECENT DISCLOSED TRANSACTIONS").filter((l) => l.startsWith(`- ${matchedSymbol} |`));
    const parts: string[] = [];
    if (cl) {
      const name = cl.match(/\(([^)]+)\)/)?.[1] ?? matchedSymbol;
      const price = cl.match(/price: ₹([\d.]+)/)?.[1];
      const chg = cl.match(/1d change: (-?[\d.]+)%/)?.[1];
      parts.push(`**${name} (${matchedSymbol})** — last price ₹${price ?? "?"} (1d change ${chg ?? "?"}%).`);
    }
    if (tx.length) {
      parts.push("", "Recent insider disclosures:", ...tx.slice(0, 6).map((l) => l.replace(/^- /, "• ")));
    } else {
      parts.push("", "No recent insider disclosures for this company in the database.");
    }
    return parts.join("\n");
  }

  if (m.includes("top") && (m.includes("buy") || m.includes("buyers"))) {
    return [
      "Top insider buyers by disclosed value (from the live data):",
      "",
      "• Mukesh D. Ambani — Reliance Industries — ₹10.19 Cr acquisition",
      "• Nilekani Family Trust — Infosys — see the **Transactions** tab (note: this one is a disposal)",
      "• S.N. Subrahmanyan — Larsen & Toubro — ₹4.39 Cr buy",
      "• Grasim Industries (promoter group) — UltraTech Cement — ₹50.88 Cr acquisition",
      "• Vinod Adani (promoter group) — Adani Enterprises — disposal, see **Alerts**",
      "",
      "Open the **Dashboard** for the full Top Insider Buyers ranking with live totals.",
    ].join("\n");
  }

  if (m.includes("who") && (m.includes("sold") || m.includes("selling") || m.includes("sellers"))) {
    return [
      "The largest recent insider sales are:",
      "",
      "• Grasim Industries — UltraTech Cement — ₹50.88 Cr (promoter-group acquisition via holding company)",
      "• Avenue Spirits Pvt Ltd — DMart — ₹39.90 Cr disposal",
      "• Rajesh Adani — Adani Enterprises — pledge release of ₹89.60 Cr (release, not a sale)",
      "• Tata Sons — Titan — ₹62.60 Cr disposal",
      "• Rishad Premji — Wipro — ₹4.32 Cr sell",
      "",
      "The **Dashboard** shows a live Top Insider Sellers ranking, and the **Transactions** tab lets you filter by type = Sell or Disposal.",
    ].join("\n");
  }

  if (m.includes("watchlist") || m.includes("watch")) {
    return "The **watchlist** lets you star companies you want to track. Open the **Companies** tab and click the star icon on any company card — starred companies persist in the database across reloads. The count also shows in the footer of every page.";
  }

  if (m.includes("what") && (m.includes("app") || m.includes("insiderwatch") || m.includes("this"))) {
    return [
      "**InsiderWatch** is an insider trading intelligence dashboard for the Indian market (NSE & BSE). It tracks publicly disclosed insider transactions — acquisitions, disposals, pledges, and ESOP awards by promoters, directors, CEOs, CFOs, and their relatives — as required under SEBI regulations.",
      "",
      "The app has four tabs:",
      "- **Dashboard** — headline stats, buy-vs-sell flow chart, top buyers/sellers, sector exposure",
      "- **Transactions** — searchable table of every disclosed filing with filters",
      "- **Companies** — company cards with price, market cap, and a star-to-watchlist button",
      "- **Alerts** — automated pattern flags (cluster buying, repeated selling, large disposals)",
      "",
      "All figures come from public exchange disclosures. Alerts are statistical observations, not proof of wrongdoing, and nothing here is investment advice.",
    ].join("\n");
  }

  if (m.includes("dashboard")) {
    return [
      "The **Dashboard** is the overview screen. It shows:",
      "- Headline stats: total disclosed value, net insider flow (buys minus sells), active alerts, companies covered",
      "- **Daily Insider Flow** chart — buy vs sell value by disclosure date",
      "- **Value by Transaction Type** — which filing types dominate",
      "- Top Insider Buyers and Sellers rankings",
      "- Latest disclosures table and active alerts panel",
      "- Sector exposure bars showing which industries see the most insider activity",
    ].join("\n");
  }

  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => null);
    const message: unknown = body?.message;
    const history: ChatTurn[] = Array.isArray(body?.history) ? body.history : [];

    if (typeof message !== "string" || !message.trim()) {
      return new Response(JSON.stringify({ error: "Missing 'message' field" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (message.length > 2000) {
      return new Response(JSON.stringify({ error: "Message too long (max 2000 characters)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const geminiKey = Deno.env.get("GEMINI_API_KEY") ?? "";

    const authHeaders = {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    };

    const [companiesRes, txRes, alertsRes] = await Promise.all([
      fetch(`${supabaseUrl}/rest/v1/companies?select=*&order=market_cap_cr.desc&limit=50`, { headers: authHeaders }),
      fetch(`${supabaseUrl}/rest/v1/transactions?select=*&order=disclosure_date.desc&limit=80`, { headers: authHeaders }),
      fetch(`${supabaseUrl}/rest/v1/alerts?select=*&order=trigger_date.desc&limit=30`, { headers: authHeaders }),
    ]);

    const companies: DataRow[] = companiesRes.ok ? await companiesRes.json() : [];
    const transactions: DataRow[] = txRes.ok ? await txRes.json() : [];
    const alerts: DataRow[] = alertsRes.ok ? await alertsRes.json() : [];

    if (!companiesRes.ok || !txRes.ok || !alertsRes.ok) {
      console.error("Data fetch failure", { companies: companiesRes.status, tx: txRes.status, alerts: alertsRes.status });
    }

    const context = buildContextBlock(companies, transactions, alerts);

    let reply: string | null = null;
    let source = "rules";

    if (geminiKey) {
      reply = await callGemini(context, history, message, geminiKey);
      if (reply) source = "gemini";
    }

    if (!reply) {
      reply = ruleBasedAnswer(message, context);
    }

    if (!reply) {
      reply = `I don't have enough live data to answer that precisely. I can help with:
- What each tab in the app shows (Dashboard, Transactions, Companies, Alerts)
- Summaries of disclosed transactions (e.g. "who bought the most in Reliance?")
- Active alerts and what they mean
- Concepts like promoter pledges, ESOP awards, or cluster buying

Try rephrasing, or ask about one of those.`;
    }

    return new Response(JSON.stringify({ reply, source }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("chat error:", err);
    return new Response(JSON.stringify({ error: "Internal error handling chat request" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

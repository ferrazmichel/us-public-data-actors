# SEC EDGAR Filings & XBRL Financials Scraper (10-K/10-Q/8-K)

> **Try it now:** open the Input tab and click **Start** — the prefilled example (latest AAPL and NVDA 10-K, 10-Q and 8-K filings with audited financials) returns results in seconds. No API key needed. Works on Apify's free plan.

**What did this company actually file — and what do its audited numbers say?** This Actor pulls official SEC EDGAR filings (10-K, 10-Q, 8-K, Form 4, DEF 14A proxy statements, S-1) and US-GAAP XBRL financials by stock ticker or CIK, and compresses the SEC's bulky JSON/XBRL feeds into compact, token-efficient summaries your research workflow — or your AI agent — can consume directly. No external API key needed.

Built for equity researchers, financial-data pipelines, and AI financial agents (MCP-ready) that need primary-source SEC data without wrestling raw XBRL.

## What you get

- **Filings by ticker or CIK**: 10-K, 10-Q, 8-K, Form 4, DEF 14A, and S-1 filing metadata with direct references to the official documents.
- **XBRL financial snapshot**: normalized US-GAAP facts — revenue, net income, assets, equity, cash, profitability metrics, and balance-sheet aggregates — parsed from the official XBRL data.
- **8-K events decoded**: cryptic Form 8-K item numbers translated into human-readable material events (earnings results, cybersecurity incidents, executive changes, and more).
- **Token-efficient MCP summaries**: large SEC feeds compressed into compact structured extracts sized for LLM context windows.
- **Polite by default**: built-in request throttling and compliant User-Agent headers, per SEC fair-access rules — no API key setup on your side.

## Use cases

- **AI equity-research agents**: fetch audited GAAP financials and the latest filing references for a ticker mid-analysis, instead of letting the model recite stale figures.
- **Material-event monitoring**: watch 8-K filings for the companies you follow and get the event type decoded, not just an item number.
- **Earnings-season triage**: pull the financial snapshot for a watchlist of tickers in batch and compare revenue, net income, and cash position side by side.
- **Data pipelines**: structured SEC extracts without maintaining your own EDGAR parser and rate-limit handling.

## Pricing

Pay per result: **US$ 0.005 per filing record** (tiered down to US$ 0.0035 on higher Apify plans) plus the standard Actor start event (US$ 0.001). Pulling 100 filing records costs about US$ 0.50.

## Notes

- Data comes directly from official SEC EDGAR endpoints at query time; XBRL facts are as reported by the filer and can contain tagging errors or later restatements. Always confirm material figures in the official filing before acting on them.
- Annual (10-K) financials are audited; quarterly (10-Q) figures generally are not. This Actor retrieves and summarizes public filings — it is not investment advice.

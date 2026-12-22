# USAspending Federal Contracts & Expiring Awards Scraper

> **Try it now:** open the Input tab and click **Start** — the prefilled example (federal cybersecurity contracts) returns results in seconds. No API key needed. Works on Apify's free plan.

**Which federal contracts in your market expire soon — and who holds them today?** This Actor searches official USAspending.gov contract and grant awards and flags the ones coming up for re-compete, so you can start positioning before the recompete is announced, not after. Filter by keyword, NAICS, agency, state, recipient, award size, and date range — no API key needed.

Built for GovCon business-development teams, capture managers, competitive-intelligence analysts, and AI agents (MCP-ready) that need procurement intelligence from the official award record.

## What you get

- **Re-Compete Radar**: every award enriched with days-until-expiration and a priority label — URGENT_RECOMPETE (0–180 days), UPCOMING_RECOMPETE (181–365 days), or ACTIVE_LONG_TERM.
- **Official award data**: federal contracts and grants from the USAspending.gov API v2, with automatic pagination and direct links to each award on USAspending.gov.
- **Targeted filters**: keyword in award descriptions, NAICS industry code, awarding agency, place of performance (state), recipient, minimum award amount, and date range.
- **Market summary**: total contract volume, top incumbent contractors, top awarding agencies, and urgent re-compete alerts in one compact digest.
- **Compact MCP summaries**: token-efficient output for AI agents and chat workflows, alongside the detailed award records.

## Use cases

- **Re-compete pipeline**: list contracts in your NAICS expiring in the next 6–12 months, ranked by urgency, and start capture work while incumbents are still comfortable.
- **Incumbent tracking**: see who holds the awards in your segment, how much volume they control, and where they're exposed.
- **Agency and geography focus**: monitor which agencies buy what you sell, and where the work is performed, to aim BD effort.
- **AI agents / MCP**: give your GovCon agent a USAspending search tool it can call mid-workflow instead of guessing award values or expiration dates.

## Pricing

Pay per result: **US$ 0.005 per federal award record** (tiered down to US$ 0.0035 on higher Apify plans) plus the standard Actor start event. Pulling 100 award records costs about US$ 0.50.

## Notes

- Data comes from USAspending.gov at query time; award records are reported by federal agencies and can lag modifications, option exercises, or terminations — expiration dates in particular can shift when options are exercised. Confirm material opportunities in the official award record (linked in every result).
- A re-compete flag means the current award period is ending; it does not guarantee the work will be re-competed, or on what timeline or vehicle. This Actor surfaces signals for your capture process — it does not replace SAM.gov opportunity monitoring.

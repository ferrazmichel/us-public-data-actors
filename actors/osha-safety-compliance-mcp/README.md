# OSHA Inspections, Violations & Penalties Scraper (API)

> **Try it now:** open the Input tab and click **Start** — the prefilled example (Amazon inspections in Texas) returns results in seconds. Works on Apify's free plan.

**Has this contractor, supplier, or facility been cited by OSHA — and how badly?** This Actor searches official U.S. Department of Labor OSHA workplace inspections, citations, violations, and penalty totals, and returns structured records plus a compact summary your team — or your AI agent — can act on in seconds.

Built for vendor/contractor vetting, insurance and legal due diligence, EHS teams, and AI agents (MCP-ready) that need safety history grounded in the official OSHA record, not a company's own claims.

## What you get

- **Official inspection records**: workplace inspections, citations, and violations from the U.S. DOL OSHA Open Data API, with automatic pagination beyond the API's single-request row cap.
- **Inspections joined with violations**: each inspection linked to its violation records, with per-establishment violation counts.
- **Penalty totals**: initial and current penalty amounts, aggregated for you.
- **Severity breakdown**: violations split by type (e.g. Serious, Willful, Repeat), plus the top-cited OSHA standards.
- **Flexible filters**: company/establishment name, U.S. state, NAICS industry code, and inspection date range.
- **Compact MCP summary**: a token-efficient JSON digest (inspection counts, penalty totals, severity distribution, top standards) optimized for LLM/agent workflows.

## Use cases

- **Contractor vetting**: check a supplier's recent OSHA citations before onboarding them to your site or your supply chain.
- **Insurance / legal due diligence**: pull inspection history and penalty trends for a company — or a whole NAICS industry group in a state — before underwriting or signing.
- **Safety-market intelligence**: find high-hazard facilities or industries by NAICS + state to target safety training, PPE, or EHS software outreach.
- **AI agents / MCP**: give your compliance agent an OSHA lookup tool instead of letting it guess a company's safety record.

## Pricing

Pay per result: **US$ 0.005 per inspection record** (tiered down to US$ 0.0035 on higher Apify plans) plus the standard Actor start event (US$ 0.001). Screening 100 inspections costs about US$ 0.50.

## Notes

- Data comes from the official OSHA Open Data API at query time; records reflect what OSHA has published and can lag real-world events or be amended on contest/settlement.
- This Actor retrieves and aggregates official records — it does not assess current workplace safety. Always confirm material findings in the official OSHA record before making contracting, underwriting, or legal decisions.

# FDA Recalls Scraper – Drugs, Devices & Food (openFDA API)

> **Try it now:** open the Input tab and click **Start** — the prefilled example (ongoing Class I recalls across drugs, devices and food) returns results in seconds. No API key needed. Works on Apify's free plan.

**Is a product you stock, prescribe, ship, or sell under an FDA recall right now?** This Actor monitors official U.S. FDA recalls and enforcement actions across drugs, medical devices, and food in one search — filterable by firm, product, Class I/II/III severity, ongoing status, state, and date range — and returns normalized records with a pre-computed hazard score (CRITICAL, HIGH, MODERATE, LOW).

Built for hospitals, pharmacies, compliance and legal teams, supply-chain operators, and AI agents (MCP-ready) that need one recall feed instead of three FDA silos.

## What you get

- **One search, three domains**: drugs, medical devices, and food enforcement records from the official openFDA APIs, merged and deduplicated.
- **Precise filters**: firm, product, recall class (I/II/III), ongoing status, state, and date range, with configurable result limits.
- **Hazard risk scores**: every record pre-scored CRITICAL / HIGH / MODERATE / LOW so the dangerous ones surface first.
- **Clean, normalized data**: dates in ISO YYYY-MM-DD, extracted brand names, device names, and product identifiers — no raw FDA formatting to parse.
- **Compact MCP summaries**: machine-consumable digests optimized for healthcare, legal, compliance, and supply-chain agent workflows.

## Use cases

- **Hospital and pharmacy monitoring**: track ongoing, high-severity recalls for the manufacturers and products you actually use (e.g. catheters, pacemakers, insulin).
- **Product-liability and compliance due diligence**: search a firm's enforcement history across drugs, devices, and food simultaneously to support investigations and audits.
- **Supply-chain alerts**: run on a schedule and feed normalized, hazard-scored alerts into your inventory or QA pipeline.
- **AI agents / MCP**: give your agent an FDA recall tool it can query mid-workflow instead of relying on stale training data about what's been recalled.

## Pricing

Pay per result: **US$ 0.005 per recall record** (tiered down to US$ 0.0035 on higher Apify plans) plus the standard Actor start event (US$ 0.001). Pulling 100 recall records costs about US$ 0.50.

## Notes

- Data comes from the official openFDA APIs at query time; FDA enforcement reports are published on the FDA's schedule and can lag the initial recall announcement. Always confirm material recalls in the official FDA enforcement report before acting.
- Hazard scores are a screening aid derived from recall class and status, not a clinical or legal assessment. This Actor does not replace your recall-management obligations or professional advice.

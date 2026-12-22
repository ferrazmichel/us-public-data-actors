# EPA ECHO Facility Violations & Enforcement Scraper (API)

> **Try it now:** open the Input tab and click **Start** — the prefilled example (Tesla facilities in Texas) returns results in seconds. No API key needed. Works on Apify's free plan.

**Is this facility in trouble with the EPA?** This Actor searches official U.S. EPA ECHO records for regulated facilities and tells you, in one run, who has significant violations, formal enforcement actions, and how much they have paid in penalties — across the Clean Air Act, Clean Water Act, Safe Drinking Water Act, and RCRA (hazardous waste).

Built for environmental due diligence, corporate risk screening, consultants, and AI agents (MCP-ready) that need compliance status from the EPA's own data, not from a facility's brochure. No EPA API key needed.

## What you get

- **Live EPA ECHO data**: queries the EPA ECHO REST services directly (no API key), handling EPA QueryID negotiation and pagination for you.
- **Statute coverage**: Clean Air Act, Clean Water Act, Safe Drinking Water Act, and RCRA compliance in a single search.
- **Risk metrics**: facilities analyzed, facilities in significant non-compliance (SNC), active violations, formal enforcement actions, and total penalties.
- **Flagged high-risk facilities**: the worst offenders listed with facility identification, location, compliance status, penalty totals, and links to the official EPA facility reports.
- **MCP executive summary**: a compact, LLM-optimized summary alongside the detailed records, so an agent can assess environmental risk without burning context.

## Use cases

- **Acquisition / site due diligence**: screen a target company's or property's facilities for SNC status, open violations, and penalty history before you commit.
- **Supplier and counterparty risk**: check whether the plants behind your supply chain carry active EPA enforcement.
- **Portfolio monitoring**: track violations and formal enforcement across a geography or industry segment on a schedule.
- **AI agents / MCP**: give your agent an EPA compliance tool it can call mid-workflow instead of hallucinating a facility's record.

## Pricing

Pay per result: **US$ 0.005 per facility record** (tiered down to US$ 0.0035 on higher Apify plans) plus the standard Actor start event (US$ 0.001). Screening 100 facilities costs about US$ 0.50.

## Notes

- Data comes from the EPA ECHO system at query time; ECHO aggregates state and federal reporting and can lag or contain reporting errors — always confirm material findings in the linked official EPA facility report.
- This Actor retrieves and summarizes official records; it is not an environmental audit and does not replace a Phase I/II assessment or legal advice.

# FMCSA Carrier Lookup & Trucking Leads Scraper (USDOT/MC)

> **Try it now:** open the Input tab and click **Start** — the prefilled example (10 active Texas carriers) returns results in seconds. No API key needed. Works on Apify's free plan.

**Can you trust this carrier with your freight — and if you sell to carriers, who just got their authority?** This Actor vets U.S. motor carriers against official FMCSA/USDOT datasets and returns a clear risk verdict (PASS, CAUTION, HIGH_RISK, DO_NOT_USE) per carrier, with the authority, insurance, and safety evidence behind it. The same data doubles as a lead source: new carriers, fleet size, officers, and contacts.

Built for freight brokers, shippers, insurance agents, factoring firms, B2B sales teams, and AI agents (MCP-ready). No separate external API key setup.

## What you get

- **Risk verdict per carrier**: PASS / CAUTION / HIGH_RISK / DO_NOT_USE, with per-carrier flags for insurance, authority, and safety issues.
- **Authority check**: USDOT status, MC/MX operating authority, pending revocations, and new-authority age (a classic fraud/chameleon-carrier signal).
- **Insurance on file**: BIPD insurance/policy entries from official records.
- **Safety rating**: the carrier's official FMCSA safety rating.
- **Fleet & cargo profile**: fleet size and composition, driver counts, cargo and hazmat authorizations.
- **Contacts for leads**: company officers and contact information, plus aggregate metrics (carriers analyzed, verdict breakdown, total fleet units and drivers).
- **MCP risk summaries**: compact, agent-ready output alongside the detailed records.

## Use cases

- **Carrier vetting before booking**: look up a carrier by USDOT/MC or name and verify authority, insurance, safety rating, and revocation status before tendering a load.
- **New-carrier lead generation**: filter active carriers by location, recent authority, fleet size, and hazmat authorization; extract officers and contacts for insurance, factoring, or B2B outreach.
- **Ongoing compliance checks**: re-screen your carrier pool on a schedule and flag anyone whose authority or insurance lapses.
- **AI agents / MCP**: give your dispatch or compliance agent a carrier-verification tool instead of letting it trust a carrier packet at face value.

## Pricing

Pay per result: **US$ 0.005 per carrier record** (tiered down to US$ 0.0035 on higher Apify plans) plus the standard Actor start event (US$ 0.001). Vetting 100 carriers costs about US$ 0.50.

## Notes

- Data comes from official FMCSA/USDOT open datasets at query time; filings can lag real-world changes (insurance cancellations, revocations in progress). Confirm critical loads against the official FMCSA record before dispatch.
- The risk verdict is a screening aid based on the flags above, not a guarantee of a carrier's legitimacy or performance. Contact fields depend on what the carrier filed and may be incomplete.

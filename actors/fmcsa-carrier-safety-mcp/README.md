# FMCSA Carrier Lookup & Trucking Leads Scraper (USDOT/MC)

> **Try it now:** open the Input tab and click **Start** — the prefilled example (10 active Texas carriers) returns results in seconds. No API key needed.
> **Cost:** pay per result, $5 per 1,000 carriers (a 10-carrier run costs about $0.05). Works on Apify's free plan.

> Vet US motor carriers and extract active trucking leads using official USDOT / FMCSA open datasets—combining Company Census profiles, MC/MX operating authority, BIPD insurance coverage, and a structured MCP risk verdict (`PASS`, `CAUTION`, `HIGH_RISK`, `DO_NOT_USE`).

---

## Use Cases

1. **Automated Carrier Vetting (Freight Brokers, Shippers & AI Agents):**
   - Look up any carrier by `dotNumber`, `mcNumber`, or `carrierName`.
   - Instantly verify active USDOT status, operating authority (`Common`, `Contract`, `Broker`), pending revocations, BIPD insurance on file, safety rating (`Satisfactory` / `Conditional` / `Unsatisfactory`), and new-authority risk (< 90 days old).
2. **New Carrier & Fleet Lead Generation (Insurance Agents, Factoring & B2B Sales):**
   - Query active carriers by `state`, `city`, `addedAfterDate`, `minPowerUnits`, and `hazmatOnly`.
   - Extract company officers, phone numbers, email addresses, fleet sizes (`power_units`, `total_drivers`), and carried cargo types (`General Freight`, `Refrigerated Food`, `HazMat`, etc.).
3. **Zero External API Key Required:**
   - Queries official U.S. Department of Transportation Socrata APIs (`data.transportation.gov`) directly without any user setup.

---

## Input Parameters

| Field | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `dotNumber` | String | Official USDOT number | `"22105"` |
| `mcNumber` | String | Motor Carrier docket number | `"202830"` or `"MC-202830"` |
| `carrierName` | String | Legal or DBA company name | `"J B Hunt"` |
| `state` | String | Two-letter US physical state code | `"TX"`, `"CA"`, `"IL"` |
| `city` | String | Physical city name | `"HOUSTON"` |
| `statusCode` | String | USDOT status (`"A"`, `"I"`, `"ALL"`) | `"A"` |
| `addedAfterDate` | String | Filter newly added carriers (`YYYY-MM-DD`) | `"2026-11-01"` |
| `minPowerUnits` | Integer | Minimum truck/power unit fleet size | `5` |
| `hazmatOnly` | Boolean | Hazardous materials carriers only | `false` |
| `includeAuthorityAndInsurance` | Boolean | Join FMCSA L&I authority & policy data | `true` |
| `maxRecords` | Integer | Maximum carriers returned (1–200) | `20` |
| `outputMode` | String | `"detailed"` or `"mcp_summary"` | `"detailed"` |

---

## MCP Executive Vetting Summary Example (`OUTPUT`)

```json
{
  "title": "FMCSA / USDOT Carrier Safety & Vetting Executive Summary",
  "overall_vetting_status": "CAUTION_FLAGGED",
  "criteria": {
    "state": "TX",
    "status_code": "A"
  },
  "metrics": {
    "total_carriers_analyzed": 10,
    "verdict_breakdown": {
      "PASS": 7,
      "CAUTION": 3,
      "HIGH_RISK": 0,
      "DO_NOT_USE": 0
    },
    "total_power_units": 84,
    "total_drivers": 92,
    "carriers_with_bipd_on_file": 6,
    "hazmat_authorized_carriers": 1
  },
  "flagged_carriers": []
}
```

---

## Connect via MCP (Claude Desktop, Cursor & AI Agents)

Connect this Actor directly via Apify's official MCP server (`https://mcp.apify.com`). Always prefer `outputMode: "mcp_summary"` inside interactive chat sessions for fast responses and minimal token usage.

### Remote HTTP (Recommended — OAuth)

```json
{
  "mcpServers": {
    "fmcsa-carrier-safety": {
      "transport": "http",
      "url": "https://mcp.apify.com/?actors=ferraz_michel/fmcsa-carrier-safety-mcp"
    }
  }
}
```

### Local `npx` (`@apify/actors-mcp-server`)

```json
{
  "mcpServers": {
    "fmcsa-carrier-safety": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server",
        "--actors",
        "ferraz_michel/fmcsa-carrier-safety-mcp"
      ],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

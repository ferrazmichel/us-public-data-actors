# Shopify Store Tech Stack, Pixel & App Detector (Bulk)

Paste a list of store domains. For every **Shopify** store you get the theme, the marketing pixels **with their IDs**, the installed apps, published contact emails, social profiles, optional catalog price stats and a short list of **gap signals** you can open a sales conversation with.

**You only pay for confirmed Shopify stores.** Non-Shopify sites, invalid domains and stores that fail to load are returned with an explanation and are never billed.

## Who uses it

- **Shopify agencies and freelancers** — qualify prospects before outreach: "runs Meta + TikTok pixels but no attribution tool", "no reviews app", "no email/SMS app".
- **App and SaaS founders** — find stores using a competitor app (Yotpo, Judge.me, ReCharge, Gorgias…) or missing your category.
- **Lead-gen teams** — enrich a list from any Shopify store-list Actor with tech stack and contacts in one pass.
- **Competitor research** — see which theme, pixels and apps leading brands run, and how they price their catalog.

## Quick start

```json
{
  "domains": ["allbirds.com", "gorjana.com", "brooklinen.com"],
  "includeCatalog": true
}
```

Domains, `www` hosts and full product URLs are all accepted; duplicates are removed automatically.

## What you get for each store

| Field | Example |
|---|---|
| `isShopify`, `myshopifyDomain` | `true`, `weareallbirds.myshopify.com` |
| `themeName`, `themeSchemaName` | `[DNAM Theme July 2026]`, `allbirds-theme` (shows when a store runs a customized Dawn, etc.) |
| `pixelNames` + IDs | Meta `1689016458013442`, GA4 `G-80JGCF4NMJ`, Google Ads `AW-973522331`, Pinterest `2613388243367`, TikTok, Reddit |
| `appNames` | `Yotpo Reviews & Loyalty; Attentive SMS` (20+ app signatures across reviews, email/SMS, subscriptions, loyalty, page builders, upsell, support) |
| `webPixels` | Number of Shopify Customer Events pixels (app + custom) and their app client IDs |
| `contactEmails`, `socialLinks` | `help@allbirds.com`; Instagram, Facebook, TikTok, YouTube, Pinterest, X, LinkedIn |
| `catalog` (optional) | Products sampled, min/median/max price, % on sale, average discount, top product types, newest product date |
| `opportunitySignals` | `No product reviews app detected`, `Runs paid-social pixels without a third-party attribution tool` |
| `currency`, `country`, `locale`, `shopifyPlusSignal` | `USD`, `US`, `en` |

### Why the pixel IDs are more complete than in most detectors

Since Shopify moved tracking to **Customer Events (Web Pixels)**, the Meta, Google and Pinterest apps no longer inject `fbq(...)` or `gtag(...)` snippets into the page — so script-scanning detectors report "no Meta pixel" on stores that clearly run one. This Actor also reads Shopify's web-pixel configuration, so it finds those pixels and their IDs.

## Pricing

Pay per event: **one charge per confirmed Shopify store** (the price is shown on the Pricing tab). Catalog stats and contacts are included at no extra cost. Set a maximum cost per run in the run options and the Actor stops cleanly when it is reached.

## Use with AI agents (MCP)

Add it to Claude, Cursor or any MCP client through the [Apify MCP server](https://mcp.apify.com) and ask: *"Check these 50 Shopify stores and list the ones running Meta ads without an attribution tool, with their contact email."*

## Limits — please read

- Detection uses what the storefront publicly loads on its homepage. Tags loaded **only inside Google Tag Manager** and purely **server-side** tracking can be invisible; `opportunitySignals` therefore stays conservative (for example, it does not flag a missing Meta pixel when Elevar server-side tracking is present).
- `webPixels.status` tells you whether Shopify's pixel list was read (`ok`, `partial`, `not_found`). When it is `not_found` (common on headless storefronts), missing Meta/GA4 pixels are never reported as gaps.
- `shopifyPlusSignal` is a heuristic, not a confirmation of the Plus plan.
- Catalog stats come from the store's public `/products.json`; some stores disable it (`catalog.available = false`).
- Headless storefronts are detected as Shopify when they expose Shopify signals, but theme data may be empty.
- Emails are those **published** on the homepage; they are not verified mailboxes. Use contact data in line with CAN-SPAM, GDPR and the store's terms.

## FAQ

**Do I need a proxy?** Usually not. Turn on Apify Proxy only if many stores return errors.

**How fast is it?** Around 10 stores in parallel by default (configurable up to 50). Each store is a single homepage request, plus one request per 250 products when catalog stats are on.

**Is this affiliated with Shopify?** No. It is an independent tool that reads publicly available storefront pages.

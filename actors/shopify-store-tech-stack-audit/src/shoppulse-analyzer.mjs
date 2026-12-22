/**
 * Pure Read-Only Shopify Store Analyzer Engine (Chrome MV3 & Node.js compatible).
 */

export const FREE_EXPORT_ROW_LIMIT = 25;

const PIXEL_DEFINITIONS = [
  {
    id: "meta",
    name: "Meta / Facebook Pixel",
    category: "Paid Social",
    presenceRegex: /connect\.facebook\.net|fbq\s*\(/i,
    idRegex: /fbq\s*\(\s*['"]init['"]\s*,\s*['"](\d{10,20})['"]/gi,
  },
  {
    id: "tiktok",
    name: "TikTok Pixel",
    category: "Paid Social",
    presenceRegex: /analytics\.tiktok\.com|ttq\.load\s*\(/i,
    idRegex: /ttq\.load\s*\(\s*['"]([A-Z0-9]{12,24})['"]/gi,
  },
  {
    id: "ga4",
    name: "Google Analytics 4 (GA4)",
    category: "Analytics",
    presenceRegex: /googletagmanager\.com\/gtag|['"]G-[A-Z0-9]{6,12}['"]/i,
    idRegex: /\b(G-[A-Z0-9]{6,12})\b/g,
  },
  {
    id: "gtm",
    name: "Google Tag Manager",
    category: "Tag Management",
    presenceRegex: /googletagmanager\.com\/gtm\.js|['"]GTM-[A-Z0-9]{5,10}['"]/i,
    idRegex: /\b(GTM-[A-Z0-9]{5,10})\b/g,
  },
  {
    id: "gads",
    name: "Google Ads Conversion",
    category: "Paid Search",
    presenceRegex: /\bAW-\d{7,12}\b|googleadservices\.com/i,
    idRegex: /\b(AW-\d{7,12})\b/g,
  },
  {
    id: "pinterest",
    name: "Pinterest Tag",
    category: "Paid Social",
    presenceRegex: /ct\.pinterest\.com|pintrk\s*\(/i,
    idRegex: /pintrk\s*\(\s*['"]load['"]\s*,\s*['"](\d{8,16})['"]/gi,
  },
  {
    id: "snapchat",
    name: "Snapchat Pixel",
    category: "Paid Social",
    presenceRegex: /sc-static\.net\/scevent\.min\.js|snaptr\s*\(/i,
    idRegex: /snaptr\s*\(\s*['"]init['"]\s*,\s*['"]([0-9a-f-]{20,40})['"]/gi,
  },
  {
    id: "klaviyo",
    name: "Klaviyo Onsite Tracking",
    category: "Email & SMS",
    presenceRegex: /static\.klaviyo\.com\/onsite\/js/i,
    idRegex: /company_id=([A-Za-z0-9]{5,10})/gi,
  },
  {
    id: "clarity",
    name: "Microsoft Clarity",
    category: "Heatmaps",
    presenceRegex: /clarity\.ms\/tag\//i,
    idRegex: /clarity\.ms\/tag\/([a-z0-9]{6,14})/gi,
  },
  {
    id: "hotjar",
    name: "Hotjar",
    category: "Heatmaps",
    presenceRegex: /static\.hotjar\.com\/c\/hotjar-/i,
    idRegex: /hotjar-(\d{5,10})\.js/gi,
  },
  {
    id: "triple_whale",
    name: "Triple Whale",
    category: "Attribution",
    presenceRegex: /TriplePixel|triplewhale/i,
    idRegex: null,
  },
  {
    id: "elevar",
    name: "Elevar Server-Side Tracking",
    category: "Attribution",
    presenceRegex: /getelevar\.com|ElevarGtmSuite/i,
    idRegex: null,
  },
];

const APP_SIGNATURES = [
  { name: "Judge.me Reviews", category: "Reviews", pattern: /judge\.me|jdgm/i },
  { name: "Loox Photo Reviews", category: "Reviews", pattern: /loox\.io/i },
  { name: "Yotpo Reviews & Loyalty", category: "Reviews", pattern: /staticw2\.yotpo\.com|yotpo/i },
  { name: "Okendo Reviews", category: "Reviews", pattern: /cdn-static\.okendo\.io|okendo/i },
  { name: "Stamped.io", category: "Reviews", pattern: /stamped\.io/i },
  { name: "Klaviyo", category: "Email & SMS", pattern: /static\.klaviyo\.com/i },
  { name: "Attentive SMS", category: "Email & SMS", pattern: /cdn\.attn\.tv/i },
  { name: "Postscript SMS", category: "Email & SMS", pattern: /sdk\.postscript\.io/i },
  { name: "Omnisend", category: "Email & SMS", pattern: /omnisnippet1\.com/i },
  { name: "Privy", category: "Email & SMS", pattern: /widget\.privy\.com/i },
  { name: "Gorgias Helpdesk", category: "Support & Chat", pattern: /config\.gorgias\.chat|gorgias/i },
  { name: "Tidio Live Chat", category: "Support & Chat", pattern: /code\.tidio\.co/i },
  { name: "Zendesk Web Widget", category: "Support & Chat", pattern: /static\.zdassets\.com/i },
  { name: "ReCharge Subscriptions", category: "Subscriptions", pattern: /rechargecdn\.com|rechargeapps\.com/i },
  { name: "Skio Subscriptions", category: "Subscriptions", pattern: /skio\.com/i },
  { name: "Loop Subscriptions", category: "Subscriptions", pattern: /loopsubscriptions\.com/i },
  { name: "Smile.io Loyalty", category: "Loyalty", pattern: /cdn\.sweettooth\.io|smile\.io/i },
  { name: "LoyaltyLion", category: "Loyalty", pattern: /sdk\.loyaltylion\.net/i },
  { name: "PageFly Page Builder", category: "Page Builder", pattern: /pagefly\.io/i },
  { name: "GemPages", category: "Page Builder", pattern: /gempages\.net/i },
  { name: "Shogun Page Builder", category: "Page Builder", pattern: /getshogun\.com/i },
  { name: "Rebuy Personalization", category: "Upsell & Cart", pattern: /cdn\.rebuyengine\.com/i },
  { name: "Route Shipping Protection", category: "Post-Purchase", pattern: /cdn\.routeapp\.io/i },
  { name: "Loop Returns", category: "Post-Purchase", pattern: /loopreturns\.com/i },
];

/**
 * Extract Shopify storefront metadata, theme info, and Plus signals from a page snapshot.
 */
export function detectShopifyMetadata(snapshot = {}) {
  const html = String(snapshot.htmlCorpus || "");
  const shopifyObj = snapshot.shopifyObj || {};
  const shopUrl = String(snapshot.pageUrl || "");

  let myshopifyDomain =
    typeof shopifyObj.shop === "string" && shopifyObj.shop ? shopifyObj.shop : null;
  if (!myshopifyDomain) {
    const match = html.match(/([a-z0-9-]+\.myshopify\.com)/i);
    if (match) myshopifyDomain = match[1].toLowerCase();
  }

  let themeName =
    shopifyObj.theme && typeof shopifyObj.theme.name === "string"
      ? shopifyObj.theme.name
      : null;
  let themeId =
    shopifyObj.theme && shopifyObj.theme.id != null
      ? String(shopifyObj.theme.id)
      : null;

  if (!themeName) {
    const nameMatch = html.match(/Shopify\.theme\s*=\s*\{[^}]*"name"\s*:\s*"([^"]+)"/i);
    if (nameMatch) themeName = nameMatch[1];
  }
  if (!themeId) {
    const idMatch = html.match(/Shopify\.theme\s*=\s*\{[^}]*"id"\s*:\s*(\d+)/i);
    if (idMatch) themeId = idMatch[1];
  }

  const currency =
    (shopifyObj.currency && shopifyObj.currency.active) ||
    (html.match(/"currency"\s*:\s*"([A-Z]{3})"/) || [])[1] ||
    null;

  const country =
    shopifyObj.country ||
    (html.match(/"country"\s*:\s*"([A-Z]{2})"/) || [])[1] ||
    null;

  const locale =
    shopifyObj.locale ||
    (html.match(/Shopify\.locale\s*=\s*"([^"]+)"/) || [])[1] ||
    null;

  const hasShopifySignals = Boolean(
    myshopifyDomain ||
      themeId ||
      /cdn\.shopify\.com|\/cdn\/shop\/|Shopify\.shop/i.test(html) ||
      snapshot.hasShopifyGlobal
  );

  const isShopifyPlus = Boolean(
    /shopify-checkout-api-token|Shopify\.Checkout|plus\.shopify|checkout\.shopify\.com/i.test(
      html
    ) || snapshot.hasPlusSignals
  );

  return {
    isShopify: hasShopifySignals,
    shopUrl,
    myshopifyDomain,
    themeName,
    themeId,
    currency,
    country,
    locale,
    isShopifyPlus,
  };
}

/**
 * Detect active marketing, analytics, and attribution pixels along with extracted IDs.
 */
export function detectMarketingPixels(corpus = "", runtimeGlobals = {}) {
  const text = String(corpus || "");
  const detected = [];

  for (const pixel of PIXEL_DEFINITIONS) {
    const ids = new Set();
    let matched = pixel.presenceRegex.test(text);

    if (pixel.idRegex) {
      const re = new RegExp(pixel.idRegex.source, pixel.idRegex.flags);
      let m;
      while ((m = re.exec(text)) !== null) {
        if (m[1]) {
          ids.add(m[1]);
          matched = true;
        }
      }
    }

    if (pixel.id === "meta" && runtimeGlobals.hasFbq) matched = true;
    if (pixel.id === "tiktok" && runtimeGlobals.hasTtq) matched = true;
    if (pixel.id === "ga4" && runtimeGlobals.hasGtag) matched = true;
    if (pixel.id === "triple_whale" && runtimeGlobals.hasTriplePixel) matched = true;

    if (matched) {
      detected.push({
        id: pixel.id,
        name: pixel.name,
        category: pixel.category,
        extractedIds: [...ids],
      });
    }
  }

  return detected;
}

/**
 * Detect installed third-party Shopify storefront apps from script/DOM signatures.
 */
export function detectShopifyApps(corpus = "") {
  const text = String(corpus || "");
  const apps = [];
  for (const sig of APP_SIGNATURES) {
    if (sig.pattern.test(text)) {
      apps.push({ name: sig.name, category: sig.category });
    }
  }
  return apps;
}

/**
 * Analyze Shopify /products.json catalog pricing, discounts, vendors, and newest items.
 */
export function analyzeProductsCatalog(payload, storeOrigin = "") {
  const products = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.products)
      ? payload.products
      : [];

  const prices = [];
  const discountPercents = [];
  const vendorCounts = new Map();
  const typeCounts = new Map();
  let totalVariants = 0;
  let availableVariants = 0;
  let onSaleProducts = 0;

  for (const product of products) {
    const vendor = String(product.vendor || "Unknown").trim() || "Unknown";
    const pType = String(product.product_type || "Uncategorized").trim() || "Uncategorized";
    vendorCounts.set(vendor, (vendorCounts.get(vendor) || 0) + 1);
    typeCounts.set(pType, (typeCounts.get(pType) || 0) + 1);

    const variants = Array.isArray(product.variants) ? product.variants : [];
    let productHasSale = false;

    for (const variant of variants) {
      totalVariants += 1;
      if (variant.available !== false) availableVariants += 1;

      const price = Number.parseFloat(variant.price);
      const compareAt = Number.parseFloat(variant.compare_at_price);
      if (Number.isFinite(price) && price > 0) {
        prices.push(price);
        if (Number.isFinite(compareAt) && compareAt > price) {
          productHasSale = true;
          discountPercents.push(((compareAt - price) / compareAt) * 100);
        }
      }
    }

    if (productHasSale) onSaleProducts += 1;
  }

  const sortedPrices = [...prices].sort((a, b) => a - b);
  const count = sortedPrices.length;
  const minPrice = count ? sortedPrices[0] : 0;
  const maxPrice = count ? sortedPrices[count - 1] : 0;
  const avgPrice = count
    ? Number((sortedPrices.reduce((s, p) => s + p, 0) / count).toFixed(2))
    : 0;
  const medianPrice = count
    ? count % 2 === 1
      ? sortedPrices[Math.floor(count / 2)]
      : Number(((sortedPrices[count / 2 - 1] + sortedPrices[count / 2]) / 2).toFixed(2))
    : 0;

  const avgDiscountPercent = discountPercents.length
    ? Number(
        (discountPercents.reduce((s, d) => s + d, 0) / discountPercents.length).toFixed(1)
      )
    : 0;

  const topVendors = [...vendorCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([name, productCount]) => ({ name, productCount }));

  const topProductTypes = [...typeCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([name, productCount]) => ({ name, productCount }));

  const originClean = String(storeOrigin || "").replace(/\/$/, "");
  const newestProducts = [...products]
    .sort((a, b) => String(b.published_at || "").localeCompare(String(a.published_at || "")))
    .slice(0, 12)
    .map((p) => {
      const firstVar = Array.isArray(p.variants) && p.variants[0] ? p.variants[0] : {};
      const priceVal = Number.parseFloat(firstVar.price);
      return {
        title: String(p.title || ""),
        handle: String(p.handle || ""),
        vendor: String(p.vendor || ""),
        productType: String(p.product_type || ""),
        price: Number.isFinite(priceVal) ? priceVal : 0,
        publishedAt: String(p.published_at || "").slice(0, 10),
        url: originClean && p.handle ? `${originClean}/products/${p.handle}` : "",
      };
    });

  return {
    totalProducts: products.length,
    totalVariants,
    availableVariants,
    minPrice,
    maxPrice,
    avgPrice,
    medianPrice,
    onSaleProducts,
    onSalePercent: products.length
      ? Number(((onSaleProducts / products.length) * 100).toFixed(1))
      : 0,
    avgDiscountPercent,
    topVendors,
    topProductTypes,
    newestProducts,
  };
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serialize Shopify /products.json items into RFC-4180 CSV rows.
 */
export function productsToCsv(payload, storeOrigin = "", maxRows = Infinity) {
  const products = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.products)
      ? payload.products
      : [];

  const originClean = String(storeOrigin || "").replace(/\/$/, "");
  const headers = [
    "Handle",
    "Title",
    "Vendor",
    "Product Type",
    "Published At",
    "Variant Title",
    "SKU",
    "Price",
    "Compare At Price",
    "Discount %",
    "Available",
    "Product URL",
  ];

  const rows = [headers.join(",")];
  let dataRowsWritten = 0;

  for (const product of products) {
    const variants =
      Array.isArray(product.variants) && product.variants.length > 0
        ? product.variants
        : [{}];
    const url = originClean && product.handle ? `${originClean}/products/${product.handle}` : "";

    for (const variant of variants) {
      if (dataRowsWritten >= maxRows) {
        return { csv: rows.join("\r\n"), rowCount: dataRowsWritten, truncated: true };
      }

      const price = Number.parseFloat(variant.price);
      const compareAt = Number.parseFloat(variant.compare_at_price);
      const discount =
        Number.isFinite(price) &&
        Number.isFinite(compareAt) &&
        compareAt > price &&
        compareAt > 0
          ? (((compareAt - price) / compareAt) * 100).toFixed(1)
          : "0";

      const line = [
        product.handle || "",
        product.title || "",
        product.vendor || "",
        product.product_type || "",
        String(product.published_at || "").slice(0, 10),
        variant.title || "Default Title",
        variant.sku || "",
        Number.isFinite(price) ? price.toFixed(2) : "",
        Number.isFinite(compareAt) ? compareAt.toFixed(2) : "",
        discount,
        variant.available === false ? "false" : "true",
        url,
      ]
        .map(escapeCsvCell)
        .join(",");

      rows.push(line);
      dataRowsWritten += 1;
    }
  }

  return { csv: rows.join("\r\n"), rowCount: dataRowsWritten, truncated: false };
}

/**
 * Deterministic checksum verification for ShopPulse Pro license keys (SPPRO-XXXX-XXXX-XXXX).
 */
export function validateProLicenseKey(rawKey = "") {
  const cleaned = String(rawKey || "").trim().toUpperCase();
  const match = cleaned.match(/^SPPRO-([A-Z0-9]{4})-([A-Z0-9]{4})-([A-Z0-9]{2})([A-Z0-9]{2})$/);
  if (!match) return false;

  const payload = `${match[1]}${match[2]}${match[3]}`;
  let acc = 0;
  for (let i = 0; i < payload.length; i += 1) {
    acc += payload.charCodeAt(i) * (i + 3);
  }
  const expectedCheck = (acc % 1296).toString(36).toUpperCase().padStart(2, "0");
  return match[4] === expectedCheck;
}

/**
 * Generate a valid ShopPulse Pro license key from a 10-char seed (used for unit tests/issuance).
 */
export function computeProLicenseKey(seg1 = "SHOP", seg2 = "2026", prefix = "US") {
  const a = String(seg1).toUpperCase().slice(0, 4).padEnd(4, "X");
  const b = String(seg2).toUpperCase().slice(0, 4).padEnd(4, "0");
  const p = String(prefix).toUpperCase().slice(0, 2).padEnd(2, "A");
  const payload = `${a}${b}${p}`;
  let acc = 0;
  for (let i = 0; i < payload.length; i += 1) {
    acc += payload.charCodeAt(i) * (i + 3);
  }
  const chk = (acc % 1296).toString(36).toUpperCase().padStart(2, "0");
  return `SPPRO-${a}-${b}-${p}${chk}`;
}

async function postLicenseValidation(endpoint, payload, fetchImpl) {
  try {
    const resp = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) {
      return { ok: false, status: resp.status };
    }
    return { ok: true, data: await resp.json() };
  } catch {
    return { networkError: true };
  }
}

/**
 * Verify a ShopPulse Pro license key offline (deterministic SPPRO) or online via Dodo Payments / Polar.sh.
 */
export async function verifyLicenseKeyOnline(rawKey = "", config = {}, fetchImpl = globalThis.fetch) {
  const cleaned = String(rawKey || "").trim();
  if (!cleaned) {
    return { valid: false, reason: "Please enter a license key." };
  }

  if (validateProLicenseKey(cleaned)) {
    return {
      valid: true,
      source: "local",
      normalizedKey: cleaned.toUpperCase(),
      expiresAt: null,
    };
  }

  if ((config?.provider === "dodo" || config?.dodoValidateEndpoint) && typeof fetchImpl === "function") {
    const endpoint =
      String(config?.dodoValidateEndpoint || "").trim() ||
      "https://live.dodopayments.com/licenses/validate";
    const res = await postLicenseValidation(endpoint, { license_key: cleaned }, fetchImpl);
    if (res.networkError) {
      return {
        valid: false,
        networkError: true,
        reason: "Could not reach license server. Check your connection and try again.",
      };
    }
    if (!res.ok) {
      return {
        valid: false,
        source: "dodo",
        reason: "License key is invalid, revoked, or expired.",
      };
    }
    if (res.data?.valid === true) {
      return {
        valid: true,
        source: "dodo",
        normalizedKey: cleaned,
        expiresAt: null,
      };
    }
    return {
      valid: false,
      source: "dodo",
      reason: "License key is not active.",
    };
  }

  const orgId = String(config?.polarOrganizationId || "").trim();
  if (orgId && typeof fetchImpl === "function") {
    const endpoint =
      String(config?.polarValidateEndpoint || "").trim() ||
      "https://api.polar.sh/v1/customer-portal/license-keys/validate";
    const res = await postLicenseValidation(
      endpoint,
      { key: cleaned, organization_id: orgId },
      fetchImpl
    );
    if (res.networkError) {
      return {
        valid: false,
        networkError: true,
        reason: "Could not reach license server. Check your connection and try again.",
      };
    }
    if (!res.ok) {
      return {
        valid: false,
        source: "polar",
        reason: "License key is invalid, revoked, or expired.",
      };
    }
    const expiresAt = res.data?.expires_at || null;
    const notExpired = !expiresAt || Date.parse(expiresAt) > Date.now();
    if (res.data?.status === "granted" && notExpired) {
      return {
        valid: true,
        source: "polar",
        normalizedKey: cleaned,
        expiresAt,
      };
    }
    return {
      valid: false,
      source: "polar",
      reason: "License key is not active.",
    };
  }

  return {
    valid: false,
    reason: "Invalid license key format. Check your Pro key and try again.",
  };
}

/**
 * Format a compact Markdown competitor teardown summary for copying or export.
 */
export function buildCompetitorAuditMarkdown({ metadata, pixels, apps, catalog }) {
  const lines = [
    `# Competitor Teardown: ${metadata.myshopifyDomain || metadata.shopUrl || "Shopify Store"}`,
    `- **Store URL:** ${metadata.shopUrl || "N/A"}`,
    `- **Theme:** ${metadata.themeName || "Unknown"} (ID: ${metadata.themeId || "N/A"})`,
    `- **Currency / Country:** ${metadata.currency || "N/A"} / ${metadata.country || "N/A"}`,
    `- **Shopify Plus Signals:** ${metadata.isShopifyPlus ? "Yes" : "Standard / Unconfirmed"}`,
    "",
    `## Active Marketing Pixels (${pixels.length})`,
    ...(pixels.length
      ? pixels.map(
          (p) =>
            `- **${p.name}** (${p.category})${p.extractedIds.length ? `: \`${p.extractedIds.join(", ")}\`` : ""}`
        )
      : ["- None detected"]),
    "",
    `## Detected Shopify Apps (${apps.length})`,
    ...(apps.length
      ? apps.map((a) => `- **${a.name}** — ${a.category}`)
      : ["- None detected"]),
    "",
    "## Catalog & Pricing Snapshot",
    `- **Sampled Products / Variants:** ${catalog.totalProducts} / ${catalog.totalVariants}`,
    `- **Price Range:** ${catalog.minPrice.toFixed(2)} – ${catalog.maxPrice.toFixed(2)} (Avg ${catalog.avgPrice.toFixed(2)} | Median ${catalog.medianPrice.toFixed(2)})`,
    `- **On-Sale Products:** ${catalog.onSaleProducts} (${catalog.onSalePercent}%, Avg Markdown ${catalog.avgDiscountPercent}%)`,
  ];
  return lines.join("\n");
}

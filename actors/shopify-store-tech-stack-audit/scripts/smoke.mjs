// Local smoke test against live stores: node scripts/smoke.mjs gorjana.com allbirds.com
import { fetchCatalog, fetchStorefront, normalizeStoreUrl } from '../src/fetchStore.mjs';
import { auditStorefront, summarizeCatalog } from '../src/audit.mjs';

const targets = process.argv.slice(2);
if (!targets.length) targets.push('gorjana.com', 'allbirds.com', 'brooklinen.com');

for (const raw of targets) {
  const origin = normalizeStoreUrl(raw);
  if (!origin) {
    console.log(raw, 'INVALID');
    continue;
  }
  try {
    const page = await fetchStorefront(origin);
    const r = auditStorefront({ input: raw, origin, ...page });
    if (r.isShopify) {
      r.catalog = summarizeCatalog(await fetchCatalog(new URL(page.finalUrl).origin, { maxPages: 1 }), page.finalUrl);
    }
    console.log(JSON.stringify({
      input: r.input,
      domain: r.domain,
      status: r.httpStatus,
      isShopify: r.isShopify,
      theme: r.themeName,
      schema: r.themeSchemaName,
      plusSignal: r.shopifyPlusSignal,
      pixels: r.pixelNames,
      meta: r.metaPixelIds,
      ga4: r.ga4Ids,
      gads: r.googleAdsIds,
      pinterest: r.pinterestTagIds,
      apps: r.appNames,
      webPixels: r.webPixels,
      emails: r.contactEmails,
      social: r.socialLinks,
      catalog: r.catalog,
      signals: r.opportunitySignals,
    }, null, 1));
  } catch (err) {
    console.log(raw, 'ERROR', err.name, err.message);
  }
}

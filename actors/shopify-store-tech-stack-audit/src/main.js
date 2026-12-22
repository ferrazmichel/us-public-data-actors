import { Actor, log } from 'apify';
import { fetch as undiciFetch, ProxyAgent } from 'undici';
import { fetchCatalog, fetchStorefront, normalizeStoreUrl } from './fetchStore.mjs';
import { auditStorefront, summarizeCatalog } from './audit.mjs';

const CHARGE_EVENT = 'store-analyzed';

await Actor.init();

const {
  domains = [],
  includeCatalog = false,
  maxCatalogPages = 2,
  includeContacts = true,
  maxConcurrency = 10,
  proxyConfiguration,
} = (await Actor.getInput()) ?? {};

const targets = [];
const seen = new Set();
for (const raw of Array.isArray(domains) ? domains : []) {
  const origin = normalizeStoreUrl(raw);
  if (!origin) {
    await Actor.pushData({ input: String(raw), isShopify: false, error: 'Invalid domain or URL' });
  } else if (!seen.has(origin)) {
    seen.add(origin);
    targets.push({ raw, origin });
  }
}

if (!targets.length) {
  await Actor.fail('Add at least one store domain or URL to "domains".');
}

const useProxy = Boolean(proxyConfiguration?.useApifyProxy || proxyConfiguration?.proxyUrls?.length);
const proxy = useProxy ? await Actor.createProxyConfiguration(proxyConfiguration) : null;

let checked = 0;
let shopifyCount = 0;
let stopped = false;

async function auditTarget({ raw, origin }) {
  if (stopped) return;
  const opts = { timeoutMs: 25_000 };
  if (proxy) {
    opts.fetchImpl = undiciFetch;
    opts.dispatcher = proxyAgentFor(await proxy.newUrl());
  }

  let record;
  try {
    const page = await fetchStorefront(origin, opts);
    record = auditStorefront({ input: raw, origin, ...page, includeContacts });
    // Shopify occasionally serves a themed page without the Web Pixels list; one retry usually gets the full page.
    if (record.isShopify && record.themeId && record.webPixels.status === 'not_found') {
      const retryPage = await fetchStorefront(origin, opts);
      const retry = auditStorefront({ input: raw, origin, ...retryPage, includeContacts });
      if (retry.webPixels.status !== 'not_found') {
        record = retry;
        page.finalUrl = retryPage.finalUrl;
      }
    }
    if (record.isShopify && includeCatalog) {
      const finalOrigin = new URL(page.finalUrl).origin;
      const catalog = await fetchCatalog(finalOrigin, { ...opts, maxPages: Math.min(Math.max(1, maxCatalogPages), 10) });
      record.catalog = summarizeCatalog(catalog, finalOrigin);
    }
  } catch (err) {
    record = {
      input: String(raw),
      url: origin,
      isShopify: false,
      error: err?.name === 'TimeoutError' ? 'Timed out' : `Could not load store: ${err?.cause?.code || err?.message || err}`,
      checkedAt: new Date().toISOString(),
    };
  }

  // Only confirmed Shopify storefronts are billed; errors and non-Shopify sites are free.
  if (record.isShopify) {
    shopifyCount += 1;
    const charge = await Actor.pushData(record, CHARGE_EVENT);
    if (charge?.eventChargeLimitReached) {
      stopped = true;
      log.info('Maximum cost per run reached; stopping early.');
    }
  } else {
    await Actor.pushData(record);
  }

  checked += 1;
  if (checked % 25 === 0) {
    await Actor.setStatusMessage(`Checked ${checked}/${targets.length} sites — ${shopifyCount} Shopify stores`);
  }
}

function proxyAgentFor(proxyUrl) {
  const url = new URL(proxyUrl);
  const credentials = url.username
    ? Buffer.from(`${decodeURIComponent(url.username)}:${decodeURIComponent(url.password)}`).toString('base64')
    : null;
  return new ProxyAgent({ uri: `${url.protocol}//${url.host}`, ...(credentials ? { token: `Basic ${credentials}` } : {}) });
}

async function runPool(items, size, worker) {
  let next = 0;
  const runners = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length && !stopped) {
      const item = items[next];
      next += 1;
      await worker(item);
    }
  });
  await Promise.all(runners);
}

await runPool(targets, Math.min(Math.max(1, Number(maxConcurrency) || 10), 50), auditTarget);
await Actor.setStatusMessage(`Done: ${checked} sites checked, ${shopifyCount} Shopify stores (only Shopify stores are billed).`);
await Actor.exit();

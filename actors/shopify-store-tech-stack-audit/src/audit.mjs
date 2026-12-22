import {
  analyzeProductsCatalog,
  detectMarketingPixels,
  detectShopifyApps,
  detectShopifyMetadata,
} from './shoppulse-analyzer.mjs';
import { classifyWebPixels, extractWebPixels } from './webPixels.mjs';

const PIXEL_INFO = {
  meta: { name: 'Meta / Facebook Pixel', category: 'Paid Social' },
  tiktok: { name: 'TikTok Pixel', category: 'Paid Social' },
  ga4: { name: 'Google Analytics 4 (GA4)', category: 'Analytics' },
  gtm: { name: 'Google Tag Manager', category: 'Tag Management' },
  gads: { name: 'Google Ads Conversion', category: 'Paid Search' },
  pinterest: { name: 'Pinterest Tag', category: 'Paid Social' },
  snapchat: { name: 'Snapchat Pixel', category: 'Paid Social' },
  reddit: { name: 'Reddit Pixel', category: 'Paid Social' },
  elevar: { name: 'Elevar Server-Side Tracking', category: 'Attribution' },
};

const PAID_SOCIAL = ['meta', 'tiktok', 'pinterest', 'snapchat', 'reddit'];
const ATTRIBUTION = ['triple_whale', 'elevar'];

const SOCIAL_PATTERNS = [
  { platform: 'instagram', re: /\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9_.]{2,30})/g, skip: ['p', 'explore', 'reel', 'stories'] },
  { platform: 'facebook', re: /\/\/(?:www\.|m\.)?facebook\.com\/([A-Za-z0-9_.-]{2,60})/g, skip: ['tr', 'sharer', 'sharer.php', 'dialog', 'plugins', 'share'] },
  { platform: 'tiktok', re: /\/\/(?:www\.)?tiktok\.com\/@([A-Za-z0-9_.]{2,30})/g, skip: [] },
  { platform: 'youtube', re: /\/\/(?:www\.)?youtube\.com\/((?:@|channel\/|c\/|user\/)[A-Za-z0-9_.-]{2,60})/g, skip: [] },
  { platform: 'pinterest', re: /\/\/(?:www\.)?pinterest\.com\/([A-Za-z0-9_]{2,30})/g, skip: ['pin', 'search'] },
  { platform: 'x', re: /\/\/(?:www\.)?(?:twitter|x)\.com\/([A-Za-z0-9_]{2,15})/g, skip: ['intent', 'share', 'home', 'i'] },
  { platform: 'linkedin', re: /\/\/(?:www\.)?linkedin\.com\/company\/([A-Za-z0-9_-]{2,80})/g, skip: [] },
];

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)*\.[A-Z]{2,24}/gi;
const EMAIL_NOISE = /\.(png|jpe?g|gif|webp|svg|avif)$|example\.(com|org)|sentry|wixpress|domain\.com|email\.com|yourstore|@2x|@3x/i;

export function auditStorefront({ input, origin, finalUrl, httpStatus, html, includeContacts = true }) {
  const corpus = String(html || '');
  const meta = detectShopifyMetadata({ htmlCorpus: corpus, pageUrl: finalUrl || origin });
  const webPixels = classifyWebPixels(extractWebPixels(corpus));
  const pixels = mergePixels(detectMarketingPixels(corpus), webPixels.detected, corpus);
  const apps = detectShopifyApps(corpus);
  const idsOf = (id) => pixels.find((p) => p.id === id)?.extractedIds ?? [];

  return {
    input: String(input ?? origin),
    domain: hostOf(finalUrl || origin),
    url: finalUrl || origin,
    httpStatus,
    isShopify: meta.isShopify,
    myshopifyDomain: meta.myshopifyDomain,
    themeName: meta.themeName,
    themeSchemaName: (corpus.match(/Shopify\.theme\s*=\s*\{[^}]*"schema_name"\s*:\s*"([^"]+)"/i) || [])[1] ?? null,
    themeId: meta.themeId,
    shopifyPlusSignal: meta.isShopifyPlus,
    currency: meta.currency,
    country: meta.country,
    locale: meta.locale,
    pixelCount: pixels.length,
    pixelNames: pixels.map((p) => p.name).join('; '),
    pixels,
    metaPixelIds: idsOf('meta'),
    ga4Ids: idsOf('ga4'),
    gtmIds: idsOf('gtm'),
    googleAdsIds: idsOf('gads'),
    tiktokPixelIds: idsOf('tiktok'),
    pinterestTagIds: idsOf('pinterest'),
    appCount: apps.length,
    appNames: apps.map((a) => a.name).join('; '),
    apps,
    webPixels: webPixels.summary,
    ...(includeContacts ? extractContacts(corpus) : {}),
    catalog: null,
    opportunitySignals: meta.isShopify ? opportunitySignals(pixels, apps, webPixels.summary.status) : [],
    error: null,
    checkedAt: new Date().toISOString(),
  };
}

export function summarizeCatalog({ available, products, pages, truncated }, origin) {
  if (!available) return { available: false };
  const stats = analyzeProductsCatalog(products, origin);
  return {
    available: true,
    productsSampled: stats.totalProducts,
    pagesFetched: pages,
    truncated,
    minPrice: stats.minPrice,
    maxPrice: stats.maxPrice,
    avgPrice: stats.avgPrice,
    medianPrice: stats.medianPrice,
    onSalePercent: stats.onSalePercent,
    avgDiscountPercent: stats.avgDiscountPercent,
    topVendors: stats.topVendors.slice(0, 5),
    topProductTypes: stats.topProductTypes.slice(0, 5),
    newestProductPublishedAt: stats.newestProducts[0]?.publishedAt || null,
  };
}

export function extractContacts(html = '') {
  const emails = new Set();
  for (const m of html.matchAll(/mailto:([^"'?\s<>\\]+)/gi)) {
    addEmail(emails, safeDecode(m[1]));
  }
  for (const m of html.matchAll(EMAIL_RE)) addEmail(emails, m[0]);

  const socialLinks = {};
  for (const { platform, re, skip } of SOCIAL_PATTERNS) {
    for (const m of html.matchAll(re)) {
      const handle = m[1].replace(/\/$/, '');
      if (skip.includes(handle.toLowerCase())) continue;
      socialLinks[platform] = m[0].replace(/^\/\//, 'https://');
      break;
    }
  }
  return { contactEmails: [...emails].slice(0, 10), socialLinks };
}

function mergePixels(scriptPixels, webPixelHits, corpus) {
  const byId = new Map(scriptPixels.map((p) => [p.id, { ...p, extractedIds: [...p.extractedIds] }]));
  const hits = [...webPixelHits];
  if (/redditstatic\.com\/ads\/pixel\.js|\brdt\s*\(\s*['"]init/i.test(corpus)) hits.push({ id: 'reddit', extractedIds: [] });

  for (const hit of hits) {
    const existing = byId.get(hit.id);
    if (existing) {
      existing.extractedIds = [...new Set([...existing.extractedIds, ...hit.extractedIds])];
    } else {
      const info = PIXEL_INFO[hit.id] ?? { name: hit.id, category: 'Other' };
      byId.set(hit.id, { id: hit.id, name: info.name, category: info.category, extractedIds: hit.extractedIds });
    }
  }
  return [...byId.values()];
}

function opportunitySignals(pixels, apps, webPixelsStatus) {
  const pixelIds = new Set(pixels.map((p) => p.id));
  const appCategories = new Set(apps.map((a) => a.category));
  const signals = [];
  // Meta/GA4 usually live only in the Web Pixels list, so without it their absence proves nothing.
  const pixelListRead = webPixelsStatus === 'ok' || webPixelsStatus === 'partial';
  // Server-side suites (Elevar) forward Meta/GA4 events without client-side tags, so absence is not a gap there.
  const serverSide = pixelIds.has('elevar');
  const canJudgeAdPixels = pixelListRead && !serverSide;
  if (!pixelIds.has('meta') && canJudgeAdPixels) signals.push('No Meta (Facebook/Instagram) pixel detected');
  if (!pixelIds.has('ga4') && !pixelIds.has('gtm') && canJudgeAdPixels) {
    signals.push('No Google Analytics 4 or Google Tag Manager detected');
  }
  if (!appCategories.has('Email & SMS') && !pixelIds.has('klaviyo')) signals.push('No email/SMS marketing app detected');
  if (!appCategories.has('Reviews')) signals.push('No product reviews app detected');
  if (PAID_SOCIAL.some((id) => pixelIds.has(id)) && !ATTRIBUTION.some((id) => pixelIds.has(id))) {
    signals.push('Runs paid-social pixels without a third-party attribution tool (e.g. Triple Whale, Elevar)');
  }
  return signals;
}

function addEmail(set, raw) {
  // JSON-escaped HTML leaves "\u003e"-style prefixes glued to addresses.
  const email = String(raw || '').trim().toLowerCase().replace(/^(?:u00[0-9a-f]{2})+/, '').replace(/\\+$/, '');
  if (!email.includes('@') || email.length > 80 || EMAIL_NOISE.test(email)) return;
  set.add(email);
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

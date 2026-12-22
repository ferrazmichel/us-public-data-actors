const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const MAX_HTML_CHARS = 3_000_000;
const CATALOG_PAGE_SIZE = 250;

export function normalizeStoreUrl(raw) {
  let value = String(raw ?? '').trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  try {
    const url = new URL(value);
    if (!url.hostname.includes('.')) return null;
    return `https://${url.hostname.toLowerCase()}`;
  } catch {
    return null;
  }
}

export async function fetchStorefront(origin, opts = {}) {
  const res = await request(origin, 'text/html,application/xhtml+xml', opts);
  const html = (await res.text()).slice(0, MAX_HTML_CHARS);
  return { httpStatus: res.status, finalUrl: res.url || origin, html };
}

export async function fetchCatalog(origin, { maxPages = 2, ...opts } = {}) {
  const products = [];
  let pages = 0;
  for (let page = 1; page <= maxPages; page += 1) {
    const res = await request(`${origin}/products.json?limit=${CATALOG_PAGE_SIZE}&page=${page}`, 'application/json', opts);
    if (!res.ok) break;
    let data;
    try {
      data = await res.json();
    } catch {
      break;
    }
    const batch = Array.isArray(data?.products) ? data.products : [];
    pages += 1;
    products.push(...batch);
    if (batch.length < CATALOG_PAGE_SIZE) return { available: true, products, pages, truncated: false };
  }
  return { available: pages > 0, products, pages, truncated: pages === maxPages };
}

function request(url, accept, { fetchImpl = globalThis.fetch, dispatcher, timeoutMs = 25_000 } = {}) {
  return fetchImpl(url, {
    headers: { 'user-agent': USER_AGENT, accept, 'accept-language': 'en-US,en;q=0.9' },
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
    ...(dispatcher ? { dispatcher } : {}),
  });
}

// Shopify Web Pixels are declared in `webPixelsConfigList`; their fbq/ttq snippets usually never appear in the HTML.

const META_APP_CLIENT_ID = '2329312';

export function extractWebPixels(html = '') {
  const text = String(html);
  let keyIdx = text.indexOf('webPixelsConfigList');
  while (keyIdx !== -1) {
    const start = text.indexOf('[', keyIdx);
    if (start !== -1 && start - keyIdx <= 40) {
      const end = findClosingBracket(text, start);
      if (end !== -1) return parseList(text, start, end);
    }
    keyIdx = text.indexOf('webPixelsConfigList', keyIdx + 1);
  }
  return { status: 'not_found', pixels: [] };
}

// One malformed entry must not hide the others, so fall back to parsing objects one by one.
function parseList(text, start, end) {
  try {
    const list = JSON.parse(text.slice(start, end + 1));
    if (Array.isArray(list)) return { status: 'ok', pixels: list.map(toPixel) };
  } catch {
    // handled below
  }

  const pixels = [];
  let i = start + 1;
  while (i < end) {
    const objStart = text.indexOf('{', i);
    if (objStart === -1 || objStart > end) break;
    const objEnd = findClosingBracket(text, objStart);
    if (objEnd === -1 || objEnd > end) break;
    try {
      pixels.push(toPixel(JSON.parse(text.slice(objStart, objEnd + 1))));
    } catch {
      // skip the malformed entry
    }
    i = objEnd + 1;
  }
  return { status: pixels.length ? 'partial' : 'parse_error', pixels };
}

function toPixel(p) {
  return {
    id: String(p?.id ?? ''),
    type: String(p?.type ?? ''),
    apiClientId: p?.apiClientId != null ? String(p.apiClientId) : null,
    config: parseJsonObject(p?.configuration),
  };
}

export function classifyWebPixels({ status = 'not_found', pixels: webPixels = [] } = {}) {
  const found = new Map();
  const add = (id, value) => {
    if (!found.has(id)) found.set(id, new Set());
    if (value) found.get(id).add(String(value));
  };

  for (const p of webPixels) {
    const c = p.config || {};
    if (c.pixel_type === 'facebook_pixel' || p.apiClientId === META_APP_CLIENT_ID) add('meta', c.pixel_id);

    const google = typeof c.config === 'string' ? parseJsonObject(c.config) : c.config;
    if (google && Array.isArray(google.google_tag_ids)) {
      for (const tagId of google.google_tag_ids) {
        if (/^G-/.test(tagId)) add('ga4', tagId);
        else if (/^AW-/.test(tagId)) add('gads', tagId);
      }
    }

    if (typeof c.pixelCode === 'string') add('tiktok', c.pixelCode);
    const pinTag = c.tagID ?? c.tagId;
    if (pinTag != null && /^\d{10,16}$/.test(String(pinTag))) add('pinterest', pinTag);
    if (typeof c.redditPixelId === 'string') add('reddit', c.redditPixelId);
    if (typeof c.config_url === 'string' && /getelevar\.com/i.test(c.config_url)) add('elevar');
  }

  return {
    detected: [...found.entries()].map(([id, ids]) => ({ id, extractedIds: [...ids] })),
    summary: {
      status,
      total: webPixels.length,
      appPixels: webPixels.filter((p) => p.type === 'APP').length,
      customPixels: webPixels.filter((p) => p.type === 'CUSTOM').length,
      apiClientIds: [...new Set(webPixels.map((p) => p.apiClientId).filter(Boolean))],
    },
  };
}

function findClosingBracket(text, start) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '[' || ch === '{') depth += 1;
    else if (ch === ']' || ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function parseJsonObject(value) {
  if (value && typeof value === 'object') return value;
  if (typeof value !== 'string' || !value.trim()) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

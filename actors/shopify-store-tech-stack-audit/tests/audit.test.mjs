import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyWebPixels, extractWebPixels } from '../src/webPixels.mjs';
import { auditStorefront, extractContacts } from '../src/audit.mjs';
import { normalizeStoreUrl } from '../src/fetchStore.mjs';

const webPixelsJson = JSON.stringify([
  { id: '1', configuration: JSON.stringify({ pixel_id: '1689016458013442', pixel_type: 'facebook_pixel' }), type: 'APP', apiClientId: 2329312 },
  { id: '2', configuration: JSON.stringify({ config: JSON.stringify({ google_tag_ids: ['AW-973522331', 'G-80JGCF4NMJ'] }) }), type: 'APP', apiClientId: 1780363 },
  { id: '3', configuration: JSON.stringify({ tagID: '2613388243367' }), type: 'APP', apiClientId: 3009811 },
  { id: '4', configuration: JSON.stringify({ redditPixelId: 't2_b4kw4fzh' }), type: 'APP', apiClientId: 304258285569 },
  { id: '5', configuration: '{}', type: 'CUSTOM', apiClientId: null },
]);

const shopifyHtml = `<html><head>
<script>Shopify.shop = "demo-store.myshopify.com"; Shopify.theme = {"name":"Spring Launch","id":123456,"schema_name":"Dawn","schema_version":"15.0.0"};</script>
<script>var init = { webPixelsConfigList: ${webPixelsJson}, other: 1 };</script>
<script src="https://cdn.shopify.com/s/files/app.js"></script>
<script src="https://static.klaviyo.com/onsite/js/klaviyo.js?company_id=AbC123"></script>
</head><body>
<a href="mailto:hello@demo-store.com?subject=Hi">Email us</a>
<img src="logo@2x.png">
<a href="https://www.instagram.com/demostore/">IG</a>
<a href="https://www.facebook.com/tr?id=1">pixel</a>
<a href="https://www.facebook.com/demostore">FB</a>
<a href="https://fedex.com/track">Track</a>
</body></html>`;

test('extracts and classifies Shopify web pixels', () => {
  const extracted = extractWebPixels(shopifyHtml);
  assert.equal(extracted.status, 'ok');
  assert.equal(extracted.pixels.length, 5);
  const { detected, summary } = classifyWebPixels(extracted);
  const ids = Object.fromEntries(detected.map((d) => [d.id, d.extractedIds]));
  assert.deepEqual(ids.meta, ['1689016458013442']);
  assert.deepEqual(ids.ga4, ['G-80JGCF4NMJ']);
  assert.deepEqual(ids.gads, ['AW-973522331']);
  assert.deepEqual(ids.pinterest, ['2613388243367']);
  assert.deepEqual(ids.reddit, ['t2_b4kw4fzh']);
  assert.equal(summary.customPixels, 1);
});

test('returns no web pixels when the config list is absent or malformed', () => {
  assert.deepEqual(extractWebPixels('<html></html>'), { status: 'not_found', pixels: [] });
  assert.equal(extractWebPixels('webPixelsConfigList: [{"id": broken}]').status, 'parse_error');
});

test('keeps valid web pixels when one entry is malformed', () => {
  const html = 'webPixelsConfigList: [{"id":"1","configuration":"{\\"pixel_id\\":\\"123456789012345\\",\\"pixel_type\\":\\"facebook_pixel\\"}","type":"APP","apiClientId":2329312},{"id": broken}]';
  const extracted = extractWebPixels(html);
  assert.equal(extracted.status, 'partial');
  assert.deepEqual(classifyWebPixels(extracted).detected, [{ id: 'meta', extractedIds: ['123456789012345'] }]);
});

test('does not claim missing Meta/GA4 when the pixel list could not be read', () => {
  const html = '<script>Shopify.shop = "a.myshopify.com"; Shopify.theme = {"name":"T","id":1};</script>';
  const r = auditStorefront({ input: 'a.com', origin: 'https://a.com', finalUrl: 'https://a.com/', httpStatus: 200, html });
  assert.equal(r.webPixels.status, 'not_found');
  assert.ok(!r.opportunitySignals.some((s) => /Meta|Google Analytics/.test(s)));
});

test('audits a Shopify storefront end to end', () => {
  const r = auditStorefront({ input: 'demo-store.com', origin: 'https://demo-store.com', finalUrl: 'https://www.demo-store.com/', httpStatus: 200, html: shopifyHtml });
  assert.equal(r.isShopify, true);
  assert.equal(r.domain, 'demo-store.com');
  assert.equal(r.myshopifyDomain, 'demo-store.myshopify.com');
  assert.equal(r.themeSchemaName, 'Dawn');
  assert.deepEqual(r.metaPixelIds, ['1689016458013442']);
  assert.match(r.appNames, /Klaviyo/);
  assert.deepEqual(r.contactEmails, ['hello@demo-store.com']);
  assert.equal(r.socialLinks.instagram, 'https://www.instagram.com/demostore');
  assert.equal(r.socialLinks.facebook, 'https://www.facebook.com/demostore');
  assert.equal(r.socialLinks.x, undefined);
  assert.ok(r.opportunitySignals.includes('No product reviews app detected'));
  assert.ok(r.opportunitySignals.some((s) => s.startsWith('Runs paid-social pixels')));
});

test('does not flag non-Shopify sites', () => {
  const r = auditStorefront({ input: 'x.com', origin: 'https://x.com', finalUrl: 'https://x.com/', httpStatus: 200, html: '<html>hello</html>' });
  assert.equal(r.isShopify, false);
  assert.deepEqual(r.opportunitySignals, []);
});

test('cleans JSON-escaped emails', () => {
  const { contactEmails } = extractContacts('"\\u003ecare@shop.com\\u003c" <a href="mailto:care@shop.com\\">');
  assert.deepEqual(contactEmails, ['care@shop.com']);
});

test('normalizes store inputs to an https origin', () => {
  assert.equal(normalizeStoreUrl('Allbirds.com'), 'https://allbirds.com');
  assert.equal(normalizeStoreUrl('http://www.gorjana.com/products/x?y=1'), 'https://www.gorjana.com');
  assert.equal(normalizeStoreUrl('not a domain'), null);
  assert.equal(normalizeStoreUrl(''), null);
});

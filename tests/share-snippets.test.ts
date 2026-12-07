import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildShareSnippets, sameOriginShareUrl } from '../services/shareSnippets.js';

const base = 'https://example.test/';

test('embeds represent titles as literal text and resolve same-origin paths', () => {
  const { htmlEmbedSnippet, markdownSnippet } = buildShareSnippets(
    'Audio & Video [Draft] "A"', '/#/stack/blueprint?one=1&two=2', '/social-card.png', base,
  );
  assert.match(htmlEmbedSnippet, /Audio &amp; Video \[Draft\] &quot;A&quot;/);
  assert.match(htmlEmbedSnippet, /https:\/\/example\.test\/social-card\.png/);
  assert.match(htmlEmbedSnippet, /one=1&amp;two=2/);
  assert.match(markdownSnippet, /Audio &#38; Video &#91;Draft&#93; &#34;A&#34;/);
});

test('off-site destinations fall back to local pages and assets', () => {
  assert.equal(sameOriginShareUrl('https://elsewhere.example/readme', base, '/'), base);
  assert.equal(sameOriginShareUrl('/social-card.png', base, '/'), base + 'social-card.png');
});

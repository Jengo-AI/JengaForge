import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = 'https://jenga-forge.vercel.app';
const pages = ['ai-tools-kenya', 'compare-ai-tools', 'ai-workflow-stacks'];
const read = (path: string) => readFileSync(path, 'utf8');

test('public discovery pages are crawlable, distinct and use canonical non-fragment URLs', () => {
  const sitemap = read('public/sitemap.xml');
  const expected = [root + '/', ...pages.map(page => `${root}/discover/${page}.html`)];
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]), expected);
  const robots = read('public/robots.txt');
  assert.match(robots, /User-agent: \*\nAllow: \/\nDisallow: \/api\//);
  assert.ok(robots.includes(`Sitemap: ${root}/sitemap.xml`));
  const titles = new Set<string>();
  for (const page of pages) {
    const html = read(`discover/${page}.html`);
    assert.ok(html.includes(`<link rel="canonical" href="${root}/discover/${page}.html"`));
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title);
    titles.add(title);
    assert.match(html, /<h1[^>]*>[^<]+<\/h1>/);
    assert.ok(html.includes('href="/#'));
    assert.match(html, /data-clarity-mask="true"/);
  }
  assert.equal(titles.size, pages.length);
  const home = read('index.html');
  for (const page of pages) assert.ok(home.includes(`/discover/${page}.html`));
  assert.ok(home.includes('name="google-site-verification"'));
  assert.ok(home.includes('name="msvalidate.01"'));
});

test('Clarity origins are limited to marketing page headers and existing API rewrite remains intact', () => {
  const config = JSON.parse(read('vercel.json'));
  assert.equal(config.rewrites[0].destination, '/api/index');
  const appHeaders = config.headers[0];
  const appCsp = appHeaders.headers.find((header: {key: string}) => header.key === 'Content-Security-Policy').value;
  assert.doesNotMatch(appCsp, /clarity\.ms|c\.bing\.com/);
  const discoveryHeaders = config.headers.find((header: {source: string}) => header.source === '/discover/:path*');
  assert.ok(discoveryHeaders);
  const discoveryCsp = discoveryHeaders.headers.find((header: {key: string}) => header.key === 'Content-Security-Policy').value;
  assert.match(discoveryCsp, /https:\/\/\*\.clarity\.ms/);
  assert.doesNotMatch(discoveryCsp.split(';').find((value:string) => value.includes('script-src ')), /unsafe-inline|unsafe-eval/);
});

test('the guide analytics script requests nothing without an explicit allowed-site consent', async () => {
  const { transformSync } = await import('esbuild');
  const { runInNewContext } = await import('node:vm');
  const script = transformSync(read('discover/clarity.ts'), {
    loader: 'ts',
    define: { 'import.meta.env.VITE_CLARITY_PROJECT_ID': '"abcdefghij"' },
  }).code;
  type Listener = () => void;
  const simulate = (origin: string, pathname: string, search = '', stored: string | null = null) => {
    const listeners: Record<string, Listener> = {};
    const append: { src?: string }[] = [];
    const controls = new Map<string, { hidden: boolean; textContent: string; addEventListener: (name: string, callback: Listener) => void }>();
    let reloaded = false;
    let choice = stored;
    for (const id of ['analytics-preferences', 'enable-analytics', 'decline-analytics', 'analytics-status']) {
      controls.set(id, { hidden: true, textContent: '', addEventListener: (_name, callback) => { listeners[id] = callback; } });
    }
    const window = {
      location: { origin, pathname, search, hash: '', reload: () => { reloaded = true; }, replace: () => { reloaded = true; } },
      localStorage: { getItem: () => choice, setItem: (_key: string, value: string) => { choice = value; } },
      clarity: undefined as undefined | (((...args: unknown[]) => void) & { q?: unknown[][] }),
    };
    const document = {
      referrer: '',
      getElementById: (id: string) => controls.get(id),
      createElement: () => ({ addEventListener: () => undefined }),
      head: { appendChild: (element: { src?: string }) => append.push(element) },
    };
    runInNewContext(script, { window, document, URL, Set, RegExp });
    return { listeners, append, controls, window, reloaded: () => reloaded, choice: () => choice };
  };
  const page = '/discover/ai-tools-kenya.html';
  assert.equal(simulate('https://preview.invalid', page, '', 'granted').append.length, 0);
  assert.equal(simulate(root, '/', '', 'granted').append.length, 0);
  assert.equal(simulate(root, page, '?email=x', 'granted').append.length, 0);
  assert.equal(simulate(root, page, '', 'denied').append.length, 0);
  const visitor = simulate(root, page);
  assert.equal(visitor.append.length, 0);
  assert.equal(visitor.controls.get('analytics-preferences')?.hidden, false);
  visitor.listeners['enable-analytics']();
  assert.equal(visitor.append[0].src, 'https://www.clarity.ms/tag/abcdefghij');
  assert.equal(visitor.choice(), 'granted');
  assert.match(JSON.stringify(visitor.window.clarity?.q), /"ad_Storage":"denied","analytics_Storage":"granted"/);
  visitor.listeners['decline-analytics']();
  assert.equal(visitor.reloaded(), true);
  assert.equal(visitor.choice(), 'denied');
  assert.match(JSON.stringify(visitor.window.clarity?.q), /"ad_Storage":"denied","analytics_Storage":"denied"/);
});

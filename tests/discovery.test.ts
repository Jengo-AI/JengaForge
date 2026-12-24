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

test('guide tracking requires per-visit adult consent, safe referrer, storage, and stops cross-tab', async () => {
  const { transformSync } = await import('esbuild');
  const { runInNewContext } = await import('node:vm');
  const script = transformSync(read('discover/clarity.ts'), {
    loader: 'ts', define: { 'import.meta.env.VITE_CLARITY_PROJECT_ID': '"abcdefghij"' },
  }).code;
  type Listener = (event?: {key?: string | null; data?: string}) => void;
  const simulate = (options: {origin?: string; path?: string; search?: string; referrer?: string; deniedStorage?: boolean} = {}) => {
    const listeners: Record<string, Listener> = {};
    const append: {src?: string}[] = [];
    const controls = new Map<string, {hidden: boolean; checked: boolean; textContent: string; addEventListener: (name: string, callback: Listener) => void}>();
    const data = new Map<string, string>();
    let reload = false;
    for (const id of ['analytics-preferences', 'enable-analytics', 'decline-analytics', 'analytics-status', 'analytics-adult']) {
      controls.set(id, {hidden: true, checked: false, textContent: '', addEventListener: (_name, callback) => { listeners[id] = callback; }});
    }
    const window = {
      location: {origin: options.origin ?? root, pathname: options.path ?? '/discover/ai-tools-kenya.html', search: options.search ?? '', hash: '', reload: () => {reload = true;}},
      localStorage: {getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => {if (options.deniedStorage) throw Error('blocked'); data.set(key,value);}, removeItem: (key: string) => data.delete(key)},
      addEventListener: (name: string, cb: Listener) => {listeners[name] = cb;},
      clarity: undefined as undefined | (((...args: unknown[]) => void) & {q?: unknown[][]}),
    };
    class BroadcastChannel {
      addEventListener(_name: string, cb: Listener) {listeners.broadcast = cb;}
      postMessage() {}
    }
    const document = {referrer: options.referrer ?? '', getElementById: (id: string) => controls.get(id),
      createElement: () => ({addEventListener: () => undefined, remove: () => undefined}),
      addEventListener: (name: string, cb: Listener) => {listeners[name] = cb;},
      head: {appendChild: (element: {src?: string}) => append.push(element)}};
    runInNewContext(script, {window, document, URL, Set, RegExp, BroadcastChannel, crypto: {randomUUID: () => 'test'}});
    const optIn = () => {controls.get('analytics-adult')!.checked = true; listeners['enable-analytics']?.();};
    return {listeners, append, controls, window, optIn, reloaded: () => reload, data};
  };
  for (const options of [{origin:'https://preview.invalid'}, {path:'/'}, {search:'?email=x'}, {referrer:'https://evil.invalid/'}, {referrer:root+'/private'}, {deniedStorage:true}]) {
    const visitor=simulate(options); visitor.optIn(); assert.equal(visitor.append.length,0);
  }
  const visitor=simulate();
  assert.equal(visitor.append.length,0);
  visitor.listeners['enable-analytics']();
  assert.equal(visitor.append.length,0);
  visitor.optIn();
  assert.equal(visitor.append[0].src,'https://www.clarity.ms/tag/abcdefghij');
  assert.equal(visitor.data.size,0);
  visitor.listeners['decline-analytics']();
  assert.equal(visitor.reloaded(),true);
  assert.match(JSON.stringify(visitor.window.clarity?.q), /"ad_Storage":"denied","analytics_Storage":"denied"/);
  const second=simulate(); second.optIn(); second.listeners.broadcast({data:'revoke'}); assert.equal(second.reloaded(),true);
  const third=simulate(); third.optIn(); third.data.set('jf-discovery-analytics-v2','revoked'); third.listeners.storage({key:'jf-discovery-analytics-v2'}); assert.equal(third.reloaded(),true);
  const fourth=simulate(); fourth.optIn(); fourth.window.location.hash='#private'; fourth.listeners.hashchange(); assert.equal(fourth.reloaded(),true);
});

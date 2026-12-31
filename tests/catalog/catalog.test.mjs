// How the site reads the catalog API: what is "not public", what is an outage, what is a sample.
import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const root = new URL('../../', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('@/')) return next(`${root}${specifier.slice(2)}.ts`, context);
    if (specifier === 'next/navigation') return { url: 'data:text/javascript,export const unstable_rethrow = () => {};', shortCircuit: true };
    return next(specifier, context);
  },
});
process.env.ACCESS_CATALOG_API_URL = 'http://api.example.test/api/access/catalog';
const { getCatalog, getDeveloper, getPublishedAdvisor } = await import('../../lib/catalog.ts');

const realFetch = globalThis.fetch;
const realError = console.error;
const answer = (body, status = 200) => {
  globalThis.fetch = async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
};
beforeEach(() => { console.error = () => {}; });
after(() => { globalThis.fetch = realFetch; console.error = realError; });

const advisor = { slug: 'a-sample', name: 'A', demonstration: true, image: null, developer: { displayName: 'D', slug: 'd', avatar: null, demonstration: true } };

test('an advisor or developer that is not public is "not found"', async () => {
  answer({ detail: 'Not found.' }, 404);
  assert.equal(await getPublishedAdvisor('qwirium'), null);
  assert.equal(await getDeveloper('someone'), null);
});

test('a catalog API that is switched off is an outage, not "not found"', async () => {
  answer('<!doctype html><h1>Not Found</h1>', 404);
  await assert.rejects(getPublishedAdvisor('qwirium'));
  await assert.rejects(getDeveloper('someone'));
  assert.deepEqual(await getCatalog(), { advisors: [], available: false });
});

test('an unreachable, failing or older API is an outage', async () => {
  for (const [body, status] of [['', 502], ['not json', 200], [{ version: 1, advisors: [] }, 200]]) {
    answer(body, status);
    assert.deepEqual(await getCatalog(), { advisors: [], available: false });
  }
  globalThis.fetch = async () => { throw new TypeError('fetch failed'); };
  assert.deepEqual(await getCatalog(), { advisors: [], available: false });
});

test('an empty catalog is available and empty', async () => {
  answer({ version: 2, advisors: [] });
  assert.deepEqual(await getCatalog(), { advisors: [], available: true });
});

test('the sample mark reaches the pages', async () => {
  answer({ version: 2, advisors: [advisor] });
  const { advisors: [found] } = await getCatalog();
  assert.equal(found.demonstration, true);
  assert.equal(found.developer.demonstration, true);
});

test('only the list is cached: a withdrawn profile must not stay public', async () => {
  const options = {};
  globalThis.fetch = async (url, init) => {
    options[new URL(url).pathname.replace('/api/access/catalog', '')] = init;
    return new Response(JSON.stringify({ detail: 'Not found.' }), { status: 404 });
  };
  await getCatalog();
  await getPublishedAdvisor('qwirium');
  await getDeveloper('someone');
  assert.deepEqual(options, { '/advisors/': { next: { revalidate: 60 } }, '/advisors/qwirium/': { cache: 'no-store' }, '/developers/someone/': { cache: 'no-store' } });
});

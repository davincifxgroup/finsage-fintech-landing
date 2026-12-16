// Consent preference shared with ForexLAB Rebate (lib/consent.ts).
//   node --experimental-strip-types --test tests/analytics/
import { test } from 'node:test';
import assert from 'node:assert/strict';

// A minimal cookie jar: reads give "name=value; ..." like document.cookie, writes keep
// each attribute string so domains and lifetimes can be checked.
function cookieJar(host, initial = {}) {
  const jar = new Map(Object.entries(initial).map(([name, value]) => [name, { value, domain: '' }]));
  const writes = [];
  globalThis.window = { location: { hostname: host, protocol: 'https:' } };
  globalThis.document = {
    get cookie() {
      return [...jar].map(([name, { value }]) => `${name}=${value}`).join('; ');
    },
    set cookie(line) {
      writes.push(line);
      const [pair, ...attrs] = line.split('; ');
      const [name, value] = [pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1)];
      if (attrs.includes('Max-Age=0')) jar.delete(name);
      else jar.set(name, { value, domain: (attrs.find((a) => a.startsWith('Domain=')) || '').slice(7) });
    },
  };
  return { jar, writes };
}

const consent = await import('../../lib/consent.ts');

test('the choice is stored once, versioned, on the shared parent domain, Secure and Lax', () => {
  const { jar, writes } = cookieJar('access.ea-forexlab.com', { sessionid: 'keep', csrftoken: 'keep' });
  consent.setConsent('granted');
  assert.equal(writes.length, 1);
  assert.match(writes[0], /^fxl_consent=1\.granted\.\d+; Max-Age=15552000; Path=\/; SameSite=Lax; Domain=ea-forexlab\.com; Secure$/);
  assert.equal(consent.readConsent(), 'granted');
  assert.equal(jar.get('sessionid').value, 'keep');
  assert.equal(jar.get('csrftoken').value, 'keep');
});

test('a choice made on Rebate is read on Access; other versions count as no choice', () => {
  cookieJar('access.ea-forexlab.com', { fxl_consent: '1.denied.1765800000' });
  assert.equal(consent.readConsent(), 'denied');
  cookieJar('access.ea-forexlab.com', { fxl_consent: '2.granted.1765800000' });
  assert.equal(consent.readConsent(), null);
  cookieJar('access.ea-forexlab.com', { fxl_consent: 'granted' });
  assert.equal(consent.consentGranted(), false);
});

test('other hosts keep a host-only preference cookie', () => {
  const { writes } = cookieJar('localhost');
  consent.setConsent('denied');
  assert.doesNotMatch(writes[0], /Domain=/);
});

test('rejecting deletes our fxl_ga cookies on every parent domain, never WordPress _ga cookies', () => {
  const { jar, writes } = cookieJar('access.ea-forexlab.com', {
    fxl_ga: 'GA1.2.1', fxl_ga_ABC123: 'GS1', _ga: 'GA1.1.wp', _ga_FFS5QEXYBR: 'GS1.wp', _gid: 'wp',
    sessionid: 'keep', other_ga: 'keep',
  });
  consent.setConsent('denied');
  assert.deepEqual([...jar.keys()].sort(), ['_ga', '_ga_FFS5QEXYBR', '_gid', 'fxl_consent', 'other_ga', 'sessionid']);
  for (const domain of ['', 'access.ea-forexlab.com', 'ea-forexlab.com']) {
    assert.ok(writes.includes(`fxl_ga=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}`), domain);
  }
  assert.ok(!writes.some((line) => line.startsWith('_ga')));
});

test('listeners hear changes made elsewhere when the page is shown again', () => {
  cookieJar('access.ea-forexlab.com', { fxl_consent: '1.granted.1' });
  consent.syncConsent(); // the page reads the current choice
  const heard = [];
  const off = consent.onConsentChange((state) => heard.push(state));
  consent.syncConsent(); // unchanged: nothing to hear
  globalThis.document.cookie = 'fxl_consent=1.denied.2; Path=/';
  consent.syncConsent();
  consent.syncConsent();
  off();
  assert.deepEqual(heard, ['denied']);
});

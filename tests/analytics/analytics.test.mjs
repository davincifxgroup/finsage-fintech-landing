// Allowlist checks for lib/analytics.ts (deployment/access-analytics.md).
//   node --experimental-strip-types --test tests/analytics/
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ANALYTICS_ENABLED, analyticsPath, catalogModeOf, cleanParams, ctaAttributes } from '../../lib/analytics.ts';

test('analytics is off unless the build enables it', () => {
  assert.equal(ANALYTICS_ENABLED, false);
});

test('catalog mode separates live and empty', () => {
  assert.equal(catalogModeOf([]), 'empty');
  assert.equal(catalogModeOf([{}]), 'live');
});

test('only allowlisted parameters and values are sent', () => {
  assert.deepEqual(
    cleanParams('rebate_handoff_click', {
      cta_placement: 'header_login',
      destination: 'login',
      catalog_mode: 'live',
      email: 'someone@example.test',
      page_url: 'https://rebate.ea-forexlab.com/login?next=/dashboard/',
    }),
    { cta_placement: 'header_login', destination: 'login', catalog_mode: 'live' },
  );
  assert.deepEqual(cleanParams('rebate_handoff_click', { cta_placement: 'somewhere_else', destination: 'https://x.test' }), {});
  assert.equal(cleanParams('unknown_event', { a: 'b' }), null);
});

test('advisor slugs must be public slugs', () => {
  assert.deepEqual(cleanParams('advisor_view', { advisor_slug: 'sample-ea', catalog_mode: 'live' }), {
    advisor_slug: 'sample-ea',
    catalog_mode: 'live',
  });
  assert.deepEqual(cleanParams('advisor_view', { advisor_slug: 'Bad Slug/../x' }), {});
});

test('in-site and Rebate destinations map to separate events', () => {
  assert.equal(ctaAttributes('roles_view_all', 'catalog')['data-analytics-event'], 'access_cta_click');
  assert.equal(ctaAttributes('header_login', 'login')['data-analytics-event'], 'rebate_handoff_click');
  assert.equal(ctaAttributes('catalog_card', 'advisor_detail', 'sample-ea')['data-analytics-advisor-slug'], 'sample-ea');
});

test('developer pages have their own allowlisted path and destination', () => {
  assert.equal(analyticsPath('developer', 'sample-developer'), '/developers/sample-developer');
  assert.equal(analyticsPath('developer', 'Bad Slug'), null);
  assert.equal(analyticsPath('developer'), null);
  assert.equal(ctaAttributes('roles_developer', 'developer')['data-analytics-event'], 'access_cta_click');
});

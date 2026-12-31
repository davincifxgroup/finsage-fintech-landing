// The referral code in links. All codes here are fictional.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { referralCode, withReferral } from '../../lib/referrals.ts';

const REBATE = 'https://rebate.example.test';
const PAGE = 'https://access.example.test/?ref=ABC2345';
const carry = (href, page = PAGE) => withReferral(href, 'ABC2345', page, REBATE);

test('only a well-formed code is read', () => {
  assert.equal(referralCode('?ref=abc2345'), 'ABC2345');
  assert.equal(referralCode('?utm_source=x&ref=ABC2345'), 'ABC2345');
  for (const search of ['', '?ref=', '?ref=a', '?ref=%3Cscript%3E', '?ref=ABC-2345', `?ref=${'A'.repeat(17)}`]) {
    assert.equal(referralCode(search), '', search);
  }
});

test('sign-up, sign-in and advisor selection carry the code to Rebate', () => {
  assert.equal(carry(`${REBATE}/register`), `${REBATE}/register?ref=ABC2345`);
  assert.equal(carry(`${REBATE}/login`), `${REBATE}/login?ref=ABC2345`);
  assert.equal(carry(`${REBATE}/dashboard/advisors/select/some-advisor/`), `${REBATE}/dashboard/advisors/select/some-advisor/?ref=ABC2345`);
});

test('links between pages carry it, and it is never added twice', () => {
  assert.equal(carry('/advisors'), 'https://access.example.test/advisors?ref=ABC2345');
  assert.equal(carry('/#faq', 'https://access.example.test/advisors'), 'https://access.example.test/?ref=ABC2345#faq');
  assert.equal(carry('/advisors?ref=OLD2345'), 'https://access.example.test/advisors?ref=ABC2345');
});

test('in-page jumps, files and every other address stay as they are', () => {
  for (const href of ['#faq', '/brand/logo.svg', `${REBATE}/terms`, 'https://www.mql5.com/en/users/x', 'mailto:a@example.test']) {
    assert.equal(carry(href), null, href);
  }
  assert.equal(withReferral('/advisors', '', PAGE, REBATE), null);
});

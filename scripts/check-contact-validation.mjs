// Smallest thing that fails if the contact validation rules break.
// Run: npm run test:contact
import assert from 'node:assert/strict';

import {
  isDisposable,
  validateAll,
  validateEmail,
  validateMessage,
  validateName,
} from '../src/lib/contact-validation.ts';

const ok = 'A message long enough to pass the minimum length rule.';

// name
assert.equal(validateName('Subash Singh Dhami'), null);
assert.equal(validateName('Sukarno'), null, 'single-word real names must pass');
assert.equal(validateName("Ngô Đình Diệm"), null, 'non-ASCII letters must pass');
assert.equal(validateName("O'Brien-Smith"), null);
assert.ok(validateName(''));
assert.ok(validateName('a'));
assert.ok(validateName('John Doe'), 'placeholder names rejected');
assert.ok(validateName('aaaaa'), 'repeated-char names rejected');
assert.ok(validateName('bob<script>'), 'non-letter chars rejected');
assert.ok(validateName('-Bob'), 'leading special char rejected');
assert.ok(validateName('x'.repeat(61)), 'over-long name rejected');
assert.ok(validateName('One Two Three Four Five'), 'over 4 words rejected');

// email
assert.equal(validateEmail('subash@gmail.com'), null);
assert.ok(validateEmail('not-an-email'));
assert.ok(validateEmail('a@b'), 'missing TLD rejected');
assert.ok(validateEmail('x@mailinator.com'), 'disposable domain rejected');
assert.equal(isDisposable('X@MAILINATOR.COM'), true, 'domain match is case-insensitive');
assert.equal(isDisposable('x@gmail.com'), false);

// message
assert.equal(validateMessage(ok), null);
assert.ok(validateMessage('short'));
assert.ok(validateMessage('x'.repeat(2001)));

// aggregate
assert.deepEqual(validateAll({ name: 'Subash Dhami', email: 'a@b.com', message: ok }), {});
assert.deepEqual(Object.keys(validateAll({ name: '', email: '', message: '' })), [
  'name',
  'email',
  'message',
]);

console.log('contact-validation: all checks passed');

// Deliverability check must fail open (never block a real message) and must
// no-op when PUBLIC_ABSTRACT_EMAIL_API_KEY is unset, as it is under plain node.
const { checkEmailDeliverability } = await import('../src/lib/contact-validation.ts');
assert.deepEqual(await checkEmailDeliverability('a@b.com', { current: 0 }), {
  valid: true,
  reason: 'no key configured',
});
console.log('deliverability: fails open without a key');

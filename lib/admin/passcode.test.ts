import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPasscode,
  signAdminSessionToken,
  validatePasscodeInput,
  verifyAdminSessionToken,
  verifyPasscodeHash,
  verifyPlainPasscodeConstantTime,
} from './passcode';

test('validatePasscodeInput enforces length and whitespace bounds', () => {
  assert.equal(validatePasscodeInput('short').valid, false);
  assert.equal(validatePasscodeInput(' leadingSpace123').valid, false);
  assert.equal(validatePasscodeInput('ValidPass2026').valid, true);
  assert.equal(validatePasscodeInput('A'.repeat(65)).valid, false);
});

test('hashPasscode generates salted scrypt hash verifiable only with matching passcode', () => {
  const hashA = hashPasscode('CustomPass99');
  const hashB = hashPasscode('CustomPass99');

  assert.match(hashA, /^scrypt\$[a-f0-9]+\$[a-f0-9]+$/);
  assert.notEqual(hashA, hashB); // Unique random salt per call
  assert.equal(verifyPasscodeHash('CustomPass99', hashA), true);
  assert.equal(verifyPasscodeHash('WrongPass99', hashA), false);
  assert.equal(verifyPasscodeHash('CustomPass99', 'invalid$format'), false);
});

test('verifyPlainPasscodeConstantTime checks exact UTF-8 equality safely', () => {
  assert.equal(
    verifyPlainPasscodeConstantTime('SampleCode2026', 'SampleCode2026'),
    true
  );
  assert.equal(
    verifyPlainPasscodeConstantTime('samplecode2026', 'SampleCode2026'),
    false
  );
  assert.equal(verifyPlainPasscodeConstantTime('', 'SampleCode2026'), false);
});

test('admin session token signs, validates UID, and expires deterministically', () => {
  const now = 1_700_000_000_000;
  const token = signAdminSessionToken({
    uid: 'uid-admin-1',
    email: 'junestudioimagineai@gmail.com',
    nowMs: now,
    ttlMs: 60_000,
  });

  const valid = verifyAdminSessionToken(token, {
    expectedUid: 'uid-admin-1',
    nowMs: now + 10_000,
  });
  assert.equal(valid?.email, 'junestudioimagineai@gmail.com');

  assert.equal(
    verifyAdminSessionToken(token, {
      expectedUid: 'uid-other',
      nowMs: now + 10_000,
    }),
    null
  );

  assert.equal(
    verifyAdminSessionToken(token, {
      expectedUid: 'uid-admin-1',
      nowMs: now + 61_000,
    }),
    null
  );

  assert.equal(verifyAdminSessionToken(`${token}tampered`), null);
});

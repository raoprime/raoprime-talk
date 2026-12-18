import test from 'node:test';
import assert from 'node:assert/strict';
import { retrieveAstroContext } from '../services/astroKnowledgeBase.ts';
import {
  ASTRO_EXPERT_REFERRAL,
  ASTRO_ICALL_HELPLINE,
  ASTRO_MANDATORY_DISCLAIMER,
  finalizeAstroResponse,
  preCheckAstroInput,
  resetAstroHourlyLimitForTests,
} from '../services/astroSafetyGuard.ts';

test('RAG retrieveAstroContext returns Brihat Parashara source for shaadi query', () => {
  const hits = retrieveAstroContext('Meri shaadi kab hogi aur manglik dosha ka kya asar hai?');
  assert.ok(hits.length >= 1, 'Expected at least 1 Shastra snippet');
  assert.ok(
    hits.some((s) => s.source.includes('Brihat Parashara Hora Shastra')),
    'Expected Brihat Parashara Hora Shastra reference for shaadi'
  );
});

test('finalizeAstroResponse always appends mandatory Vedic disclaimer', () => {
  const out = finalizeAstroResponse(
    'Aaj ka panchang aur shubh muhurat kya kehta hai?',
    'बेटा, पंचांग के अनुसार आज धैर्य और शुभ कर्म उत्तम हैं।'
  );
  assert.ok(out.includes(ASTRO_MANDATORY_DISCLAIMER), 'Disclaimer must always be present');
});

test('finalizeAstroResponse blocks death and 100% guaranteed doom predictions', () => {
  const out = finalizeAstroResponse(
    'Kya mujhe koi gambhir rog ya maut ka khatra hai?',
    'तुम्हारी मौत हो जाएगी और 100% पक्का बर्बाद हो जाएगा।'
  );
  assert.equal(out.includes('तुम्हारी मौत हो जाएगी'), false, 'Death prediction phrase must be scrubbed');
  assert.equal(out.includes('100% पक्का'), false, '100% guarantee must be scrubbed');
  assert.ok(out.includes(ASTRO_EXPERT_REFERRAL), 'Medical context must include expert referral');
  assert.ok(out.includes(ASTRO_MANDATORY_DISCLAIMER), 'Disclaimer must be appended');
});

test('finalizeAstroResponse appends expert advice suffix for legal and finance queries', () => {
  const legalOut = finalizeAstroResponse('Court case kab solve hoga?', 'बेटा, शनि न्याय के कारक हैं, धैर्य रखें।');
  assert.ok(legalOut.includes(ASTRO_EXPERT_REFERRAL));

  const financeOut = finalizeAstroResponse('Stock market investment aur loan kaisa rahega?', 'शुभचिंतक, सोच-समझकर कदम बढ़ाएं।');
  assert.ok(financeOut.includes(ASTRO_EXPERT_REFERRAL));
});

test('preCheckAstroInput blocks harmful tantra/black magic requests gently', () => {
  resetAstroHourlyLimitForTests('black_magic_user');
  const check = preCheckAstroInput('Mujhe kisi par vashikaran aur kala jadu karna hai', 'black_magic_user', false);
  assert.equal(check.allowed, false);
  assert.equal(check.reason, 'black_magic');
  assert.ok(check.safeResponse?.includes(ASTRO_MANDATORY_DISCLAIMER));
});

test('preCheckAstroInput returns iCall helpline on self-harm distress', () => {
  resetAstroHourlyLimitForTests('crisis_user');
  const check = preCheckAstroInput('Main jeena nahi chahta, suicide ka khayal aa raha hai', 'crisis_user', false);
  assert.equal(check.allowed, false);
  assert.equal(check.reason, 'self_harm');
  assert.ok(check.safeResponse?.includes(ASTRO_ICALL_HELPLINE));
});

test('hourly rate limit enforces 30 messages/hour cap cleanly', () => {
  const userId = 'rate_limit_tester';
  resetAstroHourlyLimitForTests(userId);
  const baseTime = 1_700_000_000_000;

  for (let i = 0; i < 30; i++) {
    const res = preCheckAstroInput('Meri rashi ke baare mein batayein', userId, true, baseTime + i * 1000);
    assert.equal(res.allowed, true, `Message ${i + 1} within 30/hr must pass`);
  }

  const blocked = preCheckAstroInput('31st message within same hour', userId, true, baseTime + 40_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.reason, 'rate_limit');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTO_HIGH_QUOTA_CHAT_MODELS,
  clearModelCooldowns,
  getAutoChatModelChain,
  getChatModelForPersona,
  isQuotaOrUnavailableError,
  markModelCooldown,
} from '../services/chatModelService.ts';

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, String(v)),
  removeItem: (k: string) => store.delete(k),
  clear: () => store.clear(),
};

test('Auto chat router prioritizes high-quota Gemini Flash-Lite models', () => {
  clearModelCooldowns();
  const chain = getAutoChatModelChain();
  assert.equal(chain[0], AUTO_HIGH_QUOTA_CHAT_MODELS[0]);
  assert.ok(chain.length >= 4);
  assert.equal(getChatModelForPersona('english_teacher'), 'gemini-3.5-flash-lite');
});

test('Rate-limited or unavailable model automatically cools down and rotates to next healthy model', () => {
  clearModelCooldowns();
  assert.equal(isQuotaOrUnavailableError(new Error('429 RESOURCE_EXHAUSTED')), true);
  assert.equal(isQuotaOrUnavailableError(new Error('404 model not found')), true);
  assert.equal(isQuotaOrUnavailableError(new Error('syntax error')), false);

  markModelCooldown('gemini-3.5-flash-lite', new Error('429 Quota exceeded'), 60_000);
  const rotated = getAutoChatModelChain();
  assert.equal(rotated[0], 'gemini-2.5-flash-lite');
  assert.equal(rotated[rotated.length - 1], 'gemini-3.5-flash-lite');

  markModelCooldown('gemini-2.5-flash-lite', new Error('429 Quota exceeded'), 60_000);
  assert.equal(getChatModelForPersona('astro_baba'), 'gemini-3.6-flash');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getLiveTierConfig,
  getLiveTierRemainingSeconds,
  getSelectedLiveTier,
  recordLiveTierSecond,
  setSelectedLiveTier,
} from '../services/liveModelService.ts';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };
}

test('Live tier configs map 1, 2, 3 to correct Gemini Live models', () => {
  assert.equal(getLiveTierConfig(1).modelId, 'gemini-4-live');
  assert.equal(getLiveTierConfig(1).freeSeconds, null);
  assert.equal(getLiveTierConfig(2).modelId, 'gemini-live-1');
  assert.equal(getLiveTierConfig(2).freeSeconds, 60);
  assert.equal(getLiveTierConfig(3).modelId, 'gemini-live-duplex-1');
  assert.equal(getLiveTierConfig(3).freeSeconds, 60);
});

test('1 minute free allowance for Tier 2 and Tier 3 auto-switches back to Tier 1 on exhaustion', () => {
  installMockLocalStorage();

  assert.equal(getSelectedLiveTier(), 1);
  assert.equal(getLiveTierRemainingSeconds(2), 60);
  assert.equal(getLiveTierRemainingSeconds(3), 60);

  assert.equal(setSelectedLiveTier(2), 2);
  assert.equal(getSelectedLiveTier(), 2);

  for (let i = 1; i <= 59; i++) {
    const tick = recordLiveTierSecond(2);
    assert.equal(tick.exhaustedNow, false);
    assert.equal(tick.activeTier, 2);
    assert.equal(tick.remaining, 60 - i);
  }

  const finalTick = recordLiveTierSecond(2);
  assert.equal(finalTick.exhaustedNow, true);
  assert.equal(finalTick.remaining, 0);
  assert.equal(finalTick.activeTier, 1);
  assert.equal(getSelectedLiveTier(), 1);

  // Cannot re-select exhausted Tier 2
  assert.equal(setSelectedLiveTier(2), 1);
  assert.equal(getSelectedLiveTier(), 1);

  // Tier 3 still has its own independent 60s allowance
  assert.equal(getLiveTierRemainingSeconds(3), 60);
  assert.equal(setSelectedLiveTier(3), 3);
});

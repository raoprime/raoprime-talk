import assert from 'node:assert/strict';
import test from 'node:test';
import { selectGroupResponders } from '../services/groupRouter.ts';
import type { Persona } from '../types.ts';

const MOCK_MEMBERS: Persona[] = [
  { id: 'astro_baba', name: 'Astro Baba', role: 'Vedic Jyotishi', description: '', systemInstruction: '', avatar: '', color: '', voiceName: 'Charon', avatarColor: '#D97706' },
  { id: 'cyber_master', name: 'Cyber Master', role: 'DeepSeek Principal Architect', description: '', systemInstruction: '', avatar: '', color: '', voiceName: 'Charon', avatarColor: '#3B82F6' },
  { id: 'dr_mira', name: 'Dr. Mira', role: 'Clinical Physician', description: '', systemInstruction: '', avatar: '', color: '', voiceName: 'Aoede', avatarColor: '#10B981' },
  { id: 'dr_ruhi_rao', name: 'Dr. Ruhi Rao', role: 'Ayurvedic Physician', description: '', systemInstruction: '', avatar: '', color: '', voiceName: 'Kore', avatarColor: '#10B981' },
  { id: 'tau', name: 'Tau', role: 'Haryanvi Elder Advisor', description: '', systemInstruction: '', avatar: '', color: '', voiceName: 'Fenrir', avatarColor: '#F59E0B' },
];

test('selectGroupResponders routes @mentions directly without title collision', () => {
  const picked = selectGroupResponders(MOCK_MEMBERS, '@Cyber Master how should I architect this?', 0);
  assert.deepEqual(picked.map((m) => m.id), ['cyber_master']);

  const targetedDoc = selectGroupResponders(MOCK_MEMBERS, '@Dr. Ruhi Rao please explain this', 0);
  assert.deepEqual(targetedDoc.map((m) => m.id), ['dr_ruhi_rao']);
});

test('selectGroupResponders rotates across up to 3 members so all members participate', () => {
  const turn1 = selectGroupResponders(MOCK_MEMBERS, 'hello everyone', 0, 3);
  const turn2 = selectGroupResponders(MOCK_MEMBERS, 'what do the rest think?', 2, 3);
  const turn3 = selectGroupResponders(MOCK_MEMBERS, 'any other advice?', 4, 3);
  assert.equal(turn1.length, 3);
  assert.equal(turn2.length, 3);
  assert.equal(turn3.length, 3);
  assert.ok(turn2.some((m) => m.id === 'dr_ruhi_rao'));
  assert.ok(turn3.some((m) => m.id === 'tau'));
});

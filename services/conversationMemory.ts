import { ChatMessage } from '../types';
import { saveMessages, loadMessages } from './chatStorage';
import { clearCloudChat } from './cloudSyncService';

export const getConversationId = (personaId: string): string => {
  return `conversation_${personaId}`;
};

export const getConversation = async (personaId: string): Promise<ChatMessage[]> => {
  if (!personaId) return [];
  const messages = await loadMessages(personaId);
  const result = messages || [];
  console.log(`[Memory] Loaded ${result.length} messages for ${personaId}`);
  return result;
};

export const addMessage = async (personaId: string, message: ChatMessage): Promise<ChatMessage[]> => {
  if (!personaId) return [];
  const existing = (await loadMessages(personaId)) || [];
  
  // Deduplication check: Avoid adding duplicate consecutive message with identical text & role within 3 seconds
  const lastMsg = existing.length > 0 ? existing[existing.length - 1] : null;
  if (
    lastMsg &&
    lastMsg.role === message.role &&
    lastMsg.text.trim() === message.text.trim() &&
    Math.abs(new Date(lastMsg.timestamp).getTime() - new Date(message.timestamp).getTime()) < 3000
  ) {
    console.log(`[Memory] Ignored duplicate message for ${personaId}`);
    return existing;
  }

  const updatedMsg: ChatMessage = {
    ...message,
    personaId,
    conversationId: getConversationId(personaId),
    timestamp: message.timestamp || new Date()
  };

  const updatedList = [...existing, updatedMsg];
  await saveMessages(personaId, updatedList);
  
  if (message.source === 'audio_call' || message.source === 'video_call') {
    console.log(`[Memory] Saved ${message.role || 'user'} ${message.source} transcript`);
  } else {
    console.log(`[Memory] Saved ${message.role || 'user'} text message`);
  }

  // Dispatch custom window event so open TextChat tabs sync immediately
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('raoprime_messages_updated'));
  }

  return updatedList;
};

export const addMessages = async (personaId: string, newMsgs: ChatMessage[]): Promise<ChatMessage[]> => {
  if (!personaId || newMsgs.length === 0) return (await loadMessages(personaId)) || [];
  let existing = (await loadMessages(personaId)) || [];

  for (const msg of newMsgs) {
    const lastMsg = existing.length > 0 ? existing[existing.length - 1] : null;
    if (
      lastMsg &&
      lastMsg.role === msg.role &&
      lastMsg.text.trim() === msg.text.trim() &&
      Math.abs(new Date(lastMsg.timestamp).getTime() - new Date(msg.timestamp).getTime()) < 3000
    ) {
      continue;
    }
    existing.push({
      ...msg,
      personaId,
      conversationId: getConversationId(personaId),
      timestamp: msg.timestamp || new Date()
    });
  }

  await saveMessages(personaId, existing);
  console.log(`[Memory] Saved ${newMsgs.length} messages for ${personaId}`);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('raoprime_messages_updated'));
  }

  return existing;
};

export const getRecentMessages = async (personaId: string, limit: number = 25): Promise<ChatMessage[]> => {
  const conversation = await getConversation(personaId);
  if (conversation.length <= limit) return conversation;
  return conversation.slice(conversation.length - limit);
};

export const clearConversation = async (personaId: string): Promise<void> => {
  if (!personaId) return;
  await saveMessages(personaId, []);
  clearCloudChat(personaId).catch(() => {});
  console.log(`[Memory] Cleared conversation for ${personaId}`);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('raoprime_messages_updated'));
  }
};

/**
 * Format recent messages into a prompt string to inject into Gemini Live systemInstruction
 */
export const formatHistoryForLiveCall = (messages: ChatMessage[], personaName: string): string => {
  if (!messages || messages.length === 0) return '';
  
  // Recall up to 60 recent messages within a ~12,000 character budget (newest prioritized)
  const candidates = messages.slice(-60);
  const selectedLines: string[] = [];
  let charBudget = 12000;

  for (let i = candidates.length - 1; i >= 0; i--) {
    const m = candidates[i];
    const cleanText = (m.text || '').trim();
    if (!cleanText) continue;
    const roleLabel = m.role === 'user' ? 'User' : personaName;
    const srcTag = m.source === 'audio_call' ? ' (Audio Call)' : (m.source === 'video_call' ? ' (Video Call)' : '');
    const clipped = cleanText.length > 700 ? `${cleanText.slice(0, 700)}…` : cleanText;
    const line = `${roleLabel}${srcTag}: ${clipped}`;
    if (charBudget - line.length < 0 && selectedLines.length >= 10) break;
    selectedLines.push(line);
    charBudget -= line.length;
  }

  const historyText = selectedLines.reverse().join('\n');

  if (!historyText) return '';

  return `
--- UNIFIED CONVERSATION HISTORY MEMORY WITH THIS USER ---
You and this user have an ongoing continuous relationship across text chat, audio calls, and video calls.
Below is your full recent conversation history. You MUST recall these facts, topics, promises, and details naturally whenever relevant:

${historyText}

--- END CONVERSATION HISTORY MEMORY ---
`;
};

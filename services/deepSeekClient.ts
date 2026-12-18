import { ChatMessage } from '../types';

export interface DeepSeekStreamOptions {
  apiKey: string;
  systemInstruction: string;
  history: ChatMessage[];
  userText: string;
  onChunk: (partialFullText: string) => void;
  signal?: AbortSignal;
}

/**
 * Streams chat completions from DeepSeek's OpenAI-compatible API.
 * Tries deepseek-chat (fast high-IQ V3) cleanly and falls back to deepseek-reasoner if needed.
 */
export const streamDeepSeekChat = async (options: DeepSeekStreamOptions): Promise<string> => {
  const models = ['deepseek-chat', 'deepseek-reasoner'];
  const messages = [
    { role: 'system', content: options.systemInstruction },
    ...options.history
      .filter((m) => m.text && m.text.trim().length > 0 && (m.role === 'user' || m.role === 'model'))
      .slice(-18)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.text,
      })),
    { role: 'user', content: options.userText },
  ];

  let lastError: Error | null = null;
  for (const model of models) {
    try {
      const resp = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${options.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model,
          messages,
          stream: true,
        }),
        signal: options.signal,
      });

      if (!resp.ok || !resp.body) {
        const errBody = await resp.text().catch(() => '');
        lastError = new Error(errBody || `DeepSeek HTTP ${resp.status}`);
        continue;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            const delta = parsed?.choices?.[0]?.delta?.content;
            if (typeof delta === 'string' && delta.length > 0) {
              fullText += delta;
              options.onChunk(fullText);
            }
          } catch {
            // skip malformed SSE frame
          }
        }
      }

      return fullText;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError || new Error('DeepSeek request failed');
};

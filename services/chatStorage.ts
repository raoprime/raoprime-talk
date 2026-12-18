import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { ChatMessage } from '../types';
import { syncMessageToCloud, pullCloudMessages } from './cloudSyncService';

interface ChatDB extends DBSchema {
  messages: {
    key: string; // personaId
    value: {
      personaId: string;
      messages: ChatMessage[];
      updatedAt: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<ChatDB>> | null = null;
const memoryCache = new Map<string, ChatMessage[]>();
const cloudPulledPersonas = new Set<string>();

const initDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<ChatDB>('raoprime_chat_db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('messages')) {
          db.createObjectStore('messages', { keyPath: 'personaId' });
        }
      },
    });
  }
  return dbPromise;
};

export const saveMessages = async (personaId: string, messages: ChatMessage[]) => {
  memoryCache.set(personaId, messages);
  const db = await initDB();
  await db.put('messages', {
    personaId,
    messages,
    updatedAt: Date.now(),
  });

  // Bounded non-blocking cloud backup for the newest finalized message
  if (messages.length > 0) {
    const latest = messages[messages.length - 1];
    if (latest && latest.text && latest.status !== 'sending') {
      syncMessageToCloud(personaId, latest).catch(() => {});
    }
  }
};

export const loadMessages = async (personaId: string): Promise<ChatMessage[] | null> => {
  let localMsgs: ChatMessage[] | null = null;
  if (memoryCache.has(personaId)) {
    localMsgs = memoryCache.get(personaId) || null;
  } else {
    const db = await initDB();
    const entry = await db.get('messages', personaId);
    if (entry?.messages) {
      memoryCache.set(personaId, entry.messages);
      localMsgs = entry.messages;
    }
  }

  // Background cloud hydrate once per persona if online & signed in
  if (!cloudPulledPersonas.has(personaId)) {
    cloudPulledPersonas.add(personaId);
    pullCloudMessages(personaId)
      .then(async (cloudMsgs) => {
        if (!cloudMsgs.length) return;
        const current = memoryCache.get(personaId) || localMsgs || [];
        const existingIds = new Set(current.map((m) => m.id));
        const missing = cloudMsgs.filter((m) => !existingIds.has(m.id));
        if (missing.length > 0) {
          const merged = [...current, ...missing].sort(
            (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          );
          memoryCache.set(personaId, merged);
          const db = await initDB();
          await db.put('messages', {
            personaId,
            messages: merged,
            updatedAt: Date.now(),
          });
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('raoprime_messages_updated'));
          }
        }
      })
      .catch(() => {});
  }

  return localMsgs;
};

export const loadAllChatMetadata = async () => {
  const db = await initDB();
  const all = await db.getAll('messages');
  all.forEach((entry) => {
    memoryCache.set(entry.personaId, entry.messages);
  });
  return all.map((entry) => ({
    personaId: entry.personaId,
    lastMessage: entry.messages.length > 0 ? entry.messages[entry.messages.length - 1] : null,
    updatedAt: entry.updatedAt,
  }));
};

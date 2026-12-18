import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { ChatMessage } from '../types';

// Strict client-side safety quotas to keep cloud storage bounded & crash-proof
const MAX_MESSAGE_CHARS = 9000;
const MAX_LAST_PREVIEW_CHARS = 4000;
const MAX_MESSAGES_PER_PULL = 35;
const SYNCED_IDS_KEY = 'raoprime_cloud_synced_ids';

const sanitizeId = (raw: string): string => {
  const clean = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return clean || `id_${Date.now()}`;
};

const getSyncedSet = (): Set<string> => {
  try {
    const raw = localStorage.getItem(SYNCED_IDS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr.slice(-400) : []);
  } catch {
    return new Set();
  }
};

const markSyncedId = (id: string) => {
  try {
    const set = getSyncedSet();
    set.add(id);
    const trimmed = Array.from(set).slice(-400);
    localStorage.setItem(SYNCED_IDS_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage errors
  }
};

const ensuredUserSet = new Set<string>();
const ensuredChatSet = new Set<string>();

export const ensureCloudUserDoc = async (): Promise<string | null> => {
  const user = auth.currentUser;
  if (!user) return null;
  const uid = sanitizeId(user.uid);
  if (ensuredUserSet.has(uid)) return uid;

  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    const email = (user.email || `${uid}@raoprime.app`).slice(0, 250);
    if (!snap.exists()) {
      await setDoc(userRef, {
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, { updatedAt: serverTimestamp() }).catch(() => {});
    }
    ensuredUserSet.add(uid);
    return uid;
  } catch {
    return null;
  }
};

export const syncMessageToCloud = async (personaId: string, msg: ChatMessage): Promise<void> => {
  const user = auth.currentUser;
  if (!user || !personaId || !msg?.text?.trim()) return;
  if (msg.role !== 'user' && msg.role !== 'model') return;

  const safeMsgId = sanitizeId(msg.id);
  if (msg.status === 'sending' || getSyncedSet().has(safeMsgId)) return;

  try {
    const uid = await ensureCloudUserDoc();
    if (!uid) return;

    const chatId = sanitizeId(personaId);
    const chatRef = doc(db, 'users', uid, 'chats', chatId);
    const preview = msg.text.trim().slice(0, MAX_LAST_PREVIEW_CHARS);

    if (!ensuredChatSet.has(`${uid}:${chatId}`)) {
      const chatSnap = await getDoc(chatRef);
      if (!chatSnap.exists()) {
        await setDoc(chatRef, {
          personaId: chatId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastMessageText: preview,
        });
      } else {
        await updateDoc(chatRef, {
          updatedAt: serverTimestamp(),
          lastMessageText: preview,
        });
      }
      ensuredChatSet.add(`${uid}:${chatId}`);
    } else {
      await updateDoc(chatRef, {
        updatedAt: serverTimestamp(),
        lastMessageText: preview,
      }).catch(() => {});
    }

    const msgRef = doc(db, 'users', uid, 'chats', chatId, 'messages', safeMsgId);
    await setDoc(msgRef, {
      role: msg.role,
      text: msg.text.trim().slice(0, MAX_MESSAGE_CHARS),
      timestamp: serverTimestamp(),
    });
    markSyncedId(safeMsgId);
  } catch {
    // Non-blocking: local IndexedDB remains primary instant store
  }
};

export const pullCloudMessages = async (personaId: string): Promise<ChatMessage[]> => {
  const user = auth.currentUser;
  if (!user || !personaId) return [];

  try {
    const uid = sanitizeId(user.uid);
    const chatId = sanitizeId(personaId);
    const msgsCol = collection(db, 'users', uid, 'chats', chatId, 'messages');
    const q = query(msgsCol, orderBy('timestamp', 'desc'), limit(MAX_MESSAGES_PER_PULL));
    const snap = await getDocs(q);

    const fetched: ChatMessage[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if ((data.role === 'user' || data.role === 'model') && typeof data.text === 'string') {
        const ts = data.timestamp?.toDate ? data.timestamp.toDate() : new Date();
        markSyncedId(docSnap.id);
        fetched.push({
          id: docSnap.id,
          role: data.role,
          text: data.text,
          timestamp: ts,
          status: 'read',
          personaId,
        });
      }
    });
    return fetched.reverse();
  } catch {
    return [];
  }
};

export const clearCloudChat = async (personaId: string): Promise<void> => {
  const user = auth.currentUser;
  if (!user || !personaId) return;
  try {
    const uid = sanitizeId(user.uid);
    const chatId = sanitizeId(personaId);
    ensuredChatSet.delete(`${uid}:${chatId}`);
    await deleteDoc(doc(db, 'users', uid, 'chats', chatId));
  } catch {
    // ignore errors
  }
};

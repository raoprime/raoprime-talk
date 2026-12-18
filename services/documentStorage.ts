import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { UploadedDocument } from '../types';

interface DocDB extends DBSchema {
  documents: {
    key: string; // document id
    value: UploadedDocument;
  };
}

let dbPromise: Promise<IDBPDatabase<DocDB>> | null = null;

const initDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<DocDB>('raoprime_doc_db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('documents')) {
          db.createObjectStore('documents', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
};

export const saveDocument = async (doc: UploadedDocument) => {
  const db = await initDB();
  await db.put('documents', doc);
};

export const loadDocument = async (id: string): Promise<UploadedDocument | null> => {
  const db = await initDB();
  const doc = await db.get('documents', id);
  return doc || null;
};

export const loadAllDocuments = async (): Promise<UploadedDocument[]> => {
  const db = await initDB();
  return await db.getAll('documents');
};

export const deleteDocument = async (id: string) => {
  const db = await initDB();
  await db.delete('documents', id);
};

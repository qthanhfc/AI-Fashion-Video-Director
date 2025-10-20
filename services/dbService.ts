import { Creation, Asset } from '../types';

const DB_NAME = 'AIStudioHistoryDB';
const DB_VERSION = 3; // Incremented version to add customOutfits store
const STORE_NAME = 'creations';
const ASSET_STORE_NAME = 'customAssets';
const OUTFIT_STORE_NAME = 'customOutfits';


let db: IDBDatabase | null = null;

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      return resolve(db);
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('IndexedDB error:', request.error);
      reject('Error opening database.');
    };

    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const dbInstance = (event.target as IDBOpenDBRequest).result;
      if (!dbInstance.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = dbInstance.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });
        objectStore.createIndex('createdAt', 'createdAt', { unique: false });
        objectStore.createIndex('type', 'type', { unique: false });
      }
      if (!dbInstance.objectStoreNames.contains(ASSET_STORE_NAME)) {
        dbInstance.createObjectStore(ASSET_STORE_NAME, {
          keyPath: 'name',
        });
      }
       if (!dbInstance.objectStoreNames.contains(OUTFIT_STORE_NAME)) {
        dbInstance.createObjectStore(OUTFIT_STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });
      }
    };
  });
};

export const addCreation = async (creation: Omit<Creation, 'id'>): Promise<void> => {
  const dbInstance = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add(creation);

    request.onsuccess = () => resolve();
    request.onerror = () => {
        console.error('Error adding creation:', request.error);
        reject('Could not add creation to the database.');
    };
  });
};

export const getAllCreations = async (): Promise<Creation[]> => {
    const dbInstance = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = dbInstance.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const index = store.index('createdAt');
        const request = index.openCursor(null, 'prev'); 
        const creations: Creation[] = [];

        request.onsuccess = (event) => {
            const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
            if (cursor) {
                creations.push(cursor.value);
                cursor.continue();
            } else {
                resolve(creations);
            }
        };

        request.onerror = () => {
            console.error('Error fetching creations:', request.error);
            reject('Could not fetch creations from the database.');
        };
    });
};

export const deleteCreation = async (id: number): Promise<void> => {
    if(!id) {
        throw new Error("Invalid ID provided for deletion.");
    }
    const dbInstance = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = dbInstance.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(id);

        request.onsuccess = () => resolve();
        request.onerror = () => {
            console.error('Error deleting creation:', request.error);
            reject('Could not delete creation from the database.');
        };
    });
};

export const saveCustomAsset = async (asset: { name: string, imageUrl: string }): Promise<void> => {
    const dbInstance = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = dbInstance.transaction(ASSET_STORE_NAME, 'readwrite');
        const store = transaction.objectStore(ASSET_STORE_NAME);
        const request = store.put(asset);

        request.onsuccess = () => resolve();
        request.onerror = () => {
            console.error('Error saving custom asset:', request.error);
            reject('Could not save custom asset to the database.');
        };
    });
};

export const getCustomAssets = async (): Promise<Record<string, string>> => {
    const dbInstance = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = dbInstance.transaction(ASSET_STORE_NAME, 'readonly');
        const store = transaction.objectStore(ASSET_STORE_NAME);
        const request = store.openCursor();
        const assets: Record<string, string> = {};

        request.onsuccess = (event) => {
            const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
            if (cursor) {
                assets[cursor.value.name] = cursor.value.imageUrl;
                cursor.continue();
            } else {
                resolve(assets);
            }
        };

        request.onerror = () => {
            console.error('Error fetching custom assets:', request.error);
            reject('Could not fetch custom assets from the database.');
        };
    });
};

// Functions for Custom Outfits
export const addCustomOutfit = async (outfit: { name: string, imageUrl: string }): Promise<number> => {
    const dbInstance = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = dbInstance.transaction(OUTFIT_STORE_NAME, 'readwrite');
        const store = transaction.objectStore(OUTFIT_STORE_NAME);
        const request = store.add(outfit);

        request.onsuccess = () => resolve(request.result as number);
        request.onerror = () => {
            console.error('Error adding custom outfit:', request.error);
            reject('Could not add custom outfit to the database.');
        };
    });
};

export const getAllCustomOutfits = async (): Promise<Asset[]> => {
    const dbInstance = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = dbInstance.transaction(OUTFIT_STORE_NAME, 'readonly');
        const store = transaction.objectStore(OUTFIT_STORE_NAME);
        const request = store.openCursor();
        const outfits: Asset[] = [];

        request.onsuccess = (event) => {
            const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
            if (cursor) {
                outfits.push({
                    ...cursor.value,
                    id: cursor.key as number,
                    isCustom: true,
                    description: `a man wearing the custom outfit named '${cursor.value.name}'`
                });
                cursor.continue();
            } else {
                resolve(outfits);
            }
        };

        request.onerror = () => {
            console.error('Error fetching custom outfits:', request.error);
            reject('Could not fetch custom outfits from the database.');
        };
    });
};

export const deleteCustomOutfit = async (id: number): Promise<void> => {
    const dbInstance = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = dbInstance.transaction(OUTFIT_STORE_NAME, 'readwrite');
        const store = transaction.objectStore(OUTFIT_STORE_NAME);
        const request = store.delete(id);

        request.onsuccess = () => resolve();
        request.onerror = () => {
            console.error('Error deleting custom outfit:', request.error);
            reject('Could not delete custom outfit from the database.');
        };
    });
};

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, deleteDoc, onSnapshot, collection, getDocs, Firestore } from 'firebase/firestore';
import { RoomConfig, FirebaseConfigState } from '../types';
import { INITIAL_ROOMS } from './defaultData';
import { STATIC_FIREBASE_CONFIG } from '../firebaseConfig';

const STORAGE_KEY_ROOMS = 'adviento_rooms_data_v2';
const STORAGE_KEY_FIREBASE = 'adviento_firebase_config_v1';
const STORAGE_KEY_ADMIN_PIN = 'adviento_admin_pin_v1';

let firebaseApp: FirebaseApp | null = null;
let firestoreDb: Firestore | null = null;

export const initFirebase = (config?: FirebaseConfigState): boolean => {
  try {
    const activeConfig = config || getSavedFirebaseConfig();
    if (!activeConfig || !activeConfig.apiKey || !activeConfig.projectId) {
      return false;
    }

    if (getApps().length === 0) {
      firebaseApp = initializeApp(activeConfig);
    } else {
      firebaseApp = getApps()[0];
    }

    firestoreDb = getFirestore(firebaseApp);
    return true;
  } catch (err) {
    console.warn('Firebase initialization notice:', err);
    return false;
  }
};

export const getSavedFirebaseConfig = (): FirebaseConfigState | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FIREBASE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.apiKey) return parsed;
    }

    if (STATIC_FIREBASE_CONFIG && STATIC_FIREBASE_CONFIG.apiKey) {
      return STATIC_FIREBASE_CONFIG;
    }

    if (import.meta.env.VITE_FIREBASE_API_KEY) {
      return {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
      };
    }

    return null;
  } catch {
    return STATIC_FIREBASE_CONFIG || null;
  }
};

export const saveFirebaseConfig = (config: FirebaseConfigState | null) => {
  if (config) {
    localStorage.setItem(STORAGE_KEY_FIREBASE, JSON.stringify(config));
    initFirebase(config);
  } else {
    localStorage.removeItem(STORAGE_KEY_FIREBASE);
    firebaseApp = null;
    firestoreDb = null;
  }
};

export const getAdminPin = (): string => {
  return localStorage.getItem(STORAGE_KEY_ADMIN_PIN) || '1225';
};

export const setAdminPin = (pin: string) => {
  localStorage.setItem(STORAGE_KEY_ADMIN_PIN, pin);
};

export const getLocalRooms = (): Record<string, RoomConfig> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ROOMS);
    if (!raw) {
      saveLocalRooms(INITIAL_ROOMS);
      return INITIAL_ROOMS;
    }
    const parsed = JSON.parse(raw);
    return parsed && Object.keys(parsed).length > 0 ? parsed : INITIAL_ROOMS;
  } catch {
    return INITIAL_ROOMS;
  }
};

export const saveLocalRooms = (rooms: Record<string, RoomConfig>) => {
  localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(rooms));
};

export const getRoomData = async (roomId: string): Promise<RoomConfig | null> => {
  const localRooms = getLocalRooms();
  const localRoom = localRooms[roomId] || null;

  if (firestoreDb) {
    try {
      const docRef = doc(firestoreDb, 'rooms', roomId);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        const cloudRoom = snapshot.data() as RoomConfig;
        localRooms[roomId] = cloudRoom;
        saveLocalRooms(localRooms);
        return cloudRoom;
      }
    } catch (e) {
      console.warn('Could not fetch from Firestore, using local cache:', e);
    }
  }

  return localRoom;
};

export const saveRoomData = async (room: RoomConfig): Promise<void> => {
  const localRooms = getLocalRooms();
  const roomToSave: RoomConfig = {
    ...room,
    updatedAt: new Date().toISOString(),
  };

  localRooms[room.id] = roomToSave;
  saveLocalRooms(localRooms);

  if (firestoreDb) {
    try {
      const docRef = doc(firestoreDb, 'rooms', room.id);
      const sanitized = JSON.parse(JSON.stringify(roomToSave));
      await setDoc(docRef, sanitized, { merge: true });
    } catch (err) {
      console.error('Failed to sync room to Firestore:', err);
    }
  }
};

export const deleteRoomData = async (roomId: string): Promise<void> => {
  const localRooms = getLocalRooms();
  delete localRooms[roomId];
  saveLocalRooms(localRooms);

  if (firestoreDb) {
    try {
      const docRef = doc(firestoreDb, 'rooms', roomId);
      await deleteDoc(docRef);
    } catch (err) {
      console.error('Failed to delete room from Firestore:', err);
    }
  }
};

export const fetchAllRooms = async (): Promise<Record<string, RoomConfig>> => {
  const localRooms = getLocalRooms();

  if (firestoreDb) {
    try {
      const colRef = collection(firestoreDb, 'rooms');
      const snapshot = await getDocs(colRef);
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          localRooms[d.id] = d.data() as RoomConfig;
        });
        saveLocalRooms(localRooms);
      }
    } catch (err) {
      console.warn('Failed to fetch rooms from Firestore:', err);
    }
  }

  return localRooms;
};

export const subscribeToAllRooms = (callback: (rooms: Record<string, RoomConfig>) => void): (() => void) => {
  callback(getLocalRooms());

  if (firestoreDb) {
    try {
      const colRef = collection(firestoreDb, 'rooms');
      const unsubscribe = onSnapshot(colRef, (snap) => {
        const local = getLocalRooms();
        snap.forEach((docSnap) => {
          local[docSnap.id] = docSnap.data() as RoomConfig;
        });
        saveLocalRooms(local);
        callback({ ...local });
      }, (err) => {
        console.warn('Firestore rooms collection subscription notice:', err);
      });
      return unsubscribe;
    } catch (err) {
      console.warn('Failed to subscribe to rooms collection:', err);
    }
  }

  const storageHandler = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY_ROOMS) {
      callback(getLocalRooms());
    }
  };
  window.addEventListener('storage', storageHandler);
  return () => window.removeEventListener('storage', storageHandler);
};

export const subscribeToRoom = (roomId: string, callback: (room: RoomConfig) => void): (() => void) => {
  const localRooms = getLocalRooms();
  if (localRooms[roomId]) {
    callback(localRooms[roomId]);
  }

  if (firestoreDb) {
    try {
      const docRef = doc(firestoreDb, 'rooms', roomId);
      const unsubscribe = onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          const cloudRoom = snap.data() as RoomConfig;
          const current = getLocalRooms();
          current[roomId] = cloudRoom;
          saveLocalRooms(current);
          callback(cloudRoom);
        }
      }, (err) => {
        console.warn('Firestore subscription notice:', err);
      });
      return unsubscribe;
    } catch (err) {
      console.warn('Failed to subscribe to Firestore:', err);
    }
  }

  const storageHandler = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY_ROOMS) {
      const updated = getLocalRooms();
      if (updated[roomId]) {
        callback(updated[roomId]);
      }
    }
  };
  window.addEventListener('storage', storageHandler);
  return () => window.removeEventListener('storage', storageHandler);
};

export const exportRoomsJson = (): string => {
  return JSON.stringify(getLocalRooms(), null, 2);
};

export const importRoomsJson = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString);
    if (typeof data === 'object' && data !== null) {
      saveLocalRooms(data);
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

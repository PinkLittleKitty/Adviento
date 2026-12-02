import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, doc, setDoc, updateDoc, deleteField, getDoc, deleteDoc, onSnapshot, collection, getDocs, Firestore } from 'firebase/firestore';
import { RoomConfig, DayContent, FirebaseConfigState, AdminAuthSession, AdminRole } from '../types';
import { INITIAL_ROOMS } from './defaultData';
import { STATIC_FIREBASE_CONFIG } from '../firebaseConfig';

const STORAGE_KEY_ROOMS = 'adviento_rooms_data_v2';
const STORAGE_KEY_FIREBASE = 'adviento_firebase_config_v1';
const STORAGE_KEY_ADMIN_PIN = 'adviento_admin_pin_v1';
const STORAGE_KEY_ADMIN_AUTH_SESSION = 'adviento_admin_auth_session';

let firebaseApp: FirebaseApp | null = null;
let firestoreDb: Firestore | null = null;

const ensureFirestore = (): Firestore | null => {
  if (!firestoreDb) {
    initFirebase();
  }
  return firestoreDb;
};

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

export const getAdminAuthSession = (): AdminAuthSession | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ADMIN_AUTH_SESSION);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminAuthSession;
      if (parsed && (parsed.role === 'master' || parsed.role === 'editor')) {
        return parsed;
      }
    }
    if (localStorage.getItem('adviento_admin_auth') === 'true') {
      return { role: 'master' };
    }
    return null;
  } catch {
    return null;
  }
};

export const setAdminAuthSession = (session: AdminAuthSession | null) => {
  if (session) {
    localStorage.setItem(STORAGE_KEY_ADMIN_AUTH_SESSION, JSON.stringify(session));
    localStorage.setItem('adviento_admin_auth', 'true');
  } else {
    localStorage.removeItem(STORAGE_KEY_ADMIN_AUTH_SESSION);
    localStorage.removeItem('adviento_admin_auth');
  }
};

export const validateAdminPin = (
  pin: string,
  requestedRoomId?: string
): { valid: boolean; role?: AdminRole; roomId?: string } => {
  const master = getAdminPin().trim();
  const trimmed = pin.trim();

  if (trimmed === master) {
    return { valid: true, role: 'master' };
  }

  const rooms = getLocalRooms();

  if (requestedRoomId && rooms[requestedRoomId] && rooms[requestedRoomId].editPin === trimmed) {
    return { valid: true, role: 'editor', roomId: requestedRoomId };
  }

  const foundRoom = Object.values(rooms).find((r) => r.editPin && r.editPin.trim() === trimmed);
  if (foundRoom) {
    return { valid: true, role: 'editor', roomId: foundRoom.id };
  }

  return { valid: false };
};

export const validateAdminPinAsync = async (
  pin: string,
  requestedRoomId?: string
): Promise<{ valid: boolean; role?: AdminRole; roomId?: string }> => {
  const localCheck = validateAdminPin(pin, requestedRoomId);
  if (localCheck.valid) {
    return localCheck;
  }

  await fetchAllRooms();
  return validateAdminPin(pin, requestedRoomId);
};

const ensureRoomPins = (rooms: Record<string, RoomConfig>): Record<string, RoomConfig> => {
  let changed = false;
  Object.keys(rooms).forEach((key) => {
    if (!rooms[key].editPin) {
      rooms[key].editPin = key === 'mama' ? '1224' : Math.floor(1000 + Math.random() * 9000).toString();
      changed = true;
    }
  });
  if (changed) {
    localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(rooms));
  }
  return rooms;
};

export const getLocalRooms = (): Record<string, RoomConfig> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ROOMS);
    if (!raw) {
      saveLocalRooms(INITIAL_ROOMS);
      return ensureRoomPins(INITIAL_ROOMS);
    }
    const parsed = JSON.parse(raw);
    return ensureRoomPins(parsed && Object.keys(parsed).length > 0 ? parsed : INITIAL_ROOMS);
  } catch {
    return ensureRoomPins(INITIAL_ROOMS);
  }
};

export const saveLocalRooms = (rooms: Record<string, RoomConfig>) => {
  localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(rooms));
};

export const getRoomData = async (roomId: string): Promise<RoomConfig | null> => {
  const localRooms = getLocalRooms();
  const localRoom = localRooms[roomId] || null;

  const db = ensureFirestore();
  if (db) {
    try {
      const docRef = doc(db, 'rooms', roomId);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        const cloudRoom = snapshot.data() as RoomConfig;
        if (!cloudRoom.editPin && localRoom?.editPin) {
          cloudRoom.editPin = localRoom.editPin;
        }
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

export interface SaveRoomResult {
  synced: boolean;
  error?: string;
}

const MAX_FIRESTORE_DOC_BYTES = 980_000;

export const getRoomByteSize = (room: RoomConfig): number => {
  try {
    return new TextEncoder().encode(JSON.stringify(room)).length;
  } catch {
    return JSON.stringify(room).length;
  }
};

export const saveRoomData = async (room: RoomConfig): Promise<SaveRoomResult> => {
  const localRooms = getLocalRooms();
  const roomToSave: RoomConfig = {
    ...room,
    editPin: room.editPin || localRooms[room.id]?.editPin || Math.floor(1000 + Math.random() * 9000).toString(),
    updatedAt: new Date().toISOString(),
  };

  localRooms[room.id] = roomToSave;
  saveLocalRooms(localRooms);

  const db = ensureFirestore();
  if (!db) {
    return { synced: false, error: 'Firebase no está configurado' };
  }

  const sanitized = JSON.parse(JSON.stringify(roomToSave));
  const byteSize = getRoomByteSize(sanitized);
  if (byteSize > MAX_FIRESTORE_DOC_BYTES) {
    return {
      synced: false,
      error: 'El calendario superó el límite de 1 MB de la nube. Usá fotos más livianas o links de imágenes.',
    };
  }

  try {
    const docRef = doc(db, 'rooms', room.id);
    await setDoc(docRef, sanitized);
    return { synced: true };
  } catch (err) {
    console.error('Failed to sync room to Firestore:', err);
    const message = err instanceof Error ? err.message : String(err);
    return { synced: false, error: message };
  }
};

export const saveDayData = async (
  room: RoomConfig,
  dayNumber: number,
  dayContent: DayContent | null
): Promise<SaveRoomResult> => {
  const localRooms = getLocalRooms();
  const newDays = { ...(localRooms[room.id]?.days || room.days) };
  if (dayContent) {
    newDays[dayNumber] = dayContent;
  } else {
    delete newDays[dayNumber];
  }

  const updatedAt = new Date().toISOString();
  const roomToSave: RoomConfig = {
    ...room,
    days: newDays,
    editPin: room.editPin || localRooms[room.id]?.editPin || Math.floor(1000 + Math.random() * 9000).toString(),
    updatedAt,
  };

  localRooms[room.id] = roomToSave;
  saveLocalRooms(localRooms);

  const db = ensureFirestore();
  if (!db) {
    return { synced: false, error: 'Firebase no está configurado' };
  }

  const sanitizedRoom = JSON.parse(JSON.stringify(roomToSave));
  if (getRoomByteSize(sanitizedRoom) > MAX_FIRESTORE_DOC_BYTES) {
    return {
      synced: false,
      error: 'El calendario superó el límite de 1 MB de la nube. Usá fotos más livianas o links de imágenes.',
    };
  }

  const docRef = doc(db, 'rooms', room.id);
  try {
    const sanitizedDay = dayContent ? JSON.parse(JSON.stringify(dayContent)) : deleteField();
    await updateDoc(docRef, {
      [`days.${dayNumber}`]: sanitizedDay,
      updatedAt,
    });
    return { synced: true };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === 'not-found') {
      try {
        await setDoc(docRef, sanitizedRoom);
        return { synced: true };
      } catch (setErr) {
        console.error('Failed to create room in Firestore:', setErr);
        const msg = setErr instanceof Error ? setErr.message : String(setErr);
        return { synced: false, error: msg };
      }
    }
    console.error('Failed to sync day to Firestore:', err);
    const message = err instanceof Error ? err.message : String(err);
    return { synced: false, error: message };
  }
};

export const deleteRoomData = async (roomId: string): Promise<void> => {
  const localRooms = getLocalRooms();
  delete localRooms[roomId];
  saveLocalRooms(localRooms);

  const db = ensureFirestore();
  if (db) {
    try {
      const docRef = doc(db, 'rooms', roomId);
      await deleteDoc(docRef);
    } catch (err) {
      console.error('Failed to delete room from Firestore:', err);
    }
  }
};

export const fetchAllRooms = async (): Promise<Record<string, RoomConfig>> => {
  const localRooms = getLocalRooms();

  const db = ensureFirestore();
  if (db) {
    try {
      const colRef = collection(db, 'rooms');
      const snapshot = await getDocs(colRef);
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const r = d.data() as RoomConfig;
          localRooms[d.id] = r;
        });
        ensureRoomPins(localRooms);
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

  const db = ensureFirestore();
  if (db) {
    try {
      const colRef = collection(db, 'rooms');
      const unsubscribe = onSnapshot(colRef, (snap) => {
        const local = getLocalRooms();
        snap.forEach((docSnap) => {
          local[docSnap.id] = docSnap.data() as RoomConfig;
        });
        ensureRoomPins(local);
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

export const subscribeToRoom = (
  roomId: string,
  callback: (room: RoomConfig) => void,
  onNotFound?: () => void
): (() => void) => {
  const localRooms = getLocalRooms();
  const hasLocal = Boolean(localRooms[roomId]);
  if (hasLocal) {
    callback(localRooms[roomId]);
  }

  const db = ensureFirestore();
  if (db) {
    try {
      const docRef = doc(db, 'rooms', roomId);
      const unsubscribe = onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          const cloudRoom = snap.data() as RoomConfig;
          const current = getLocalRooms();
          if (!cloudRoom.editPin && current[roomId]?.editPin) {
            cloudRoom.editPin = current[roomId].editPin;
          }
          current[roomId] = cloudRoom;
          saveLocalRooms(current);
          callback(cloudRoom);
        } else if (!hasLocal) {
          onNotFound?.();
        }
      }, (err) => {
        console.warn('Firestore subscription notice:', err);
        if (!hasLocal) {
          onNotFound?.();
        }
      });
      return unsubscribe;
    } catch (err) {
      console.warn('Failed to subscribe to Firestore:', err);
    }
  }

  if (!hasLocal) {
    onNotFound?.();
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

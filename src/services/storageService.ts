import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  deleteField,
  getDoc,
  deleteDoc,
  onSnapshot,
  collection,
  getDocs,
  query,
  where,
  Firestore,
} from 'firebase/firestore';
import { RoomConfig, DayContent, RoomAccessConfig, FirebaseConfigState } from '../types';
import { INITIAL_ROOMS } from './defaultData';
import { STATIC_FIREBASE_CONFIG } from '../firebaseConfig';

const STORAGE_KEY_ROOMS = 'adviento_rooms_data_v2';
const STORAGE_KEY_FIREBASE = 'adviento_firebase_config_v1';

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

export const ensureFirebaseApp = (): FirebaseApp | null => {
  if (!firebaseApp) {
    initFirebase();
  }
  return firebaseApp;
};

export const ensureFirestore = (): Firestore | null => {
  if (!firestoreDb) {
    initFirebase();
  }
  return firestoreDb;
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

const stripLegacyRoomFields = (room: RoomConfig): RoomConfig => {
  const copy = { ...room } as RoomConfig & { editPin?: string };
  delete copy.editPin;
  return copy;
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

export interface MasterOwnerResolution {
  isMaster: boolean;
  ownerEmail?: string;
  claimedNow?: boolean;
  error?: string;
}

export const resolveMasterOwner = async (
  uid: string,
  email: string | null
): Promise<MasterOwnerResolution> => {
  const db = ensureFirestore();
  if (!db) {
    return { isMaster: false, error: 'Firebase no está configurado.' };
  }

  const ownerDocRef = doc(db, 'app_config', 'owner');
  try {
    const snap = await getDoc(ownerDocRef);
    if (snap.exists()) {
      const data = snap.data() as { ownerUid?: string; ownerEmail?: string };
      return {
        isMaster: data.ownerUid === uid,
        ownerEmail: data.ownerEmail,
      };
    }

    await setDoc(ownerDocRef, {
      ownerUid: uid,
      ownerEmail: (email || '').toLowerCase(),
      claimedAt: new Date().toISOString(),
    });
    return {
      isMaster: true,
      ownerEmail: (email || '').toLowerCase(),
      claimedNow: true,
    };
  } catch (err) {
    console.error('Failed to resolve master owner:', err);
    const message = err instanceof Error ? err.message : String(err);
    return { isMaster: false, error: message };
  }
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
        const cloudRoom = stripLegacyRoomFields(snapshot.data() as RoomConfig);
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

export const saveRoomData = async (room: RoomConfig, ownerUid?: string): Promise<SaveRoomResult> => {
  const localRooms = getLocalRooms();
  const roomToSave: RoomConfig = stripLegacyRoomFields({
    ...room,
    ownerUid: room.ownerUid || ownerUid || localRooms[room.id]?.ownerUid,
    updatedAt: new Date().toISOString(),
  });

  localRooms[room.id] = roomToSave;
  saveLocalRooms(localRooms);

  const db = ensureFirestore();
  if (!db) {
    return { synced: false, error: 'Firebase no está configurado' };
  }

  const sanitized = JSON.parse(JSON.stringify(roomToSave));
  if (getRoomByteSize(sanitized) > MAX_FIRESTORE_DOC_BYTES) {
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
  dayContent: DayContent | null,
  ownerUid?: string
): Promise<SaveRoomResult> => {
  const localRooms = getLocalRooms();
  const newDays = { ...(localRooms[room.id]?.days || room.days) };
  if (dayContent) {
    newDays[dayNumber] = dayContent;
  } else {
    delete newDays[dayNumber];
  }

  const updatedAt = new Date().toISOString();
  const roomToSave: RoomConfig = stripLegacyRoomFields({
    ...room,
    days: newDays,
    ownerUid: room.ownerUid || ownerUid || localRooms[room.id]?.ownerUid,
    updatedAt,
  });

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

export const deleteRoomData = async (roomId: string): Promise<SaveRoomResult> => {
  const localRooms = getLocalRooms();
  delete localRooms[roomId];
  saveLocalRooms(localRooms);

  const db = ensureFirestore();
  if (!db) {
    return { synced: false, error: 'Firebase no está configurado' };
  }

  try {
    await deleteDoc(doc(db, 'rooms', roomId));
    try {
      await deleteDoc(doc(db, 'room_access', roomId));
    } catch { }
    return { synced: true };
  } catch (err) {
    console.error('Failed to delete room from Firestore:', err);
    const message = err instanceof Error ? err.message : String(err);
    return { synced: false, error: message };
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
          localRooms[d.id] = stripLegacyRoomFields(d.data() as RoomConfig);
        });
        saveLocalRooms(localRooms);
      }
    } catch (err) {
      console.warn('Failed to fetch rooms from Firestore:', err);
    }
  }

  return localRooms;
};

export const subscribeToAllRooms = (
  callback: (rooms: Record<string, RoomConfig>) => void
): (() => void) => {
  callback(getLocalRooms());

  const db = ensureFirestore();
  if (db) {
    try {
      const colRef = collection(db, 'rooms');
      const unsubscribe = onSnapshot(
        colRef,
        (snap) => {
          const cloudRooms: Record<string, RoomConfig> = {};
          snap.forEach((docSnap) => {
            cloudRooms[docSnap.id] = stripLegacyRoomFields(docSnap.data() as RoomConfig);
          });
          const merged = Object.keys(cloudRooms).length > 0 ? cloudRooms : getLocalRooms();
          saveLocalRooms(merged);
          callback({ ...merged });
        },
        (err) => {
          console.warn('Firestore rooms collection subscription notice:', err);
        }
      );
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

export const subscribeToCollaboratorRooms = (
  userEmail: string,
  callback: (rooms: Record<string, RoomConfig>) => void
): (() => void) => {
  const db = ensureFirestore();
  const normalizedEmail = userEmail.trim().toLowerCase();
  if (!db || !normalizedEmail) {
    callback({});
    return () => { };
  }

  const roomUnsubs = new Map<string, () => void>();
  const activeRooms: Record<string, RoomConfig> = {};

  const accessQuery = query(
    collection(db, 'room_access'),
    where('collaboratorEmails', 'array-contains', normalizedEmail),
    where('collaboratorsEnabled', '==', true)
  );

  const unsubAccess = onSnapshot(
    accessQuery,
    (snap) => {
      const allowedIds = new Set<string>();
      snap.forEach((docSnap) => {
        const data = docSnap.data() as RoomAccessConfig;
        allowedIds.add(data.roomId || docSnap.id);
      });

      for (const [roomId, unsub] of roomUnsubs.entries()) {
        if (!allowedIds.has(roomId)) {
          unsub();
          roomUnsubs.delete(roomId);
          delete activeRooms[roomId];
        }
      }

      if (allowedIds.size === 0) {
        callback({});
        return;
      }

      allowedIds.forEach((roomId) => {
        if (roomUnsubs.has(roomId)) return;
        const roomRef = doc(db, 'rooms', roomId);
        const unsubRoom = onSnapshot(
          roomRef,
          (roomSnap) => {
            if (roomSnap.exists()) {
              activeRooms[roomId] = stripLegacyRoomFields(roomSnap.data() as RoomConfig);
            } else {
              delete activeRooms[roomId];
            }
            callback({ ...activeRooms });
          },
          (err) => {
            console.warn(`Failed to subscribe to collaborator room ${roomId}:`, err);
          }
        );
        roomUnsubs.set(roomId, unsubRoom);
      });

      callback({ ...activeRooms });
    },
    (err) => {
      console.warn('Collaborator access query notice:', err);
      callback({});
    }
  );

  return () => {
    unsubAccess();
    roomUnsubs.forEach((unsub) => unsub());
    roomUnsubs.clear();
  };
};

export const subscribeToRoomAccess = (
  roomId: string,
  callback: (access: RoomAccessConfig | null) => void
): (() => void) => {
  const db = ensureFirestore();
  if (!db) {
    callback(null);
    return () => { };
  }

  const ref = doc(db, 'room_access', roomId);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        callback(snap.data() as RoomAccessConfig);
      } else {
        callback(null);
      }
    },
    (err) => {
      console.warn('Room access subscription notice:', err);
      callback(null);
    }
  );
};

export const saveRoomAccess = async (access: RoomAccessConfig): Promise<SaveRoomResult> => {
  const db = ensureFirestore();
  if (!db) {
    return { synced: false, error: 'Firebase no está configurado' };
  }

  const normalizedEmails = Array.from(
    new Set(access.collaboratorEmails.map((e) => e.trim().toLowerCase()).filter(Boolean))
  );
  const payload: RoomAccessConfig = {
    ...access,
    collaboratorEmails: normalizedEmails,
    collaborators: access.collaborators.map((c) => ({
      ...c,
      email: c.email.trim().toLowerCase(),
    })),
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'room_access', access.roomId), JSON.parse(JSON.stringify(payload)));
    return { synced: true };
  } catch (err) {
    console.error('Failed to save room_access:', err);
    const message = err instanceof Error ? err.message : String(err);
    return { synced: false, error: message };
  }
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
      const unsubscribe = onSnapshot(
        docRef,
        (snap) => {
          if (snap.exists()) {
            const cloudRoom = stripLegacyRoomFields(snap.data() as RoomConfig);
            const current = getLocalRooms();
            current[roomId] = cloudRoom;
            saveLocalRooms(current);
            callback(cloudRoom);
          } else if (!hasLocal) {
            onNotFound?.();
          }
        },
        (err) => {
          console.warn('Firestore subscription notice:', err);
          if (!hasLocal) {
            onNotFound?.();
          }
        }
      );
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

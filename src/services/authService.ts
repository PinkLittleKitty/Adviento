import {
  getAuth,
  Auth,
  User,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { ensureFirebaseApp } from './storageService';

let firebaseAuth: Auth | null = null;

export const getFirebaseAuth = (): Auth | null => {
  if (!firebaseAuth) {
    const app = ensureFirebaseApp();
    if (!app) return null;
    firebaseAuth = getAuth(app);
  }
  return firebaseAuth;
};

export const subscribeToAuthState = (callback: (user: User | null) => void): (() => void) => {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};

export const signInWithGoogle = async (): Promise<User> => {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error('Firebase Auth no está inicializado.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
};

export const signInWithEmail = async (email: string, password: string): Promise<User> => {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error('Firebase Auth no está inicializado.');
  }
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
};

export const registerWithEmail = async (email: string, password: string): Promise<User> => {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error('Firebase Auth no está inicializado.');
  }
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
};

export const signOutUser = async (): Promise<void> => {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signOut(auth);
};

export const friendlyAuthError = (err: unknown): string => {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'El correo electrónico no es válido.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos.';
    case 'auth/email-already-in-use':
      return 'Ese correo ya tiene una cuenta registrada. Probá iniciar sesión.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/popup-closed-by-user':
      return 'Se cerró la ventana de inicio de sesión antes de terminar.';
    case 'auth/popup-blocked':
      return 'El navegador bloqueó la ventana emergente de Google. Permití popups o usá correo y contraseña.';
    case 'auth/operation-not-allowed':
      return 'Este método de acceso no está activado aún en Firebase Console (Authentication → Sign-in method).';
    case 'auth/unauthorized-domain':
      return 'Este dominio no está autorizado en Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Esperá unos minutos e intentá de nuevo.';
    default:
      return err instanceof Error ? err.message : 'Error al iniciar sesión.';
  }
};

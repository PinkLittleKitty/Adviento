export type ContentType = 'letter' | 'photo' | 'music' | 'coupon' | 'riddle';

export interface DayContent {
  dayNumber: number;
  title: string;
  message: string;
  imageUrl?: string;
  youtubeUrl?: string;
  surpriseType?: ContentType;
  couponText?: string;
  couponCount?: string;
  couponSubtitle?: string;
  riddleQuestion?: string;
  riddleOptions?: string[];
  riddleAnswer?: string;
  riddleExplanation?: string;
  unlockedAt?: string;
}

export interface RoomConfig {
  id: string;
  name: string;
  recipientName: string;
  welcomeMessage: string;
  theme: 'classic-red' | 'winter-pine' | 'midnight-gold' | 'cozy-candle';
  days: Record<number, DayContent>;
  createdAt: string;
  updatedAt: string;
  ownerUid?: string;
}

export interface CollaboratorEntry {
  email: string;
  name?: string;
  addedAt: string;
}

export interface RoomAccessConfig {
  roomId: string;
  ownerUid: string;
  ownerEmail?: string;
  collaboratorsEnabled: boolean;
  collaboratorEmails: string[];
  collaborators: CollaboratorEntry[];
  updatedAt: string;
}

export type AdminRole = 'master' | 'editor' | 'none';

export interface FirebaseConfigState {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

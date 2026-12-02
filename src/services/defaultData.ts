import { RoomConfig } from '../types';

export const createBlankRoom = (
  id: string,
  name: string,
  recipientName: string,
  ownerUid?: string
): RoomConfig => {
  return {
    id,
    name,
    recipientName,
    welcomeMessage: `Abrí una puertita cada día de diciembre hasta Nochebuena.`,
    theme: 'classic-red',
    days: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...(ownerUid ? { ownerUid } : {}),
  };
};

export const INITIAL_ROOMS: Record<string, RoomConfig> = {
  mama: createBlankRoom('mama', 'Calendario de Adviento', 'Mamá'),
};

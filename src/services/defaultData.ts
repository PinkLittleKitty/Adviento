import { RoomConfig } from '../types';

  export const createBlankRoom = (id: string, name: string, recipientName: string, editPin?: string): RoomConfig => {
    return {
      id,
      name,
      recipientName,
      welcomeMessage: `Abrí una puertita cada día de diciembre hasta Nochebuena.`,
      theme: 'classic-red',
      days: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      editPin: editPin || Math.floor(1000 + Math.random() * 9000).toString(),
    };
  };

  export const INITIAL_ROOMS: Record<string, RoomConfig> = {
    mama: createBlankRoom('mama', 'Calendario de Adviento', 'Mamá', '1224'),
  };

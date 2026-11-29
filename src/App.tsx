import React, { useState, useEffect } from 'react';
import { CalendarView } from './views/CalendarView';
import { AdminView } from './views/AdminView';
import { initFirebase } from './services/storageService';

export const App: React.FC = () => {
  const [currentHash, setCurrentHash] = useState(window.location.hash || '#/');

  useEffect(() => {
    initFirebase();

    const handleHashChange = () => {
      setCurrentHash(window.location.hash || '#/');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const cleanHash = currentHash.replace(/^#\/?/, '');

  if (cleanHash === 'admin' || cleanHash.startsWith('admin/')) {
    return <AdminView />;
  }

  let targetRoomId = 'mama';

  if (cleanHash.startsWith('room/')) {
    targetRoomId = cleanHash.replace('room/', '').split('?')[0].split('/')[0];
  } else if (cleanHash && cleanHash !== '') {
    targetRoomId = cleanHash.split('?')[0].split('/')[0];
  }

  return <CalendarView roomId={targetRoomId} />;
};

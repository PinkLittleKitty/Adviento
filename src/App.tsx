import React, { useState, useEffect } from 'react';
import { CalendarView } from './views/CalendarView';
import { AdminView } from './views/AdminView';
import { HomeView } from './views/HomeView';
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

    if (cleanHash === 'admin' || cleanHash.startsWith('admin/') || cleanHash.startsWith('admin?')) {
      return <AdminView />;
    }

    if (cleanHash.startsWith('room/')) {
      const targetRoomId = cleanHash.replace('room/', '').split('?')[0].split('/')[0];
      if (targetRoomId) {
        return <CalendarView roomId={targetRoomId} />;
      }
    }

    if (cleanHash && cleanHash !== '' && cleanHash !== '/') {
      const targetRoomId = cleanHash.split('?')[0].split('/')[0];
      return <CalendarView roomId={targetRoomId} />;
    }

    return <HomeView />;
  };

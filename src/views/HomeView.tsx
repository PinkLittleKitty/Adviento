import React, { useState, useEffect } from 'react';
import { Calendar, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { RoomConfig } from '../types';
import { subscribeToAllRooms } from '../services/storageService';
import { SnowEffect } from '../components/SnowEffect';
import { CountdownTimer } from '../components/CountdownTimer';

export const HomeView: React.FC = () => {
  const [rooms, setRooms] = useState<Record<string, RoomConfig>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToAllRooms((allRooms) => {
      setRooms(allRooms);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const roomList = Object.values(rooms);

  return (
    <div className="min-h-screen bg-canvas text-primary relative flex flex-col justify-between selection:bg-crimson selection:text-white">
      <SnowEffect />

      <header className="w-full h-14 border-b border-borderSubtle px-4 sm:px-6 flex items-center justify-between relative z-10 bg-canvas/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="font-serif text-2xl tracking-tight font-medium">Adviento</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex">
            <CountdownTimer />
          </div>
          <a
            href="#/admin"
            className="h-8 px-3 rounded-subtle bg-surface hover:bg-surfaceRaised border border-borderSubtle text-xs text-muted hover:text-primary flex items-center gap-1.5 transition-colors focus-ring"
          >
            <Lock className="w-3.5 h-3.5 stroke-[1.5]" />
            <span>Admin</span>
          </a>
        </div>
      </header>

      <main className="max-w-2xl w-full mx-auto px-4 py-12 sm:py-16 text-center relative z-10 flex-1 flex flex-col justify-center">
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal text-primary tracking-tight mb-4">
          Calendario de Adviento
        </h1>
        <p className="text-sm sm:text-base text-secondary max-w-md mx-auto leading-relaxed mb-8">
          Abrí una sorpresa cada día de diciembre hasta Nochebuena. Selecciona tu calendario o ingresa con tu enlace personal.
        </p>

        <div className="sm:hidden flex justify-center mb-8">
          <CountdownTimer />
        </div>

        <div className="space-y-2.5 max-w-md w-full mx-auto text-left">
          <span className="text-[11px] uppercase tracking-wider text-muted font-medium block px-1">
            Salas disponibles
          </span>

          {loading ? (
            <div className="p-6 rounded-card bg-surface border border-borderSubtle text-xs text-muted text-center animate-pulse">
              Cargando calendarios...
            </div>
          ) : roomList.length === 0 ? (
            <div className="p-6 rounded-card bg-surface border border-borderSubtle text-center space-y-3">
              <p className="text-xs text-muted leading-relaxed">
                Aún no hay salas creadas.
              </p>
              <a
                href="#/admin"
                className="inline-flex items-center gap-1.5 text-xs text-crimson hover:underline font-medium"
              >
                <span>Crear la primera sala en el panel</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
              </a>
            </div>
          ) : (
            <div className="space-y-2">
              {roomList.map((room) => (
                <a
                  key={room.id}
                  href={`#/room/${room.id}`}
                  className="group block p-4 rounded-card bg-surface hover:bg-surfaceRaised border border-borderSubtle hover:border-borderMedium transition-all focus-ring shadow-tactile"
                >
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 pr-3">
                      <h2 className="text-sm font-serif font-medium text-primary group-hover:text-white transition-colors truncate">
                        {room.name}
                      </h2>
                      <p className="text-xs text-muted mt-0.5">
                        Para <span className="text-secondary font-medium">{room.recipientName}</span>
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-subtle bg-canvas border border-borderSubtle flex items-center justify-center text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all flex-shrink-0">
                      <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="w-full py-6 text-center text-xs text-muted border-t border-borderSubtle relative z-10">
        <span>24 días de sorpresas</span>
      </footer>
    </div>
  );
};

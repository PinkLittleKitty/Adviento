import React, { useState, useEffect } from 'react';
import { Copy, Check, Info, Share2 } from 'lucide-react';
import { RoomConfig, DayContent } from '../types';
import { subscribeToRoom, getLocalRooms } from '../services/storageService';
import { DoorCard } from '../components/DoorCard';
import { DayModal } from '../components/DayModal';
import { SnowEffect } from '../components/SnowEffect';
import { Navbar } from '../components/Navbar';
import { CountdownTimer } from '../components/CountdownTimer';

interface CalendarViewProps {
  roomId: string;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ roomId }) => {
  const [room, setRoom] = useState<RoomConfig | null>(null);
  const [selectedDay, setSelectedDay] = useState<{ number: number; content: DayContent } | null>(null);
  const [openedDays, setOpenedDays] = useState<Record<number, boolean>>({});
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [santaMode, setSantaMode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const unsub = subscribeToRoom(roomId, (updatedRoom) => {
      setRoom(updatedRoom);
    });

    const savedOpened = localStorage.getItem(`adviento_opened_${roomId}`);
    if (savedOpened) {
      try {
        setOpenedDays(JSON.parse(savedOpened));
      } catch { }
    }

    return () => unsub();
  }, [roomId]);

  const now = new Date();
  const isDecember = now.getMonth() === 11;
  const currentDecemberDay = isDecember ? now.getDate() : 0;

  const handleOpenDoor = (dayNumber: number) => {
    if (!room) return;
    const existing = room.days[dayNumber];
    const content: DayContent = existing || {
      dayNumber,
      title: `Día ${dayNumber}`,
      message: 'Este día aún no tiene una sorpresa escrita.',
    };

    const updated = { ...openedDays, [dayNumber]: true };
    setOpenedDays(updated);
    localStorage.setItem(`adviento_opened_${roomId}`, JSON.stringify(updated));

    setSelectedDay({ number: dayNumber, content });
  };

  const handleLockedClick = (dayNumber: number) => {
    setLockedNotice(`Esta puerta se abrirá el ${dayNumber} de diciembre. Puedes activar el Modo Santa en la barra superior para revisarla.`);
    setTimeout(() => setLockedNotice(null), 3500);
  };

  const copyRoomLink = () => {
    const fullUrl = `${window.location.origin}${window.location.pathname}#/room/${roomId}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (!room) {
    const allRooms = getLocalRooms();
    const availableIds = Object.keys(allRooms);

    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center">
        <SnowEffect />
        <div className="max-w-sm w-full bg-surface border border-borderSubtle rounded-panel p-6 shadow-xl">
          <h2 className="text-lg font-serif font-medium text-primary mb-2">
            Sala no encontrada
          </h2>
          <p className="text-xs text-muted mb-4 leading-relaxed">
            No hay un calendario registrado con el código <code className="text-primary font-mono">{roomId}</code>.
          </p>

          {availableIds.length > 0 && (
            <div className="mb-5 text-left">
              <p className="text-[11px] text-muted mb-2 font-medium">Salas existentes:</p>
              <div className="space-y-1.5">
                {availableIds.map((id) => (
                  <a
                    key={id}
                    href={`#/room/${id}`}
                    className="block px-3 py-2 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-secondary text-xs transition-colors focus-ring"
                  >
                    {allRooms[id].name} <span className="font-mono text-muted">({id})</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <a
            href="#/admin"
            className="block w-full py-2.5 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-primary font-medium transition-colors focus-ring"
          >
            Ir al panel de administración
          </a>
        </div>
      </div>
    );
  }

  const totalOpened = Object.keys(openedDays).length;

  return (
    <div className="min-h-screen bg-canvas text-primary relative pb-20 selection:bg-crimson selection:text-white">
      <SnowEffect />
      <Navbar
        roomName={room.name}
        santaMode={santaMode}
        onToggleSantaMode={() => setSantaMode(!santaMode)}
      />

      <section className="max-w-4xl mx-auto px-4 pt-10 pb-8 text-center relative z-10">
        <div className="inline-flex items-center gap-2 h-7 px-3 rounded-subtle bg-surface border border-borderSubtle text-xs text-muted mb-4 select-none">
          <span>Diciembre 2026</span>
          <span className="w-1 h-1 rounded-full bg-borderMedium" />
          <span>Para {room.recipientName}</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal text-primary tracking-tight mb-3">
          {room.name}
        </h1>

        <p className="text-sm sm:text-base text-secondary max-w-xl mx-auto leading-relaxed font-normal">
          {room.welcomeMessage}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
          <div className="h-8 px-3 rounded-subtle bg-surface border border-borderSubtle text-muted flex items-center gap-1.5 select-none">
            <span>Puertas abiertas:</span>
            <span className="font-mono tnum text-primary font-medium">{totalOpened} de 24</span>
          </div>

          <button
            type="button"
            onClick={copyRoomLink}
            aria-label="Copiar enlace de esta sala"
            className="h-8 px-3 rounded-subtle bg-surface hover:bg-surfaceRaised border border-borderSubtle text-secondary hover:text-primary flex items-center gap-1.5 transition-colors cursor-pointer focus-ring"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[1.5]" />
                <span className="text-emerald-400 font-medium">Enlace copiado</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Copiar enlace de esta sala</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-4 md:hidden flex justify-center">
          <CountdownTimer />
        </div>

        {!isDecember && !santaMode && (
          <div className="mt-6 max-w-md mx-auto p-3.5 rounded-card bg-surface border border-borderSubtle text-xs text-muted flex items-center justify-center gap-2.5 text-left">
            <Info className="w-4 h-4 stroke-[1.5] text-gold flex-shrink-0" />
            <span className="leading-relaxed">
              Aún no es diciembre. Las puertas se abrirán en sus fechas respectivas, o puedes activar el Modo Santa en la barra superior para revisarlas.
            </span>
          </div>
        )}
      </section>

      {lockedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 max-w-sm w-[90%] p-3.5 rounded-card bg-surfaceRaised border border-borderMedium text-primary shadow-modal flex items-center gap-2.5 animate-in fade-in duration-150"
        >
          <Info className="w-4 h-4 text-gold flex-shrink-0 stroke-[1.5]" />
          <p className="text-xs text-secondary leading-snug">{lockedNotice}</p>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {Array.from({ length: 24 }, (_, i) => i + 1).map((dayNum) => {
            const isUnlocked = santaMode || (isDecember && dayNum <= currentDecemberDay);
            const isToday = isDecember && dayNum === currentDecemberDay;
            const isOpened = !!openedDays[dayNum];
            const content = room.days[dayNum];

            return (
              <DoorCard
                key={dayNum}
                dayNumber={dayNum}
                content={content}
                isUnlocked={isUnlocked}
                isToday={isToday}
                isOpened={isOpened}
                onOpen={() => handleOpenDoor(dayNum)}
                onLockedClick={handleLockedClick}
              />
            );
          })}
        </div>
      </main>

      {selectedDay && (
        <DayModal
          dayNumber={selectedDay.number}
          content={selectedDay.content}
          recipientName={room.recipientName}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </div>
  );
};

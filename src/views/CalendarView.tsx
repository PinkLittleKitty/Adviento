import React, { useState, useEffect } from 'react';
import { Check, Info, Share2 } from 'lucide-react';
import { RoomConfig } from '../types';
import { subscribeToRoom, getLocalRooms } from '../services/storageService';
import { subscribeToAuthState } from '../services/authService';
import { DoorCard } from '../components/DoorCard';
import { DayModal } from '../components/DayModal';
import { SnowEffect } from '../components/SnowEffect';
import { Navbar } from '../components/Navbar';
import { CountdownTimer } from '../components/CountdownTimer';
import { getZonedTime, syncServerTime } from '../services/timeService';
import { GIFT_GRID_LAYOUT, GiftSpec } from '../components/giftLayout';

interface CalendarViewProps {
  roomId: string;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ roomId }) => {
  const [room, setRoom] = useState<RoomConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);
  const [openedDays, setOpenedDays] = useState<Record<number, boolean>>({});
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [testMode, setTestMode] = useState<boolean>(() => {
    return localStorage.getItem('adviento_test_mode') === 'true';
  });
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [, setTimeSyncTick] = useState(0);

  useEffect(() => {
    const unsubAuth = subscribeToAuthState((user) => {
      setIsSignedIn(Boolean(user));
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    syncServerTime().then(() => setTimeSyncTick((n) => n + 1));
    setRoom(null);
    setIsLoading(true);

    const unsub = subscribeToRoom(
      roomId,
      (updatedRoom) => {
        setRoom(updatedRoom);
        setIsLoading(false);
      },
      () => {
        setIsLoading(false);
      }
    );

    const savedOpened = localStorage.getItem(`adviento_opened_${roomId}`);
    if (savedOpened) {
      try {
        setOpenedDays(JSON.parse(savedOpened));
      } catch { }
    } else {
      setOpenedDays({});
    }

    return () => unsub();
  }, [roomId]);

  const zoned = getZonedTime();
  const isDecember = zoned.month === 11;
  const isPastAdvent = isDecember && zoned.day >= 25;
  const currentDecemberDay = isPastAdvent ? 24 : isDecember ? zoned.day : 0;

  const handleOpenDoor = (dayNumber: number) => {
    if (!room) return;

    const updated = { ...openedDays, [dayNumber]: true };
    setOpenedDays(updated);
    localStorage.setItem(`adviento_opened_${roomId}`, JSON.stringify(updated));

    setSelectedDayNumber(dayNumber);
  };

  const handleResetProgress = () => {
    if (confirm('¿Reiniciar todos los regalos abiertos para volver a abrirlos?')) {
      setOpenedDays({});
      localStorage.removeItem(`adviento_opened_${roomId}`);
    }
  };

  const handleToggleTestMode = () => {
    const next = !testMode;
    setTestMode(next);
    localStorage.setItem('adviento_test_mode', String(next));
  };

  const handleLockedClick = (dayNumber: number) => {
    setLockedNotice(`Esta puerta se abrirá el ${dayNumber} de diciembre.`);
    setTimeout(() => setLockedNotice(null), 3000);
  };

  const copyRoomLink = () => {
    const fullUrl = `${window.location.origin}${window.location.pathname}#/room/${roomId}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (isLoading && !room) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center">
        <SnowEffect />
        <p className="text-sm font-serif text-[#eed08f]/85 animate-pulse">
          Cargando calendario...
        </p>
      </div>
    );
  }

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
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col justify-between text-primary relative selection:bg-crimson selection:text-white">
      <SnowEffect />
      <Navbar
        roomName={room.name}
        recipientName={room.recipientName}
        totalOpened={totalOpened}
        copiedLink={copiedLink}
        onCopyLink={copyRoomLink}
        testMode={testMode}
        onToggleTestMode={handleToggleTestMode}
        roomId={roomId}
        showAdminButton={isSignedIn}
        onResetProgress={totalOpened > 0 ? handleResetProgress : undefined}
      />

      <div className="w-full text-center pt-2 pb-1.5 px-3 relative z-10 flex-shrink-0 select-none flex flex-col items-center gap-1">
        <p className="text-xs sm:text-sm text-[#eed08f]/85 font-serif tracking-wider font-normal">
          Hay 24 regalos esperándote{room.recipientName ? `, ${room.recipientName}` : ''}
        </p>
        <div className="md:hidden">
          <CountdownTimer bare />
        </div>
      </div>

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

      <main className="w-full max-w-7xl mx-auto px-3 sm:px-5 pb-3 sm:pb-4 flex-1 min-h-0 flex flex-col relative z-10">
        <div className="hidden lg:grid grid-cols-8 grid-rows-4 gap-2.5 w-full h-full flex-1 min-h-0">
          {GIFT_GRID_LAYOUT.map((spec: GiftSpec) => {
            const dayNum = spec.day;
            const isUnlocked = testMode || (isDecember && dayNum <= currentDecemberDay);
            const isToday = isDecember && dayNum === currentDecemberDay;
            const isOpened = !!openedDays[dayNum];
            const content = room.days[dayNum];

            return (
              <div
                key={dayNum}
                style={{
                  gridColumn: `${spec.colDesktop} / span ${spec.colSpanDesktop}`,
                  gridRow: `${spec.rowDesktop} / span ${spec.rowSpanDesktop}`,
                }}
                className="w-full h-full min-h-0"
              >
                <DoorCard
                  dayNumber={dayNum}
                  content={content}
                  isUnlocked={isUnlocked}
                  isToday={isToday}
                  isOpened={isOpened}
                  spec={spec}
                  onOpen={() => handleOpenDoor(dayNum)}
                  onLockedClick={handleLockedClick}
                />
              </div>
            );
          })}
        </div>

        <div className="grid lg:hidden grid-cols-3 gap-2.5 sm:gap-3 w-full max-w-lg mx-auto auto-rows-[108px] sm:auto-rows-[126px] pb-10">
          {GIFT_GRID_LAYOUT.map((spec: GiftSpec) => {
            const dayNum = spec.day;
            const isUnlocked = testMode || (isDecember && dayNum <= currentDecemberDay);
            const isToday = isDecember && dayNum === currentDecemberDay;
            const isOpened = !!openedDays[dayNum];
            const content = room.days[dayNum];

            return (
              <div
                key={dayNum}
                style={{
                  gridColumn: `${spec.colMobile} / span ${spec.colSpanMobile}`,
                  gridRow: `${spec.rowMobile} / span ${spec.rowSpanMobile}`,
                }}
                className="w-full h-full min-h-0"
              >
                <DoorCard
                  dayNumber={dayNum}
                  content={content}
                  isUnlocked={isUnlocked}
                  isToday={isToday}
                  isOpened={isOpened}
                  spec={spec}
                  onOpen={() => handleOpenDoor(dayNum)}
                  onLockedClick={handleLockedClick}
                />
              </div>
            );
          })}
        </div>
      </main>

      {selectedDayNumber !== null && (
        <DayModal
          dayNumber={selectedDayNumber}
          content={
            room.days[selectedDayNumber] || {
              dayNumber: selectedDayNumber,
              title: `Día ${selectedDayNumber}`,
              message: 'Este día aún no tiene una sorpresa escrita.',
            }
          }
          recipientName={room.recipientName}
          onClose={() => setSelectedDayNumber(null)}
        />
      )}
    </div>
  );
};

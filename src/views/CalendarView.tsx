import React, { useState, useEffect } from 'react';
import { Check, Info, Share2 } from 'lucide-react';
import { RoomConfig, DayContent } from '../types';
import { subscribeToRoom, getLocalRooms } from '../services/storageService';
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
  const [selectedDay, setSelectedDay] = useState<{ number: number; content: DayContent } | null>(null);
  const [openedDays, setOpenedDays] = useState<Record<number, boolean>>({});
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [testMode, setTestMode] = useState<boolean>(() => {
    return localStorage.getItem('adviento_test_mode') === 'true';
  });
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    syncServerTime();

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

  const zoned = getZonedTime();
  const isDecember = zoned.month === 11;
  const isPastAdvent = isDecember && zoned.day >= 25;
  const currentDecemberDay = isPastAdvent ? 24 : isDecember ? zoned.day : 0;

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
        testMode={testMode}
        onToggleTestMode={handleToggleTestMode}
      />

      <section className="w-full max-w-6xl mx-auto px-4 pt-3 pb-2 text-center relative z-10 flex-shrink-0">
        <p className="text-xs sm:text-sm text-secondary/90 tracking-wide font-normal">
          Hay 24 puertas esperándote
        </p>

        <div className="mt-1 flex items-center justify-center gap-3 text-xs">
          <span className="font-serif text-lg sm:text-xl font-normal text-primary">
            {room.name}
          </span>
          <span className="text-white/20">•</span>
          <span className="text-[11px] text-muted">
            Para <span className="text-secondary font-medium">{room.recipientName}</span>
          </span>
          <span className="text-white/20">•</span>
          <span className="font-mono text-[11px] text-gold">
            {totalOpened} de 24 abiertas
          </span>
          <button
            type="button"
            onClick={copyRoomLink}
            aria-label="Copiar enlace"
            className="text-[11px] text-muted hover:text-white transition-colors cursor-pointer flex items-center gap-1 underline underline-offset-2 ml-1"
          >
            {copiedLink ? <span className="text-emerald-400">Copiado</span> : <span>Compartir</span>}
          </button>
        </div>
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

      <main className="w-full max-w-6xl mx-auto px-3 sm:px-4 pb-4 sm:pb-5 flex-1 flex flex-col justify-center relative z-10">
        <div className="hidden lg:grid grid-cols-6 grid-rows-4 gap-2.5 w-full h-[calc(100vh-140px)] min-h-[500px]">
          {GIFT_GRID_LAYOUT.map((spec: GiftSpec) => {
            const dayNum = spec.day;
            const isUnlocked = testMode || (isDecember && dayNum <= currentDecemberDay);
            const isToday = isDecember && dayNum === currentDecemberDay;
            const isOpened = !!openedDays[dayNum];
            const content = room.days[dayNum];

            let spanClass = '';
            if (spec.colSpanDesktop === 2 && spec.rowSpanDesktop === 2) {
              spanClass = 'col-span-2 row-span-2';
            } else if (spec.colSpanDesktop === 2) {
              spanClass = 'col-span-2 row-span-1';
            } else if (spec.rowSpanDesktop === 2) {
              spanClass = 'col-span-1 row-span-2';
            } else {
              spanClass = 'col-span-1 row-span-1';
            }

            return (
              <div key={dayNum} className={`${spanClass} w-full h-full`}>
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

        <div className="grid lg:hidden grid-cols-3 gap-2 sm:gap-2.5 w-full auto-rows-[minmax(85px,auto)] pb-8">
          {GIFT_GRID_LAYOUT.map((spec: GiftSpec) => {
            const dayNum = spec.day;
            const isUnlocked = testMode || (isDecember && dayNum <= currentDecemberDay);
            const isToday = isDecember && dayNum === currentDecemberDay;
            const isOpened = !!openedDays[dayNum];
            const content = room.days[dayNum];

            let mobileSpanClass = '';
            if (spec.colSpanMobile === 2 && spec.rowSpanMobile === 2) {
              mobileSpanClass = 'col-span-2 row-span-2 min-h-[175px]';
            } else if (spec.colSpanMobile === 2) {
              mobileSpanClass = 'col-span-2 row-span-1 min-h-[85px]';
            } else if (spec.rowSpanMobile === 2) {
              mobileSpanClass = 'col-span-1 row-span-2 min-h-[175px]';
            } else {
              mobileSpanClass = 'col-span-1 row-span-1 min-h-[85px]';
            }

            return (
              <div key={dayNum} className={`${mobileSpanClass} w-full h-full`}>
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

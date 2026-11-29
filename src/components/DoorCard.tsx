import React from 'react';
import { Lock, Check, Gift, Heart, Music, Ticket, HelpCircle } from 'lucide-react';
import { DayContent } from '../types';

interface DoorCardProps {
  dayNumber: number;
  content?: DayContent;
  isUnlocked: boolean;
  isToday: boolean;
  isOpened: boolean;
  onOpen: () => void;
  onLockedClick: (day: number) => void;
}

export const DoorCard: React.FC<DoorCardProps> = ({
  dayNumber,
  content,
  isUnlocked,
  isToday,
  isOpened,
  onOpen,
  onLockedClick,
}) => {
  const handleClick = () => {
    if (isUnlocked) {
      onOpen();
    } else {
      onLockedClick(dayNumber);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const getSurpriseIcon = () => {
    if (!content?.surpriseType) return <Gift className="w-3.5 h-3.5 stroke-[1.5]" />;
    switch (content.surpriseType) {
      case 'photo': return <Heart className="w-3.5 h-3.5 stroke-[1.5]" />;
      case 'music': return <Music className="w-3.5 h-3.5 stroke-[1.5]" />;
      case 'coupon': return <Ticket className="w-3.5 h-3.5 stroke-[1.5]" />;
      case 'riddle': return <HelpCircle className="w-3.5 h-3.5 stroke-[1.5]" />;
      default: return <Gift className="w-3.5 h-3.5 stroke-[1.5]" />;
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label={`Día ${dayNumber}, ${isOpened ? 'abierto' : isToday ? 'disponible hoy' : isUnlocked ? 'disponible' : 'bloqueado'}`}
      className={`group relative aspect-[4/5] sm:aspect-square w-full rounded-card text-left p-3.5 sm:p-4 flex flex-col justify-between border cursor-pointer select-none transition-colors duration-200 focus-ring shadow-tactile ${isToday && !isOpened
        ? 'bg-surface border-gold/50 hover:border-gold hover:bg-surfaceRaised shadow-today'
        : isOpened
          ? 'bg-surface/60 border-borderSubtle hover:border-borderMedium hover:bg-surface'
          : isUnlocked
            ? 'bg-surface border-borderSubtle hover:border-borderMedium hover:bg-surfaceRaised'
            : 'bg-canvas/80 border-borderSubtle/60 opacity-60 hover:opacity-85'
        }`}
    >
      <div className="flex items-start justify-between w-full">
        <span
          className={`font-serif text-3xl sm:text-4xl leading-none paper-deboss ${isToday && !isOpened
            ? 'text-gold font-medium'
            : isOpened
              ? 'text-muted font-normal'
              : isUnlocked
                ? 'text-primary font-normal group-hover:text-white'
                : 'text-muted/60 font-normal'
            }`}
        >
          {dayNumber}
        </span>

        <div className="flex items-center">
          {isOpened ? (
            <span
              className="w-5 h-5 rounded-subtle bg-surfaceRaised border border-borderSubtle flex items-center justify-center text-muted"
              title="Abierto"
            >
              <Check className="w-3 h-3 stroke-[1.5]" />
            </span>
          ) : isToday ? (
            <span
              className="h-5 px-2 rounded-subtle bg-gold/15 border border-gold/30 text-gold text-[11px] font-medium flex items-center gap-1"
              title="Disponible hoy"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-gold" />
              <span>Hoy</span>
            </span>
          ) : !isUnlocked ? (
            <span
              className="w-5 h-5 rounded-subtle bg-canvas border border-borderSubtle flex items-center justify-center text-muted/50"
              title={`Disponible el ${dayNumber} de diciembre`}
            >
              <Lock className="w-3 h-3 stroke-[1.5]" />
            </span>
          ) : (
            <span
              className="w-5 h-5 rounded-subtle bg-surfaceRaised/60 border border-borderSubtle flex items-center justify-center text-secondary"
            >
              {getSurpriseIcon()}
            </span>
          )}
        </div>
      </div>

      <div className="my-auto w-full flex items-center justify-center">
        {dayNumber === 24 ? (
          <span className="text-[11px] font-serif italic text-crimson">
            Nochebuena
          </span>
        ) : (
          <div className="w-4 h-[1px] bg-borderSubtle group-hover:bg-borderMedium transition-colors" />
        )}
      </div>

      <div className="w-full">
        {isOpened ? (
          <span className="text-[12px] text-muted truncate block">
            {content?.title || 'Abierto'}
          </span>
        ) : isToday ? (
          <span className="text-[12px] text-gold font-medium truncate block">
            Abrir día
          </span>
        ) : isUnlocked ? (
          <span className="text-[12px] text-secondary truncate block group-hover:text-primary transition-colors">
            Disponible
          </span>
        ) : (
          <span className="text-[11px] text-muted/50 font-mono tnum block">
            {dayNumber} Dic
          </span>
        )}
      </div>
    </button>
  );
};

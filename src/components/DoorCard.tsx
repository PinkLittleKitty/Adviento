import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { DayContent } from '../types';
import { GiftSpec } from './giftLayout';
import { playLidPopSound } from '../utils/soundEffects';

interface DoorCardProps {
  dayNumber: number;
  content?: DayContent;
  isUnlocked: boolean;
  isToday: boolean;
  isOpened: boolean;
  spec: GiftSpec;
  onOpen: () => void;
  onLockedClick: (day: number) => void;
}

interface SurpriseInfo {
  type: 'coupon' | 'photo' | 'riddle' | 'music' | 'letter';
  preview: string;
  badge?: string;
  thumb?: string;
}

const AnalogRevealedItem: React.FC<{ surprise: SurpriseInfo; dayNumber: number }> = ({ surprise, dayNumber }) => {
  if (surprise.type === 'coupon') {
    return (
      <div className="relative w-full max-w-[155px] sm:max-w-[175px] mx-auto bg-gradient-to-b from-[#f5d97d] via-[#e5b955] to-[#c99732] border border-[#5a3810] rounded-[3px] p-1.5 sm:p-2 shadow-[0_4px_10px_rgba(40,20,8,0.38)] -rotate-2 group-hover:rotate-0 group-hover:scale-105 group-hover:-translate-y-0.5 transition-all duration-300 select-none">
        <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#ecd8bf] border border-[#5a3810] shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)]" />
        <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#ecd8bf] border border-[#5a3810] shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)]" />

        <div className="border border-[#8a2118] rounded-[2px] px-1.5 py-1 flex items-center justify-between gap-1.5 bg-[#fff3cf]/25">
          <span
            className="font-black text-base sm:text-lg text-[#261406] leading-none flex-shrink-0"
            style={{ fontFamily: '"Impact", "Arial Black", sans-serif' }}
          >
            {surprise.badge || '1+'}
          </span>
          <span
            className="text-[9px] sm:text-[10px] font-black text-[#261406] uppercase tracking-tight truncate text-right flex-1"
            style={{ fontFamily: '"Impact", "Arial Black", sans-serif' }}
          >
            {surprise.preview}
          </span>
        </div>
      </div>
    );
  }

  if (surprise.type === 'photo' && surprise.thumb) {
    return (
      <div className="relative w-full max-w-[105px] sm:max-w-[125px] mx-auto bg-[#fdfbf7] p-1 pb-2 sm:pb-2.5 rounded-[2px] border border-[#d6cbba] shadow-[0_5px_12px_rgba(40,20,8,0.38)] rotate-2 group-hover:rotate-0 group-hover:scale-105 group-hover:-translate-y-0.5 transition-all duration-300 select-none">
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-2 bg-[#f0e6cb]/80 border-t border-b border-[#c8bba0]/50 -rotate-2 pointer-events-none" />

        <div className="w-full aspect-[4/3] bg-[#1a1512] overflow-hidden rounded-[1px] shadow-[inset_0_0_3px_rgba(0,0,0,0.5)]">
          <img src={surprise.thumb} alt="Recuerdo" className="w-full h-full object-cover" />
        </div>

        <p className="text-[8px] sm:text-[9px] text-[#4a3628] font-serif italic text-center mt-1 truncate leading-none">
          {surprise.preview || `Recuerdo #${dayNumber}`}
        </p>
      </div>
    );
  }

  if (surprise.type === 'music') {
    return (
      <div className="relative w-full max-w-[150px] sm:max-w-[170px] mx-auto bg-[#261a14] border border-[#543b2d] rounded-[3px] p-1.5 shadow-[0_4px_10px_rgba(40,20,8,0.38)] rotate-1 group-hover:rotate-0 group-hover:scale-105 group-hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2 select-none">
        <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#111111] border border-white/20 flex items-center justify-center shadow-md flex-shrink-0">
          <div className="absolute inset-1 rounded-full border border-white/10" />
          <div className="w-3.5 h-3.5 rounded-full bg-[#c99432] border border-black/50 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-black" />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[7px] font-mono text-[#dfa636] uppercase tracking-wider block leading-none">
            45 RPM
          </span>
          <p className="font-serif text-[10px] sm:text-[11px] text-white/95 truncate leading-tight mt-0.5">
            {surprise.preview}
          </p>
        </div>
      </div>
    );
  }

  if (surprise.type === 'riddle') {
    return (
      <div className="relative w-full max-w-[145px] sm:max-w-[165px] mx-auto bg-[#f7efdc] border border-[#cebc96] rounded-[3px] p-2 shadow-[0_4px_10px_rgba(40,20,8,0.32)] -rotate-1 group-hover:rotate-0 group-hover:scale-105 group-hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2 select-none">
        <div className="w-5 h-5 rounded-full bg-[#8a241c] text-[#f7efdc] border border-[#5c130d] shadow-inner flex items-center justify-center font-mono text-[10px] font-black flex-shrink-0">
          ?
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-[10px] sm:text-[11px] text-[#2c1b10] truncate leading-tight italic">
            "{surprise.preview}"
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-[145px] sm:max-w-[165px] mx-auto bg-[#faf6ee] border border-[#d4c5ae] rounded-[3px] p-2 sm:p-2.5 shadow-[0_4px_10px_rgba(40,20,8,0.32)] -rotate-1.5 group-hover:rotate-0 group-hover:scale-105 group-hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2 select-none">
      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-[#b52626] via-[#8c1717] to-[#5e0a0a] border border-[#420505] shadow-[0_2px_4px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.35)] flex items-center justify-center flex-shrink-0 text-white text-[9px] sm:text-[10px] font-bold">
        ♥
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-serif italic text-[10px] sm:text-[11px] text-[#3b2516] leading-tight truncate">
          "{surprise.preview}"
        </p>
      </div>
    </div>
  );
};

export const DoorCard: React.FC<DoorCardProps> = ({
  dayNumber,
  content,
  isUnlocked,
  isToday,
  isOpened,
  spec,
  onOpen,
  onLockedClick,
}) => {
  const [animatingLid, setAnimatingLid] = useState(false);

  const handleClick = () => {
    if (isUnlocked) {
      if (!isOpened) {
        setAnimatingLid(true);
        playLidPopSound();
        setTimeout(() => {
          setAnimatingLid(false);
          onOpen();
        }, 460);
      } else {
        onOpen();
      }
    } else {
      onLockedClick(dayNumber);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (isUnlocked) {
        if (!isOpened) {
          setAnimatingLid(true);
          playLidPopSound();
          setTimeout(() => {
            setAnimatingLid(false);
            onOpen();
          }, 460);
        } else {
          onOpen();
        }
      } else {
        onLockedClick(dayNumber);
      }
    }
  };

  const isDay24 = dayNumber === 24;

  const getThemeStyles = () => {
    if (isDay24) {
      return {
        cardBg: 'bg-gradient-to-b from-[#f2ca74] via-[#dfa547] to-[#b88225] text-[#331c00]',
        innerBg: 'bg-[#ecd8bf] border-2 border-[#b58830] shadow-[inset_0_6px_16px_rgba(40,20,8,0.55),inset_0_-2px_6px_rgba(40,20,8,0.3)]',
        ribbonV: 'bg-gradient-to-r from-[#faf2e6] via-[#ffffff] to-[#eee2cb]',
        ribbonH: 'bg-gradient-to-b from-[#faf2e6] via-[#ffffff] to-[#eee2cb]',
        bowPrimary: '#ffffff',
        bowSecondary: '#faf0dd',
        bowDropShadow: 'drop-shadow(0 4px 6px rgba(0,0,0,0.35))',
        numberColor: 'text-[#2a1700]',
        border: 'border-[#fae19d]/80',
        tagColor: 'bg-[#fff5d6]/70 border-[#c78f30]/50',
      };
    }

    switch (spec.theme) {
      case 'red':
        return {
          cardBg: 'bg-gradient-to-b from-[#cf2438] via-[#bd1d30] to-[#9c1323] text-white',
          innerBg: 'bg-[#ecd8bf] border-2 border-[#9c1323] shadow-[inset_0_6px_16px_rgba(40,20,8,0.55),inset_0_-2px_6px_rgba(40,20,8,0.3)]',
          ribbonV: 'bg-gradient-to-r from-[#dfb96c] via-[#f7e4a8] to-[#ce9e4b]',
          ribbonH: 'bg-gradient-to-b from-[#dfb96c] via-[#f7e4a8] to-[#ce9e4b]',
          bowPrimary: '#f7e4a8',
          bowSecondary: '#cca04e',
          bowDropShadow: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))',
          numberColor: 'text-white',
          border: 'border-[#eb5e6e]/50',
          tagColor: 'bg-white/25 border-white/40',
        };
      case 'burgundy':
        return {
          cardBg: 'bg-gradient-to-b from-[#6b1422] via-[#540c17] to-[#3f0810] text-white',
          innerBg: 'bg-[#ecd8bf] border-2 border-[#540c17] shadow-[inset_0_6px_16px_rgba(40,20,8,0.55),inset_0_-2px_6px_rgba(40,20,8,0.3)]',
          ribbonV: 'bg-gradient-to-r from-[#dfb96c] via-[#f7e4a8] to-[#ce9e4b]',
          ribbonH: 'bg-gradient-to-b from-[#dfb96c] via-[#f7e4a8] to-[#ce9e4b]',
          bowPrimary: '#f7e4a8',
          bowSecondary: '#cca04e',
          bowDropShadow: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
          numberColor: 'text-white',
          border: 'border-[#942b3c]/50',
          tagColor: 'bg-white/20 border-white/35',
        };
      case 'ivory':
        return {
          cardBg: 'bg-gradient-to-b from-[#fdfbf6] via-[#f5eedf] to-[#e6dbc5] text-[#2c1d11]',
          innerBg: 'bg-[#ecd8bf] border-2 border-[#b89b70] shadow-[inset_0_6px_16px_rgba(40,20,8,0.55),inset_0_-2px_6px_rgba(40,20,8,0.3)]',
          ribbonV: 'bg-gradient-to-r from-[#d9a859] via-[#f5d593] to-[#be8835]',
          ribbonH: 'bg-gradient-to-b from-[#d9a859] via-[#f5d593] to-[#be8835]',
          bowPrimary: '#f5d593',
          bowSecondary: '#be8835',
          bowDropShadow: 'drop-shadow(0 2px 3px rgba(0,0,0,0.22))',
          numberColor: 'text-[#2b1b11]',
          border: 'border-[#e0d3bc]',
          tagColor: 'bg-[#ded0b6]/70 border-[#b5a07e]',
        };
      case 'rose':
      default:
        return {
          cardBg: 'bg-gradient-to-b from-[#fce3e7] via-[#f7d1d8] to-[#ebbcc4] text-[#3d1921]',
          innerBg: 'bg-[#ecd8bf] border-2 border-[#ba7b88] shadow-[inset_0_6px_16px_rgba(40,20,8,0.55),inset_0_-2px_6px_rgba(40,20,8,0.3)]',
          ribbonV: 'bg-gradient-to-r from-[#d4a660] via-[#f2d398] to-[#bd8c3f]',
          ribbonH: 'bg-gradient-to-b from-[#d4a660] via-[#f2d398] to-[#bd8c3f]',
          bowPrimary: '#f2d398',
          bowSecondary: '#bd8c3f',
          bowDropShadow: 'drop-shadow(0 2px 3px rgba(0,0,0,0.25))',
          numberColor: 'text-[#3d1921]',
          border: 'border-[#e8b5be]',
          tagColor: 'bg-[#deb2b9]/70 border-[#ba8690]',
        };
    }
  };

  const theme = getThemeStyles();

  const getSurpriseBadge = (): SurpriseInfo => {
    if (!content) {
      return {
        type: 'letter',
        preview: 'Mensaje especial',
      };
    }

    if (content.surpriseType === 'coupon' || content.couponText) {
      return {
        type: 'coupon',
        preview: content.couponText || 'Vale de regalo',
        badge: content.couponCount || '1+',
      };
    }

    if (content.surpriseType === 'photo' || content.imageUrl) {
      return {
        type: 'photo',
        preview: 'Foto recuerdo',
        thumb: content.imageUrl,
      };
    }

    if (content.surpriseType === 'riddle' || content.riddleQuestion) {
      return {
        type: 'riddle',
        preview: content.riddleQuestion || 'Adivinanza',
      };
    }

    if (content.surpriseType === 'music' || content.youtubeUrl) {
      return {
        type: 'music',
        preview: 'Canción especial',
      };
    }

    return {
      type: 'letter',
      preview: content.title || (content.message ? content.message.slice(0, 26) : 'Mensaje'),
    };
  };

  const surprise = getSurpriseBadge();

  return (
    <button
      type="button"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label={`Día ${dayNumber}, ${isOpened ? 'abierto' : isToday ? 'disponible hoy' : isUnlocked ? 'disponible' : 'bloqueado'}`}
      className={`group relative w-full h-full min-h-0 text-left cursor-pointer select-none transition-transform duration-300 transform-gpu hover:-translate-y-1 hover:scale-[1.01] active:translate-y-0 focus-ring shadow-gift hover:shadow-giftHover ${!isUnlocked ? 'brightness-90 hover:brightness-100' : ''
        }`}
    >
      {(isOpened || animatingLid) ? (
        <div
          className={`relative w-full h-full min-h-0 rounded-[10px] sm:rounded-card p-2 sm:p-2.5 flex flex-col justify-center items-center z-0 overflow-hidden ${theme.innerBg
            }`}
        >
          <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#fff8ed] via-[#ebd7be] to-[#d8bea0]" />

          <div className="absolute top-1.5 left-2 z-10 select-none pointer-events-none">
            <div className="px-1.5 py-0.5 rounded-[2px] border border-[#8a241c]/60 bg-[#faf5ec]/90 shadow-sm -rotate-6">
              <span className="font-serif italic text-[11px] sm:text-xs font-bold text-[#8a241c] leading-none block">
                № {dayNumber}
              </span>
            </div>
          </div>

          <div
            className={`relative z-10 w-full flex items-center justify-center ${animatingLid ? 'animate-analogue-reveal' : ''
              }`}
          >
            <AnalogRevealedItem surprise={surprise} dayNumber={dayNumber} />
          </div>
        </div>
      ) : (
        <div className="w-full h-full min-h-0" />
      )}

      {!isOpened && (
        <div
          className={`absolute inset-0 z-20 rounded-[10px] sm:rounded-card flex flex-col justify-between overflow-hidden ${theme.cardBg
            } ${theme.border} border ${isToday && !animatingLid ? 'animate-today-glow' : ''
            } ${animatingLid ? 'animate-analogue-lid pointer-events-none' : ''}`}
        >
          <div
            className={`absolute top-0 bottom-0 left-1/2 -translate-x-1/2 ${isDay24 ? 'w-5 sm:w-7' : 'w-2.5 sm:w-3.5'
              } ${theme.ribbonV} z-0 pointer-events-none shadow-[inset_0_0_2px_rgba(0,0,0,0.2)]`}
          />

          <div
            className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 ${isDay24 ? 'h-5 sm:h-7' : 'h-2.5 sm:h-3.5'
              } ${theme.ribbonH} z-0 pointer-events-none shadow-[inset_0_0_2px_rgba(0,0,0,0.2)]`}
          />

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none transition-transform duration-300 group-hover:scale-110">
            {isDay24 ? (
              <svg
                className="w-16 h-10 sm:w-20 sm:h-12 md:w-24 md:h-14"
                style={{ filter: theme.bowDropShadow }}
                viewBox="0 0 100 60"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="gold24BowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="50%" stopColor="#fdf6e9" />
                    <stop offset="100%" stopColor="#eed08f" />
                  </linearGradient>
                </defs>
                <path
                  d="M50 30 C30 10 10 15 15 30 C20 45 45 35 50 30 Z"
                  fill="url(#gold24BowGrad)"
                  stroke="#be8b32"
                  strokeWidth="1.5"
                />
                <path
                  d="M50 30 C70 10 90 15 85 30 C80 45 55 35 50 30 Z"
                  fill="url(#gold24BowGrad)"
                  stroke="#be8b32"
                  strokeWidth="1.5"
                />
                <ellipse cx="50" cy="30" rx="6" ry="5" fill="#ffffff" stroke="#be8b32" strokeWidth="1.5" />
              </svg>
            ) : (
              <svg
                className="w-7 h-4 sm:w-9 sm:h-5 md:w-11 md:h-6"
                style={{ filter: theme.bowDropShadow }}
                viewBox="0 0 70 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M35 20 C20 5 5 10 10 20 C15 30 30 25 35 20 Z"
                  fill={theme.bowPrimary}
                  stroke={theme.bowSecondary}
                  strokeWidth="1.2"
                />
                <path
                  d="M35 20 C50 5 65 10 60 20 C55 30 40 25 35 20 Z"
                  fill={theme.bowPrimary}
                  stroke={theme.bowSecondary}
                  strokeWidth="1.2"
                />
                <ellipse cx="35" cy="20" rx="4.5" ry="3.5" fill={theme.bowPrimary} stroke={theme.bowSecondary} strokeWidth="1.2" />
              </svg>
            )}
          </div>

          <div className="relative z-10 p-2 sm:p-2.5 flex items-start justify-between">
            <div className="flex flex-col items-start gap-1">
              <span
                className={`font-serif leading-none select-none font-bold italic tracking-tight drop-shadow-sm ${isDay24 ? 'text-3xl sm:text-4xl text-[#2a1700]' : `text-lg sm:text-2xl ${theme.numberColor}`
                  }`}
              >
                {dayNumber}
              </span>

              {isDay24 && (
                <span className="text-[8px] sm:text-[9px] font-sans font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#2a1700]/15 text-[#2a1700] border border-[#2a1700]/20">
                  El gran día
                </span>
              )}
            </div>

            {!isUnlocked && (
              <div className="w-5 h-5 rounded-full bg-black/40 border border-white/20 flex items-center justify-center text-white/80 backdrop-blur-sm shadow-sm">
                <Lock className="w-2.5 h-2.5 stroke-[2]" />
              </div>
            )}
          </div>

          <div className="relative z-10 p-1.5 sm:p-2 flex items-center justify-between text-[8px] sm:text-[9px] font-sans opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="bg-black/40 text-white/90 px-1.5 py-0.5 rounded-full backdrop-blur-sm">
              {isUnlocked ? 'Toca para abrir' : 'Bloqueado'}
            </span>
          </div>
        </div>
      )}
    </button>
  );
};

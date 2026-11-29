import React, { useState } from 'react';
import { Lock, Ticket, HelpCircle, FileText, Image as ImageIcon, Music, Gift, Check } from 'lucide-react';
import { DayContent } from '../types';
import { GiftSpec } from './giftLayout';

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
        setTimeout(() => {
          setAnimatingLid(false);
          onOpen();
        }, 500);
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
      handleClick();
    }
  };

  const isDay24 = dayNumber === 24;

  const getThemeStyles = () => {
    if (isDay24) {
      return {
        cardBg: 'bg-gradient-to-b from-[#f2ca74] via-[#dfa547] to-[#b88225] text-[#331c00]',
        innerBg: 'bg-[#291404] border-[#dca346]/50',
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
          innerBg: 'bg-[#2a060d] border-[#b3192c]/50',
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
          innerBg: 'bg-[#1b0307] border-[#6b1422]/60',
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
          innerBg: 'bg-[#291c12] border-[#dfd3bc]/50',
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
          innerBg: 'bg-[#2a0e14] border-[#ebbec7]/50',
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

  const getSurpriseBadge = () => {
    if (!content) {
      return {
        label: 'Carta',
        icon: <FileText className="w-4 h-4 stroke-[1.8] text-[#eed08f]" />,
        preview: 'Mensaje especial',
      };
    }

    if (content.surpriseType === 'coupon' || content.couponText) {
      return {
        label: 'Cupón',
        icon: <Ticket className="w-4 h-4 stroke-[1.8] text-[#eed08f]" />,
        preview: content.couponText || 'Vale de regalo',
        badge: content.couponCount || '1+',
      };
    }

    if (content.surpriseType === 'riddle' || content.riddleQuestion) {
      return {
        label: 'Trivia',
        icon: <HelpCircle className="w-4 h-4 stroke-[1.8] text-[#eed08f]" />,
        preview: content.riddleQuestion || 'Adivinanza',
      };
    }

    if (content.surpriseType === 'photo' || content.imageUrl) {
      return {
        label: 'Foto',
        icon: <ImageIcon className="w-4 h-4 stroke-[1.8] text-[#eed08f]" />,
        preview: 'Foto recuerdo',
        thumb: content.imageUrl,
      };
    }

    if (content.surpriseType === 'music' || content.youtubeUrl) {
      return {
        label: 'Canción',
        icon: <Music className="w-4 h-4 stroke-[1.8] text-[#eed08f]" />,
        preview: 'Música especial',
      };
    }

    return {
      label: 'Carta',
      icon: <FileText className="w-4 h-4 stroke-[1.8] text-[#eed08f]" />,
      preview: content.title || 'Carta',
    };
  };

  const surprise = getSurpriseBadge();

  return (
    <button
      type="button"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label={`Día ${dayNumber}, ${isOpened ? 'abierto' : isToday ? 'disponible hoy' : isUnlocked ? 'disponible' : 'bloqueado'}`}
      className={`group relative w-full h-full min-h-[70px] sm:min-h-[82px] rounded-[10px] sm:rounded-card overflow-hidden text-left border cursor-pointer select-none transition-all duration-300 transform-gpu hover:-translate-y-1 hover:scale-[1.01] active:translate-y-0 focus-ring shadow-gift hover:shadow-giftHover flex flex-col justify-between ${isOpened ? `${theme.innerBg} border-dashed` : `${theme.cardBg} ${theme.border}`
        } ${isToday && !isOpened ? 'ring-2 ring-white shadow-today animate-pulse' : ''} ${!isUnlocked ? 'brightness-90 hover:brightness-100' : ''
        }`}
    >
      {isOpened ? (
        <div className="relative w-full h-full p-2.5 sm:p-3 flex flex-col justify-between z-0 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/40 pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between w-full">
            <span className="font-serif font-bold text-xl sm:text-2xl text-[#eed08f]/90 leading-none">
              {dayNumber}
            </span>

            <div className="flex items-center gap-1">
              <span className="text-[9px] font-sans uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-pill bg-[#eed08f]/20 text-[#eed08f] border border-[#eed08f]/30">
                {surprise.label}
              </span>
              <div className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                <Check className="w-2.5 h-2.5 stroke-[2.5]" />
              </div>
            </div>
          </div>

          <div className="relative z-10 my-auto py-1">
            {surprise.thumb ? (
              <div className="w-full h-10 sm:h-12 rounded-subtle overflow-hidden border border-[#eed08f]/40 relative">
                <img src={surprise.thumb} alt="Miniatura" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="p-1.5 rounded-subtle bg-white/[0.08] border border-[#eed08f]/25 backdrop-blur-sm flex items-center gap-2">
                <div className="p-1 rounded bg-[#eed08f]/20 flex-shrink-0">
                  {surprise.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-white truncate leading-tight">
                    {surprise.preview}
                  </p>
                  {surprise.badge && (
                    <span className="text-[9px] font-mono text-[#eed08f] font-bold">
                      {surprise.badge}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="relative z-10 flex items-center justify-between text-[9px] text-muted font-sans pt-0.5 border-t border-white/10">
            <span>Ver regalo</span>
            <span className="text-[#eed08f]">✦</span>
          </div>
        </div>
      ) : (

        <div
          className={`relative w-full h-full flex flex-col justify-between ${animatingLid ? 'animate-lid-fall pointer-events-none' : ''
            }`}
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
                    <stop offset="60%" stopColor="#faf2e3" />
                    <stop offset="100%" stopColor="#eedec2" />
                  </linearGradient>
                </defs>
                <path d="M50 30 C25 8, 5 14, 18 34 C26 44, 44 36, 50 30 Z" fill="url(#gold24BowGrad)" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
                <path d="M50 30 C75 8, 95 14, 82 34 C74 44, 56 36, 50 30 Z" fill="url(#gold24BowGrad)" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
                <path d="M47 32 C43 44, 35 55, 28 58 C34 47, 42 38, 47 32 Z" fill="#fdf8f0" opacity="0.95" />
                <path d="M53 32 C57 44, 65 55, 72 58 C66 47, 58 38, 53 32 Z" fill="#fdf8f0" opacity="0.95" />
                <ellipse cx="50" cy="30" rx="5" ry="4.5" fill="#ffffff" stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
                <circle cx="49" cy="29" r="1.5" fill="#ffffff" />
              </svg>
            ) : (
              <svg
                className="w-6 h-4 sm:w-8 sm:h-5.5"
                style={{ filter: theme.bowDropShadow }}
                viewBox="0 0 60 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M30 20 C16 4, 2 9, 10 23 C16 30, 26 24, 30 20 Z" fill={theme.bowPrimary} stroke={theme.bowSecondary} strokeWidth="0.8" />
                <path d="M30 20 C44 4, 58 9, 50 23 C44 30, 34 24, 30 20 Z" fill={theme.bowPrimary} stroke={theme.bowSecondary} strokeWidth="0.8" />
                <path d="M28 22 C24 30, 19 36, 14 38 C18 31, 24 26, 28 22 Z" fill={theme.bowSecondary} opacity="0.9" />
                <path d="M32 22 C36 30, 41 36, 46 38 C42 31, 36 26, 32 22 Z" fill={theme.bowSecondary} opacity="0.9" />
                <ellipse cx="30" cy="20" rx="3.5" ry="2.8" fill={theme.bowPrimary} stroke={theme.bowSecondary} strokeWidth="1" />
                <circle cx="29.2" cy="19.2" r="1" fill="#ffffff" opacity="0.8" />
              </svg>
            )}
          </div>

          <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 pointer-events-none">
            <div className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border-2 ${theme.tagColor} shadow-inner flex items-center justify-center bg-white/20`}>
              <div className="w-0.5 h-0.5 sm:w-1 sm:h-1 rounded-full bg-black/40" />
            </div>
          </div>

          {isDay24 && (
            <div className="absolute top-1.5 left-2 right-2 sm:top-2.5 sm:left-3 sm:right-3 flex items-center justify-between z-10 pointer-events-none">
              <span className="text-[9px] sm:text-[10px] font-sans tracking-widest uppercase font-semibold text-[#4d2f09] bg-white/60 px-2 py-0.5 rounded-pill backdrop-blur-[2px] shadow-sm">
                El gran día
              </span>
              {isToday && (
                <span className="text-[9px] sm:text-[10px] font-sans tracking-wider uppercase font-bold text-[#301602] bg-white px-2 py-0.5 rounded-pill shadow-sm">
                  Hoy
                </span>
              )}
            </div>
          )}

          {isToday && !isDay24 && (
            <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-10 pointer-events-none">
              <span className="text-[8px] sm:text-[9px] font-sans uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-pill bg-white text-crimson shadow-sm">
                Hoy
              </span>
            </div>
          )}

          {!isUnlocked && (
            <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-10 pointer-events-none">
              <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white/90 shadow-sm">
                <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[2]" />
              </div>
            </div>
          )}

          <div className={`absolute bottom-1.5 left-2 sm:bottom-2 sm:left-2.5 z-10 pointer-events-none select-none ${theme.numberColor}`}>
            <span
              className={`font-serif font-bold leading-none tracking-tight block ${isDay24 ? 'text-3xl sm:text-4xl md:text-5xl italic' : 'text-xl sm:text-2xl md:text-3xl'
                }`}
            >
              {dayNumber}
            </span>
          </div>
        </div>
      )}
    </button>
  );
};

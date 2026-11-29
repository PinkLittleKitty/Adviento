import React, { useState, useEffect } from 'react';
import { Clock, Star } from 'lucide-react';
import { getChristmasCountdown, syncServerTime, getTimezone } from '../services/timeService';

export const CountdownTimer: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(getChristmasCountdown());

  useEffect(() => {
    syncServerTime();

    const update = () => {
      setTimeLeft(getChristmasCountdown(getTimezone()));
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  if (timeLeft.isChristmas) {
    return (
      <div className="h-8 px-3 rounded-pill bg-gradient-to-r from-[#cf2438] to-[#9e1626] border border-[#e85667]/50 flex items-center gap-2 text-xs text-white shadow-gift">
        <Star className="w-3.5 h-3.5 text-[#eed08f] fill-[#eed08f]" />
        <span className="font-serif font-medium">¡Feliz Navidad!</span>
      </div>
    );
  }

  if (timeLeft.isPastChristmas) {
    return (
      <div className="h-8 px-3 rounded-pill bg-surface/80 border border-white/10 flex items-center gap-2 text-xs text-secondary backdrop-blur-sm shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-gold" />
        <span>Calendario completado</span>
      </div>
    );
  }

  return (
    <div
      aria-label={`Tiempo restante hasta Navidad: ${timeLeft.days} días, ${timeLeft.hours} horas, ${timeLeft.minutes} minutos`}
      className="h-8 px-3 rounded-pill bg-surface/80 border border-white/15 flex items-center gap-2 text-xs text-secondary/90 backdrop-blur-sm shadow-sm"
    >
      <Clock className="w-3.5 h-3.5 stroke-[1.5] text-[#eed08f]" />
      <span>Navidad en</span>
      <span className="font-mono tnum text-primary font-semibold tracking-tight">
        {timeLeft.days}d {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.minutes).padStart(2, '0')}m {String(timeLeft.seconds).padStart(2, '0')}s
      </span>
    </div>
  );
};

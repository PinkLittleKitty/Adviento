import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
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
      <div className="h-8 px-3 rounded-subtle bg-surfaceRaised border border-borderSubtle flex items-center gap-2 text-xs text-crimson">
        <span className="w-1.5 h-1.5 rounded-full bg-crimson" />
        <span className="font-serif">¡Feliz Navidad!</span>
      </div>
    );
  }

  if (timeLeft.isPastChristmas) {
    return (
      <div className="h-8 px-3 rounded-subtle bg-surface border border-borderSubtle flex items-center gap-2 text-xs text-secondary">
        <span className="w-1.5 h-1.5 rounded-full bg-gold" />
        <span>Calendario completado</span>
      </div>
    );
  }

  return (
    <div
      aria-label={`Tiempo restante hasta Navidad: ${timeLeft.days} días, ${timeLeft.hours} horas, ${timeLeft.minutes} minutos`}
      className="h-8 px-3 rounded-subtle bg-surface border border-borderSubtle flex items-center gap-2 text-xs text-muted"
    >
      <Clock className="w-3.5 h-3.5 stroke-[1.5] text-muted" />
      <span>Navidad en</span>
      <span className="font-mono tnum text-primary font-medium tracking-tight">
        {timeLeft.days}d {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.minutes).padStart(2, '0')}m {String(timeLeft.seconds).padStart(2, '0')}s
      </span>
    </div>
  );
};

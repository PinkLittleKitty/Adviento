import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export const CountdownTimer: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number; isChristmas: boolean }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isChristmas: false,
  });

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const currentYear = now.getFullYear();
      let target = new Date(currentYear, 11, 25, 0, 0, 0);

      if (now.getTime() > target.getTime() + 86400000) {
        target = new Date(currentYear + 1, 11, 25, 0, 0, 0);
      }

      const diff = target.getTime() - now.getTime();

      if (diff <= 0 && diff > -86400000) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isChristmas: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isChristmas: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  if (timeLeft.isChristmas) {
    return (
      <div className="h-8 px-3 rounded-subtle bg-surfaceRaised border border-borderSubtle flex items-center gap-2 text-xs text-crimson">
        <span className="w-1.5 h-1.5 rounded-full bg-crimson" />
        <span>25 de diciembre — Navidad</span>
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

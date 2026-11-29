let serverTimeOffsetMs = 0;
let hasSynced = false;

const STORAGE_KEY_TIMEZONE = 'adviento_timezone_v1';
export const DEFAULT_TIMEZONE = 'America/Argentina/Buenos_Aires'; // UTC-3

export const getTimezone = (): string => {
  return localStorage.getItem(STORAGE_KEY_TIMEZONE) || DEFAULT_TIMEZONE;
};

export const setTimezone = (tz: string) => {
  localStorage.setItem(STORAGE_KEY_TIMEZONE, tz);
};

export const COMMON_TIMEZONES = [
  { value: 'America/Argentina/Buenos_Aires', label: 'Argentina / Buenos Aires (UTC-3)' },
  { value: 'America/Montevideo', label: 'Uruguay / Montevideo (UTC-3)' },
  { value: 'America/Santiago', label: 'Chile / Santiago (UTC-3)' },
  { value: 'America/Sao_Paulo', label: 'Brasil / São Paulo (UTC-3)' },
  { value: 'America/Bogota', label: 'Colombia / Bogotá (UTC-5)' },
  { value: 'America/Lima', label: 'Perú / Lima (UTC-5)' },
  { value: 'America/Mexico_City', label: 'México / Ciudad de México (UTC-6)' },
  { value: 'America/New_York', label: 'Estados Unidos / New York (UTC-5)' },
  { value: 'Europe/Madrid', label: 'España / Madrid (UTC+1)' },
  { value: 'UTC', label: 'Tiempo Universal Coordinado (UTC+0)' },
];

export const syncServerTime = async (): Promise<number> => {
  if (hasSynced) return serverTimeOffsetMs;

  try {
    const startTime = Date.now();
    const res = await fetch(window.location.href, { method: 'HEAD', cache: 'no-store' });
    const dateHeader = res.headers.get('date');
    if (dateHeader) {
      const serverDate = new Date(dateHeader).getTime();
      const endTime = Date.now();
      const roundTrip = (endTime - startTime) / 2;
      serverTimeOffsetMs = serverDate + roundTrip - Date.now();
      hasSynced = true;
      return serverTimeOffsetMs;
    }
  } catch {
    try {
      const res = await fetch('https://worldtimeapi.org/api/timezone/Etc/UTC', { cache: 'no-store' });
      const data = await res.json();
      if (data && data.utc_datetime) {
        const serverDate = new Date(data.utc_datetime).getTime();
        serverTimeOffsetMs = serverDate - Date.now();
        hasSynced = true;
        return serverTimeOffsetMs;
      }
    } catch {
      // Local fallback
    }
  }

  hasSynced = true;
  return serverTimeOffsetMs;
};

/**
 * Returns the current date/time in the configured timezone.
 * Returns numeric components: year, month (0-indexed: 0=Jan, 11=Dec), day (1-31), hours, minutes, seconds.
 */
export interface ZonedTime {
  year: number;
  month: number; // 0-11
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
  rawDate: Date;
}

export const getZonedTime = (tz: string = getTimezone()): ZonedTime => {
  const currentTimestamp = Date.now() + serverTimeOffsetMs;
  const rawDate = new Date(currentTimestamp);

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(rawDate);
  const partMap: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      partMap[part.type] = parseInt(part.value, 10);
    }
  }

  return {
    year: partMap.year || rawDate.getFullYear(),
    month: (partMap.month || rawDate.getMonth() + 1) - 1, // convert to 0-indexed
    day: partMap.day || rawDate.getDate(),
    hours: partMap.hour !== undefined ? partMap.hour : rawDate.getHours(),
    minutes: partMap.minute !== undefined ? partMap.minute : rawDate.getMinutes(),
    seconds: partMap.second !== undefined ? partMap.second : rawDate.getSeconds(),
    rawDate,
  };
};

/**
 * Returns milliseconds remaining until midnight (00:00:00) of Dec 25 in the given timezone.
 */
export const getChristmasCountdown = (tz: string = getTimezone()): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isChristmas: boolean;
  isPastChristmas: boolean;
} => {
  const zoned = getZonedTime(tz);

  // If Dec 25 (00:00:00 to 23:59:59)
  if (zoned.month === 11 && zoned.day === 25) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isChristmas: true, isPastChristmas: false };
  }

  // If Dec 26+ in current year
  if (zoned.month === 11 && zoned.day > 25) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isChristmas: false, isPastChristmas: true };
  }

  // Target: Dec 25 00:00:00 of this year
  // Convert current zoned time to equivalent midnight timestamp delta
  const targetYear = zoned.year;

  // We can measure diff using an ISO string in target timezone
  // or calculate days/hours/minutes/seconds from current zoned components:
  const nowInZonedDaySeconds = zoned.hours * 3600 + zoned.minutes * 60 + zoned.seconds;

  // Calculate day difference to Dec 25
  let daysDiff = 0;
  if (zoned.month === 11 && zoned.day < 25) {
    daysDiff = 25 - zoned.day - 1; // full days between today and the 25th
  } else {
    // Before December: days left in current month + intervening months until Dec 25
    const nowDay = new Date(Date.UTC(targetYear, zoned.month, zoned.day));
    const targetDay = new Date(Date.UTC(targetYear, 11, 25));
    const totalDays = Math.round((targetDay.getTime() - nowDay.getTime()) / 86400000);
    daysDiff = Math.max(0, totalDays - 1);
  }

  const secondsRemainingToday = 86400 - nowInZonedDaySeconds;
  const totalSecondsRemaining = daysDiff * 86400 + secondsRemainingToday;

  const days = Math.floor(totalSecondsRemaining / 86400);
  const hours = Math.floor((totalSecondsRemaining % 86400) / 3600);
  const minutes = Math.floor((totalSecondsRemaining % 3600) / 60);
  const seconds = totalSecondsRemaining % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isChristmas: false,
    isPastChristmas: false,
  };
};

import { useEffect, useMemo, useState } from 'react';
import { useLocation } from '../context/LocationContext';
import { nextPrayer, prayerTimesForDate } from '../utils/prayer';

export const usePrayerTimes = () => {
  const { location } = useLocation();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  return useMemo(() => {
    if (!location) return null;
    const times = prayerTimesForDate(location, now);
    const next = nextPrayer(location, now);
    return {
      ...times,
      next: next.id,
      nextName: next.name,
      timeForNext: next.time,
      location,
    };
  }, [location, now]);
};

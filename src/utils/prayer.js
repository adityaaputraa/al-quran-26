import {
  CalculationParameters,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  Rounding,
  SunnahTimes,
} from 'adhan';

export const PRAYER_LABELS = {
  fajr: 'Subuh',
  sunrise: 'Terbit',
  dhuhr: 'Dzuhur',
  asr: 'Ashar',
  maghrib: 'Maghrib',
  isha: 'Isya',
};

const KAABA = { latitude: 21.4225, longitude: 39.8262 };

function kemenagParameters() {
  // Kriteria Kemenag RI: Subuh matahari 20° di bawah ufuk, Isya 18°,
  // Ashar Syafi'i, ihtiyath +2 menit (Dzuhur +3, Terbit -2 sebagai batas akhir Subuh).
  const params = new CalculationParameters(null, 20, 18);
  params.madhab = Madhab.Shafi;
  params.adjustments = { fajr: 2, sunrise: -2, dhuhr: 3, asr: 2, maghrib: 2, isha: 2 };
  params.rounding = Rounding.None;
  return params;
}

function roundMinute(date, up) {
  const result = new Date(date);
  const hasSeconds = result.getSeconds() > 0 || result.getMilliseconds() > 0;
  result.setSeconds(0, 0);
  if (up && hasSeconds) result.setMinutes(result.getMinutes() + 1);
  return result;
}

export function prayerTimesForDate(location, date) {
  const coords = new Coordinates(location.latitude, location.longitude);
  const raw = new PrayerTimes(coords, date, kemenagParameters());
  const sunnah = new SunnahTimes(raw);
  const fajr = roundMinute(raw.fajr, true);
  return {
    fajr,
    sunrise: roundMinute(raw.sunrise, false),
    dhuhr: roundMinute(raw.dhuhr, true),
    asr: roundMinute(raw.asr, true),
    maghrib: roundMinute(raw.maghrib, true),
    isha: roundMinute(raw.isha, true),
    imsak: new Date(fajr.getTime() - 10 * 60 * 1000),
    lastThird: sunnah.lastThirdOfTheNight,
  };
}

export function nextPrayer(location, now = new Date()) {
  const candidates = [];
  for (let offset = 0; offset <= 1; offset += 1) {
    const date = new Date(now);
    date.setDate(date.getDate() + offset);
    const times = prayerTimesForDate(location, date);
    for (const id of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      candidates.push({ id, name: PRAYER_LABELS[id], time: times[id] });
    }
  }
  return candidates.find((item) => item.time > now) || candidates[candidates.length - 1];
}

export function formatTime(date, timeZone) {
  if (!date) return '--:--';
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone,
  }).format(date).replace('.', ':');
}

export function qiblaForLocation(location) {
  const coords = new Coordinates(location.latitude, location.longitude);
  const bearing = Qibla(coords);
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(KAABA.latitude - location.latitude);
  const dLng = toRad(KAABA.longitude - location.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(location.latitude)) * Math.cos(toRad(KAABA.latitude)) * Math.sin(dLng / 2) ** 2;
  const distanceKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return { bearing, distanceKm };
}

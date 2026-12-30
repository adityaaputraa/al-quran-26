const KEY = 'mega-islam-reading-v1';
export const TOTAL_AYAT = 6236;

const empty = { bookmarks: [], lastRead: null, readAyat: [], readingDays: [], khatamDays: 30, khatamStart: null };

export function readStore() {
  try {
    return { ...empty, ...JSON.parse(window.localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...empty };
  }
}

function writeStore(store) {
  try { window.localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* sesi saja */ }
  return store;
}

function today() {
  return new Intl.DateTimeFormat('en-CA').format(new Date());
}

export function markRead(surah, ayat, namaLatin) {
  const store = readStore();
  const id = `${surah}:${ayat}`;
  store.lastRead = { surah, ayat, namaLatin: namaLatin || '', at: Date.now() };
  if (!store.readAyat.includes(id)) store.readAyat = [...store.readAyat, id];
  const day = today();
  if (!store.readingDays.includes(day)) store.readingDays = [...store.readingDays, day].sort();
  if (!store.khatamStart) store.khatamStart = day;
  return writeStore(store);
}

export function toggleBookmark(surah, ayat, namaLatin) {
  const store = readStore();
  const exists = store.bookmarks.some((b) => b.surah === surah && b.ayat === ayat);
  store.bookmarks = exists
    ? store.bookmarks.filter((b) => !(b.surah === surah && b.ayat === ayat))
    : [...store.bookmarks, { surah, ayat, namaLatin: namaLatin || '', at: Date.now() }]
        .sort((a, b) => a.surah - b.surah || a.ayat - b.ayat);
  return writeStore(store);
}

export function setKhatamDays(days) {
  const store = readStore();
  store.khatamDays = days;
  if (!store.khatamStart) store.khatamStart = today();
  return writeStore(store);
}

export function currentStreak(readingDays) {
  const days = new Set(readingDays);
  let streak = 0;
  const cursor = new Date();
  // Streak tidak putus hanya karena hari ini belum membaca.
  if (!days.has(new Intl.DateTimeFormat('en-CA').format(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(new Intl.DateTimeFormat('en-CA').format(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function khatamProgress(store) {
  const read = store.readAyat.length;
  const percent = Math.min(100, Math.round((read / TOTAL_AYAT) * 1000) / 10);
  const dailyTarget = Math.ceil(TOTAL_AYAT / store.khatamDays);
  return { read, percent, dailyTarget };
}

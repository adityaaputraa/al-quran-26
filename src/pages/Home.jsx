import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Heart } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import { dailyHadiths, dailyVerses } from '../data/dailyContent';
import { usePrayerTimes } from '../hooks/usePrayerTimes';
import { getFormattedDate, getGreeting, getHijriDate } from '../utils/dateUtils';
import { formatTime } from '../utils/prayer';
import { handleLinkClick } from '../lib/router';
import { readStore, currentStreak, khatamProgress, setKhatamDays } from '../lib/readingStore';

const HABIT_KEY = 'mega-islam-habits-v1';
const HABITS = [
  ['subuh', 'Subuh'],
  ['dzuhur', 'Dzuhur'],
  ['ashar', 'Ashar'],
  ['maghrib', 'Maghrib'],
  ['isya', 'Isya'],
  ['quran', "Membaca Al-Qur'an"],
];

function todayKey() {
  return new Intl.DateTimeFormat('en-CA').format(new Date());
}

function readHabits() {
  try {
    const all = JSON.parse(window.localStorage.getItem(HABIT_KEY) || '{}');
    return all[todayKey()] || {};
  } catch {
    return {};
  }
}

const Home = () => {
  const prayerData = usePrayerTimes();
  const [habits, setHabits] = useState(readHabits);
  const [countdown, setCountdown] = useState('--:--:--');
  const [reading, setReading] = useState(readStore);
  const day = new Date().getDate();
  const verse = dailyVerses[day % dailyVerses.length];
  const hadith = dailyHadiths[day % dailyHadiths.length];
  const doneCount = useMemo(
    () => HABITS.filter(([id]) => habits[id]).length,
    [habits],
  );

  useEffect(() => {
    const update = () => {
      if (!prayerData?.timeForNext) {
        setCountdown('--:--:--');
        return;
      }
      const diff = Math.max(0, Math.floor((prayerData.timeForNext - new Date()) / 1000));
      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;
      setCountdown(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
      );
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [prayerData]);

  const toggleHabit = (id) => {
    setHabits((previous) => {
      const next = { ...previous, [id]: !previous[id] };
      try {
        const all = JSON.parse(window.localStorage.getItem(HABIT_KEY) || '{}');
        all[todayKey()] = next;
        window.localStorage.setItem(HABIT_KEY, JSON.stringify(all));
      } catch {
        // Checklist tetap bekerja selama sesi ini.
      }
      return next;
    });
  };

  return (
    <div className="space-y-8 pb-12">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Assalamualaikum!</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {getGreeting()}, semoga hari Anda penuh berkah.
          </p>
        </div>
        <div className="md:text-right">
          <p className="text-gold font-bold text-lg">{getHijriDate()}</p>
          <p className="text-sm text-gray-500">{getFormattedDate()}</p>
          <p className="text-xs text-gray-400">Tanggal Hijriah hisab Ummul Qura; awal bulan resmi mengikuti isbat pemerintah.</p>
        </div>
      </section>

      {!prayerData && <LocationPicker />}

      <section className="bg-gradient-to-br from-[#0D7377] to-[#0A0F1E] p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left">
            <p className="text-gold font-medium uppercase tracking-widest text-sm">Shalat Berikutnya</p>
            <h3 className="text-5xl font-bold mt-2">{prayerData?.nextName || 'Pilih lokasi'}</h3>
            <p className="text-2xl mt-2 opacity-80">
              {prayerData
                ? `${formatTime(prayerData.timeForNext, prayerData.location.timeZone)} · ${prayerData.location.name}`
                : 'Jadwal dihitung dari lokasi Anda'}
            </p>
          </div>
          <div className="w-40 h-40 rounded-full border-4 border-gold/30 flex items-center justify-center">
            <div className="text-center">
              <Clock size={32} className="mx-auto text-gold mb-1" />
              <p className="text-xs opacity-70">Sisa Waktu</p>
              <p className="text-xl font-mono font-bold">{countdown}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-gray-100 dark:border-white/10 space-y-4" aria-label="Bacaan dan target khatam">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h4 className="font-bold flex items-center gap-2"><BookOpen size={18} className="text-gold" /> Bacaan Anda</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {reading.lastRead
                ? `Terakhir dibaca ${reading.lastRead.namaLatin || `Surah ${reading.lastRead.surah}`} ayat ${reading.lastRead.ayat} · `
                : 'Belum ada bacaan tercatat · '}
              {currentStreak(reading.readingDays)} hari beruntun · {reading.bookmarks.length} bookmark
            </p>
          </div>
          {reading.lastRead && (
            <a
              href={`/quran/${reading.lastRead.surah}/${reading.lastRead.ayat}`}
              onClick={(e) => handleLinkClick(e, `/quran/${reading.lastRead.surah}/${reading.lastRead.ayat}`)}
              className="inline-flex min-h-11 items-center px-5 rounded-xl bg-gold text-white font-bold"
            >
              Lanjutkan
            </a>
          )}
        </div>
        <div>
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span>Target khatam {reading.khatamDays} hari · {khatamProgress(reading).read} ayat tercatat ({khatamProgress(reading).percent}%)</span>
            <span>Sekitar {khatamProgress(reading).dailyTarget} ayat per hari</span>
          </div>
          <div className="h-3 mt-2 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={khatamProgress(reading).percent} aria-valuemin="0" aria-valuemax="100" aria-label="Kemajuan khatam">
            <div className="h-full bg-gold" style={{ width: `${khatamProgress(reading).percent}%` }} />
          </div>
          <label className="mt-3 flex items-center gap-3 text-sm">
            Durasi target
            <select
              value={reading.khatamDays}
              onChange={(e) => setReading(setKhatamDays(Number(e.target.value)))}
              className="min-h-11 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3"
            >
              <option value={30}>30 hari</option>
              <option value={60}>60 hari</option>
              <option value={90}>90 hari</option>
            </select>
          </label>
          <p className="text-xs text-gray-400 mt-2">Kemajuan dihitung dari ayat yang Anda buka di aplikasi ini dan hanya tersimpan di perangkat.</p>
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-gray-100 dark:border-white/10">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold flex items-center gap-2">
                <BookOpen size={18} className="text-gold" /> Ayat Pilihan
              </h4>
              <span className="text-xs text-gray-500">{verse.ref}</span>
            </div>
            <p className="text-2xl font-amiri text-right leading-loose mb-4" dir="rtl">{verse.text}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 italic">&quot;{verse.translation}&quot;</p>
          </div>
          <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-gray-100 dark:border-white/10">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold flex items-center gap-2">
                <Heart size={18} className="text-gold" /> Hadits Pilihan
              </h4>
              <span className="text-xs text-gray-500">{hadith.ref}</span>
            </div>
            <p className="text-xl font-amiri text-right leading-loose mb-4" dir="rtl">{hadith.text}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 italic">&quot;{hadith.translation}&quot;</p>
          </div>
        </div>

        <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-gray-100 dark:border-white/10">
          <h4 className="font-bold mb-2 flex items-center gap-2">
            <CheckCircle2 size={18} className="text-gold" /> Checklist Ibadah Hari Ini
          </h4>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            {doneCount} dari {HABITS.length} ditandai. Data hanya tersimpan di perangkat ini.
          </p>
          <div className="space-y-4">
            {HABITS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => toggleHabit(id)}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                <span className="font-medium">{label}</span>
                <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${habits[id] ? 'bg-gold border-gold' : 'border-gray-300 dark:border-gray-600'}`}>
                  {habits[id] && <CheckCircle2 size={14} className="text-white" />}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

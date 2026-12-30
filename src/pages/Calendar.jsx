import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { hijriMonthDays, hijriMonthLabel, hijriParts, upcomingHijriEvents } from '../utils/hijri';

const Calendar = () => {
  const [anchor, setAnchor] = useState(() => new Date());
  const days = useMemo(() => hijriMonthDays(anchor), [anchor]);
  const events = useMemo(() => upcomingHijriEvents(new Date(), 4), []);
  const today = hijriParts(new Date());
  const firstWeekday = days[0]?.date.getDay() || 0;

  const moveMonth = (direction) => {
    setAnchor((previous) => {
      const next = new Date(previous);
      next.setDate(next.getDate() + direction * 29);
      return next;
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold">Kalender Hijriah</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Hisab Ummul Qura dari perangkat. Awal bulan resmi di Indonesia mengikuti rukyat dan sidang isbat pemerintah, dapat berbeda satu hari.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white dark:bg-white/5 p-2 rounded-xl border border-gray-100 dark:border-white/10">
          <button type="button" aria-label="Bulan sebelumnya" onClick={() => moveMonth(-1)} className="p-1 hover:text-gold"><ChevronLeft size={20} /></button>
          <span className="font-bold text-sm px-4">{hijriMonthLabel(anchor)}</span>
          <button type="button" aria-label="Bulan berikutnya" onClick={() => moveMonth(1)} className="p-1 hover:text-gold"><ChevronRight size={20} /></button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-gray-100 dark:border-white/10">
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day) => (
              <div key={day} className="text-center text-xs font-bold text-gray-400 py-2">{day}</div>
            ))}
            {Array.from({ length: firstWeekday }).map((_, index) => <div key={`empty-${index}`} />)}
            {days.map(({ date, hijriDay }) => {
              const parts = hijriParts(date);
              const isToday = parts.day === today.day && parts.month === today.month && parts.year === today.year;
              return (
                <div key={date.toISOString()} className={`aspect-square flex flex-col items-center justify-center rounded-2xl border ${isToday ? 'bg-gold/10 border-gold text-gold font-bold' : 'border-transparent'}`}>
                  <span className="text-sm">{hijriDay}</span>
                  <span className="text-[10px] opacity-50">
                    {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(date)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-gray-100 dark:border-white/10">
          <h3 className="font-bold mb-6 flex items-center gap-2"><Star size={18} className="text-gold" /> Hari Penting Berikutnya</h3>
          <div className="space-y-4">
            {events.map((event) => (
              <div key={`${event.title}-${event.date.toISOString()}`} className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl">
                <p className="font-bold text-sm">{event.title}</p>
                <p className="text-xs text-gray-500">
                  {new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(event.date)}
                </p>
                <p className="text-xs font-bold text-gold mt-1">
                  {event.daysFromNow === 0 ? 'Hari ini' : `${event.daysFromNow} hari lagi`} · perkiraan hisab
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calendar;

import { Info, MapPin } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import { useLocation } from '../context/LocationContext';
import { usePrayerTimes } from '../hooks/usePrayerTimes';
import { formatTime } from '../utils/prayer';

const PrayerCard = ({ name, time, timeZone, isNext }) => (
  <div className={`p-6 rounded-3xl border transition-all ${
    isNext
      ? 'bg-gold text-white shadow-lg border-gold scale-105 z-10'
      : 'bg-white dark:bg-white/5 border-gray-100 dark:border-white/10'
  }`}>
    <h4 className="font-bold text-lg mb-4">{name}</h4>
    <p className="text-3xl font-bold">{formatTime(time, timeZone)}</p>
    {isNext && <p className="text-xs mt-2 font-medium opacity-90 uppercase tracking-widest">Berikutnya</p>}
  </div>
);

const Prayer = () => {
  const { location } = useLocation();
  const prayerData = usePrayerTimes();
  const prayers = [
    { id: 'fajr', name: 'Subuh', time: prayerData?.fajr },
    { id: 'dhuhr', name: 'Dzuhur', time: prayerData?.dhuhr },
    { id: 'asr', name: 'Ashar', time: prayerData?.asr },
    { id: 'maghrib', name: 'Maghrib', time: prayerData?.maghrib },
    { id: 'isha', name: 'Isya', time: prayerData?.isha },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold">Waktu Shalat</h2>
        <p className="text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
          <MapPin size={14} />
          {location
            ? `${location.name} · Metode Kemenag RI (Subuh 20°, Isya 18°, ihtiyath)`
            : 'Lokasi belum dipilih'}
        </p>
      </div>

      <LocationPicker />

      {location && prayerData ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 py-4">
            {prayers.map((prayer) => (
              <PrayerCard
                key={prayer.id}
                name={prayer.name}
                time={prayer.time}
                timeZone={location.timeZone}
                isNext={prayerData.next === prayer.id}
              />
            ))}
          </div>
          <div className="bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-gray-100 dark:border-white/10">
            <h4 className="font-bold mb-6 flex items-center gap-2">
              <Info size={18} className="text-gold" /> Waktu Lainnya
            </h4>
            <div className="space-y-4">
              {[
                ['Imsak (10 menit sebelum Subuh)', prayerData.imsak],
                ['Terbit', prayerData.sunrise],
                ['Sepertiga Malam Terakhir', prayerData.lastThird],
              ].map(([label, time]) => (
                <div key={label} className="flex justify-between items-center p-4 rounded-2xl bg-gray-50 dark:bg-white/5">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-bold">{formatTime(time, location.timeZone)}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-6 leading-relaxed">
              Dihitung di perangkat dengan kriteria Kemenag RI. Hasil dapat berbeda 1–2 menit
              dari jadwal masjid setempat karena titik acuan dan ketinggian tempat.
            </p>
          </div>
        </>
      ) : (
        <p className="text-gray-500 dark:text-gray-400">
          Jadwal belum ditampilkan karena lokasi belum dipilih. Aplikasi tidak memakai kota lain
          seolah-olah itu lokasi Anda.
        </p>
      )}
    </div>
  );
};

export default Prayer;

import { MapPin, Navigation } from 'lucide-react';
import { CITIES } from '../data/cities';
import { useLocation } from '../context/LocationContext';

export default function LocationPicker({ compact = false }) {
  const { location, status, error, requestLocation, chooseCity } = useLocation();

  return (
    <div className="bg-white dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-white/10 space-y-4">
      <div className="flex items-start gap-3">
        <MapPin className="text-gold shrink-0 mt-1" size={22} />
        <div>
          <h3 className="font-bold text-lg">
            {location ? `Lokasi: ${location.name}` : 'Pilih lokasi Anda'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            Waktu shalat dan arah kiblat dihitung di perangkat dari koordinat ini.
            Koordinat tidak dikirim ke server mana pun dan hanya disimpan di perangkat ini.
          </p>
          {location?.source === 'city' && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {location.province} · titik acuan pusat kota
            </p>
          )}
          {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
        </div>
      </div>
      <div className={`grid gap-3 ${compact ? '' : 'md:grid-cols-2'}`}>
        <button
          type="button"
          onClick={requestLocation}
          disabled={status === 'loading'}
          className="px-5 py-3 bg-[#0D7377] text-white rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Navigation size={18} />
          {status === 'loading' ? 'Mencari lokasi…' : 'Gunakan lokasi perangkat'}
        </button>
        <label className="block">
          <span className="sr-only">Pilih kota manual</span>
          <select
            aria-label="Pilih kota manual"
            value={location?.source === 'city' ? location.name : ''}
            onChange={(event) => {
              const city = CITIES.find((item) => item.name === event.target.value);
              if (city) chooseCity(city);
            }}
            className="w-full px-5 py-3 rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#0A0F1E] font-bold"
          >
            <option value="">Pilih kota manual…</option>
            {CITIES.map((city) => (
              <option key={city.name} value={city.name}>
                {city.name}, {city.province}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

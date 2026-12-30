import { Globe, MapPin, Moon, Shield, Trash2 } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import { useLocation } from '../context/LocationContext';
import { useTheme } from '../context/ThemeContext';

const Settings = () => {
  const { location, clearLocation } = useLocation();
  const { isDark, toggleTheme } = useTheme();
  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold">Pengaturan</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Mega Islam tidak memakai akun. Pengaturan tersimpan di perangkat ini.</p>
      </div>
      <LocationPicker compact />
      <div className="bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-gray-100 dark:border-white/10 space-y-4">
        <button type="button" onClick={toggleTheme} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-white/5 rounded-2xl">
          <span className="flex items-center gap-3 font-medium"><Moon size={18} className="text-gold" /> Mode gelap</span>
          <span className="text-sm text-gray-500">{isDark ? 'Aktif' : 'Nonaktif'}</span>
        </button>
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-white/5 rounded-2xl">
          <span className="flex items-center gap-3 font-medium"><Globe size={18} className="text-gold" /> Bahasa</span>
          <span className="text-sm text-gray-500">Indonesia</span>
        </div>
        <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-white/5 rounded-2xl">
          <Shield size={18} className="text-gold mt-1 shrink-0" />
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            Privasi: tanpa akun, tanpa iklan, dan koordinat lokasi hanya dipakai di perangkat untuk menghitung waktu shalat dan kiblat.
          </p>
        </div>
        {location && (
          <button type="button" onClick={clearLocation} className="w-full py-4 bg-red-500/10 text-red-500 rounded-2xl font-bold flex items-center justify-center gap-2">
            <Trash2 size={18} /> Hapus lokasi tersimpan ({location.name})
          </button>
        )}
        <p className="text-sm text-gray-500 flex items-center gap-2"><MapPin size={16} /> Notifikasi adzan dan ukuran font Arab belum tersedia, jadi tidak ditampilkan seolah-olah aktif.</p>
      </div>
    </div>
  );
};

export default Settings;

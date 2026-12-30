import { useEffect, useMemo, useState } from 'react';
import { Compass, Globe, Navigation2 } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import { useLocation } from '../context/LocationContext';
import { qiblaForLocation } from '../utils/prayer';

const Qibla = () => {
  const { location } = useLocation();
  const [heading, setHeading] = useState(null);
  const [compassStatus, setCompassStatus] = useState('idle');
  const qibla = useMemo(() => (location ? qiblaForLocation(location) : null), [location]);
  const needsIosPermission =
    typeof window !== 'undefined' &&
    typeof window.DeviceOrientationEvent?.requestPermission === 'function';

  useEffect(() => {
    if (needsIosPermission && compassStatus !== 'granted') return undefined;
    const handleOrientation = (event) => {
      const value =
        typeof event.webkitCompassHeading === 'number'
          ? event.webkitCompassHeading
          : typeof event.alpha === 'number'
            ? 360 - event.alpha
            : null;
      if (value !== null && Number.isFinite(value)) {
        setHeading((value + 360) % 360);
        setCompassStatus('active');
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [compassStatus, needsIosPermission]);

  const requestCompass = async () => {
    try {
      const result = await window.DeviceOrientationEvent.requestPermission();
      setCompassStatus(result === 'granted' ? 'granted' : 'denied');
    } catch {
      setCompassStatus('denied');
    }
  };

  return (
    <div className="flex flex-col items-center space-y-10 py-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold">Arah Kiblat</h2>
        <p className="text-gray-500 mt-2">
          {location
            ? `Dihitung dari ${location.name}. Pegang ponsel sejajar dengan lantai.`
            : 'Pilih lokasi dulu agar arah kiblat dihitung dari tempat Anda.'}
        </p>
      </div>

      <div className="w-full max-w-2xl"><LocationPicker /></div>

      {location && qibla && (
        <>
          <div className="relative w-80 h-80 flex items-center justify-center">
            <div className="absolute inset-0 border-4 border-gray-100 dark:border-white/10 rounded-full" />
            <div
              className="absolute inset-4 rounded-full transition-transform duration-100 ease-out"
              style={{ transform: `rotate(${heading === null ? 0 : -heading}deg)` }}
            >
              <span className="absolute top-2 left-1/2 -translate-x-1/2 font-bold text-red-500">U</span>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 font-bold">S</span>
              <span className="absolute right-2 top-1/2 -translate-y-1/2 font-bold">T</span>
              <span className="absolute left-2 top-1/2 -translate-y-1/2 font-bold">B</span>
              <div
                className="absolute top-1/2 left-1/2"
                style={{ transform: `translate(-50%, -50%) rotate(${qibla.bearing}deg) translateY(-120px)` }}
              >
                <Navigation2 className="text-gold fill-gold" size={32} />
                <div className="bg-black text-white text-[10px] px-2 py-1 rounded absolute -top-8 left-1/2 -translate-x-1/2 font-bold whitespace-nowrap">
                  KABAH ({qibla.bearing.toFixed(1)}°)
                </div>
              </div>
            </div>
            <div className="w-4 h-4 bg-gold rounded-full z-10 shadow-lg border-2 border-white" />
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <div className="w-1 h-8 bg-gold rounded-full" />
            </div>
          </div>

          {needsIosPermission && compassStatus !== 'active' && (
            <button
              type="button"
              onClick={requestCompass}
              className="px-6 py-3 bg-[#0D7377] text-white rounded-2xl font-bold"
            >
              Izinkan Kompas
            </button>
          )}
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-md leading-relaxed">
            {heading === null
              ? `Kompas perangkat belum aktif. Gunakan arah ${qibla.bearing.toFixed(2)}° dari utara sejati sebagai petunjuk manual.`
              : `Kompas aktif. Putar perangkat sampai penanda Ka'bah sejajar penanda atas.`}
          </p>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="bg-white dark:bg-white/5 p-6 rounded-3xl border border-gray-100 dark:border-white/10 text-center">
              <Globe className="mx-auto text-gold mb-2" size={24} />
              <p className="text-xs text-gray-500 uppercase font-bold tracking-widest">Jarak</p>
              <p className="text-xl font-bold">
                {Math.round(qibla.distanceKm).toLocaleString('id-ID')} km
              </p>
            </div>
            <div className="bg-white dark:bg-white/5 p-6 rounded-3xl border border-gray-100 dark:border-white/10 text-center">
              <Compass className="mx-auto text-gold mb-2" size={24} />
              <p className="text-xs text-gray-500 uppercase font-bold tracking-widest">Arah</p>
              <p className="text-xl font-bold">{qibla.bearing.toFixed(2)}°</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Qibla;

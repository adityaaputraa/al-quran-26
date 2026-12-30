import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'mega-islam-location-v1';
const LocationContext = createContext(null);

function readStoredLocation() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (
      typeof value?.latitude !== 'number' ||
      typeof value?.longitude !== 'number' ||
      typeof value?.name !== 'string'
    ) return null;
    return value;
  } catch {
    return null;
  }
}

export function LocationProvider({ children }) {
  const [location, setLocationState] = useState(readStoredLocation);
  const [status, setStatus] = useState(location ? 'ready' : 'unset');
  const [error, setError] = useState('');

  const saveLocation = useCallback((next) => {
    setLocationState(next);
    setStatus('ready');
    setError('');
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Pilihan tetap berlaku selama sesi ini bila penyimpanan lokal tidak tersedia.
    }
  }, []);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus('denied');
      setError('Perangkat ini tidak menyediakan lokasi. Silakan pilih kota manual.');
      return;
    }
    setStatus('loading');
    setError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        saveLocation({
          source: 'gps',
          name: 'Lokasi perangkat',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta',
        });
      },
      () => {
        setStatus('denied');
        setError('Izin lokasi ditolak atau lokasi gagal didapat. Silakan pilih kota manual di bawah ini.');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }, [saveLocation]);

  const chooseCity = useCallback((city) => {
    saveLocation({ source: 'city', ...city });
  }, [saveLocation]);

  const clearLocation = useCallback(() => {
    setLocationState(null);
    setStatus('unset');
    setError('');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan; state sesi sudah dibersihkan.
    }
  }, []);

  const value = useMemo(
    () => ({ location, status, error, requestLocation, chooseCity, clearLocation }),
    [location, status, error, requestLocation, chooseCity, clearLocation],
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useLocation harus dipakai di dalam LocationProvider');
  return context;
}

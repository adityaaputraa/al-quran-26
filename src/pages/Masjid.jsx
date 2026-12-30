import { ExternalLink, MapPin } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import { useLocation } from '../context/LocationContext';

const Masjid = () => {
  const { location } = useLocation();
  const query = location?.source === 'gps'
    ? `masjid terdekat @${location.latitude},${location.longitude}`
    : location
      ? `masjid di ${location.name}`
      : 'masjid terdekat';
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(query)}`;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold">Masjid Terdekat</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
          Mega Islam belum memiliki data masjid sendiri yang terverifikasi, jadi aplikasi ini
          tidak menampilkan nama, jarak, rating, atau status buka karangan. Gunakan peta untuk
          melihat masjid di sekitar lokasi Anda.
        </p>
      </div>
      <LocationPicker />
      <a
        href={mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex px-6 py-3 bg-[#0D7377] text-white rounded-2xl font-bold items-center gap-2"
      >
        <MapPin size={18} /> Cari masjid di Google Maps <ExternalLink size={16} />
      </a>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Hasil, jarak, dan rating pada tautan tersebut berasal dari Google Maps, bukan dari Mega Islam.
      </p>
    </div>
  );
};

export default Masjid;

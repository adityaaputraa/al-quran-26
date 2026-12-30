import { useState, useEffect, useRef } from 'react';
import { Search, Play, Pause, Bookmark, BookmarkCheck, ChevronRight, RefreshCw, WifiOff, Share2 } from 'lucide-react';
import { handleLinkClick } from '../lib/router';
import { readStore, markRead, toggleBookmark } from '../lib/readingStore';

// Cache sederhana per sesi agar daftar/detail surah tidak diunduh berulang.
const surahListCache = { data: null };
const surahDetailCache = new Map();

async function fetchJson(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Server merespons ${res.status}`);
    const json = await res.json();
    if (!json || json.data == null) throw new Error('Data tidak ditemukan');
    return json.data;
  } finally {
    clearTimeout(timer);
  }
}

const FetchError = ({ message, onRetry }) => (
  <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-3xl p-10 text-center space-y-4" role="alert">
    <WifiOff className="mx-auto text-gold" size={40} />
    <h3 className="text-xl font-bold">Gagal memuat data Al-Qur&apos;an</h3>
    <p className="text-gray-500 max-w-md mx-auto">
      {message} Periksa koneksi internet Anda, lalu coba lagi. Data bersumber dari equran.id.
    </p>
    <button onClick={onRetry} className="inline-flex items-center gap-2 px-6 py-3 bg-gold text-white rounded-xl font-bold">
      <RefreshCw size={18} /> Coba Lagi
    </button>
  </div>
);

const Quran = ({ surahId, ayat }) => {
  const [surahs, setSurahs] = useState(surahListCache.data ?? []);
  const [loading, setLoading] = useState(!surahListCache.data);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [store, setStore] = useState(readStore);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => { setStore(readStore()); }, [surahId]);

  useEffect(() => {
    if (surahListCache.data) return undefined;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchJson('https://equran.id/api/v2/surat')
      .then(data => {
        surahListCache.data = data;
        if (!cancelled) {
          setSurahs(data);
          setLoading(false);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.name === 'AbortError' ? 'Koneksi terlalu lama merespons.' : 'Server data sedang tidak dapat dijangkau.');
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [reloadKey]);

  const filteredSurahs = surahs.filter(s =>
    s.namaLatin.toLowerCase().includes(search.toLowerCase()) ||
    s.arti.toLowerCase().includes(search.toLowerCase())
  );

  if (surahId) {
    return <SurahView surahId={surahId} ayat={ayat} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold">Al-Qur&apos;an</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="search"
            aria-label="Cari surah"
            placeholder="Cari Surah..."
            className="pl-10 pr-4 py-2 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-gold outline-none w-full md:w-64"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {(store.lastRead || store.bookmarks.length > 0) && (
        <section className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-3xl p-6 space-y-4" aria-label="Bacaan Anda">
          {store.lastRead && (
            <a href={`/quran/${store.lastRead.surah}/${store.lastRead.ayat}`} onClick={(e) => handleLinkClick(e, `/quran/${store.lastRead.surah}/${store.lastRead.ayat}`)} className="flex items-center justify-between gap-4 min-h-11">
              <span><span className="block text-xs uppercase tracking-wider text-gray-500">Terakhir dibaca</span>
              <strong>{store.lastRead.namaLatin || `Surah ${store.lastRead.surah}`} ayat {store.lastRead.ayat}</strong></span>
              <ChevronRight className="text-gold" />
            </a>
          )}
          {store.bookmarks.length > 0 && (
            <div>
              <h3 className="font-bold mb-2">Bookmark ({store.bookmarks.length})</h3>
              <ul className="flex flex-wrap gap-2">
                {store.bookmarks.map((b) => (
                  <li key={`${b.surah}:${b.ayat}`}>
                    <a href={`/quran/${b.surah}/${b.ayat}`} onClick={(e) => handleLinkClick(e, `/quran/${b.surah}/${b.ayat}`)} className="inline-flex min-h-11 items-center px-4 rounded-full bg-gold/10 text-gold font-medium">
                      {b.namaLatin || b.surah} : {b.ayat}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 dark:bg-white/5 rounded-2xl shimmer"></div>
          ))}
        </div>
      ) : error ? (
        <FetchError message={error} onRetry={() => setReloadKey(k => k + 1)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSurahs.map((surah) => (
            <a
              key={surah.nomor}
              href={`/quran/${surah.nomor}`}
              onClick={(e) => handleLinkClick(e, `/quran/${surah.nomor}`)}
              className="flex items-center justify-between p-4 bg-white dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 hover:border-gold dark:hover:border-gold transition-all text-left"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gold/10 text-gold rounded-lg flex items-center justify-center font-bold text-sm">
                  {surah.nomor}
                </div>
                <div>
                  <h4 className="font-bold">{surah.namaLatin}</h4>
                  <p className="text-xs text-gray-500">{surah.arti} • {surah.jumlahAyat} Ayat</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-amiri text-lg text-gold">{surah.nama}</p>
                <p className="text-[10px] text-gray-400 uppercase tracking-tighter">{surah.tempatTurun}</p>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

const SurahView = ({ surahId, ayat }) => {
  const [data, setData] = useState(() => surahDetailCache.get(surahId) ?? null);
  const [loading, setLoading] = useState(() => !surahDetailCache.has(surahId));
  const [error, setError] = useState(null);
  const [audioError, setAudioError] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const audioRef = useRef(null);
  const [store, setStore] = useState(readStore);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    if (surahDetailCache.has(surahId)) return undefined;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchJson(`https://equran.id/api/v2/surat/${surahId}`)
      .then(detail => {
        surahDetailCache.set(surahId, detail);
        if (!cancelled) {
          setData(detail);
          setLoading(false);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.name === 'AbortError' ? 'Koneksi terlalu lama merespons.' : 'Server data sedang tidak dapat dijangkau.');
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [surahId, reloadKey]);

  useEffect(() => {
    if (!data) return;
    setStore(markRead(surahId, ayat || 1, data.namaLatin));
    if (ayat) {
      document.getElementById(`ayat-${ayat}`)?.scrollIntoView({ block: 'start' });
    }
    document.title = `${data.namaLatin} - Mega Islam`;
    return () => { document.title = 'Mega Islam - Pendamping Ibadah Digital'; };
  }, [data, surahId, ayat]);

  useEffect(() => () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
  }, []);

  const toggleAudio = async () => {
    if (!audioRef.current) return;
    setAudioError(null);
    try {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        await audioRef.current.play();
        setPlaying(true);
      }
    } catch {
      setPlaying(false);
      setAudioError('Audio tidak dapat diputar. Periksa koneksi internet Anda, lalu coba lagi.');
    }
  };

  return (
    <div className="space-y-8">
      <a href="/quran" onClick={(e) => handleLinkClick(e, '/quran')} className="text-gold flex items-center gap-2 font-medium min-h-11">
        <ChevronRight size={20} className="rotate-180" /> Kembali ke Daftar
      </a>

      {loading ? (
        <div className="space-y-8">
          <div className="h-40 bg-gray-100 dark:bg-white/5 rounded-3xl shimmer"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-100 dark:bg-white/5 rounded-2xl shimmer"></div>
          ))}
        </div>
      ) : error ? (
        <FetchError message={error} onRetry={() => setReloadKey(k => k + 1)} />
      ) : (
        <>
          <div className="bg-gradient-to-br from-[#0D7377] to-[#0A0F1E] p-8 rounded-[2rem] text-white text-center shadow-xl">
            <h2 className="text-4xl font-amiri mb-2">{data.nama}</h2>
            <h3 className="text-2xl font-bold text-gold">{data.namaLatin}</h3>
            <p className="mt-2 opacity-80">{data.arti} • {data.tempatTurun} • {data.jumlahAyat} Ayat</p>
            <div className="mt-6 flex justify-center gap-4">
               <audio ref={audioRef} preload="none" src={data.audioFull['05']} onEnded={() => setPlaying(false)} />
               <button
                onClick={toggleAudio}
                aria-label={playing ? 'Jeda audio surah' : 'Putar audio surah'}
                className="p-3 min-w-11 min-h-11 bg-white/10 rounded-full hover:bg-gold hover:text-white transition-colors"
               >
                  {playing ? <Pause size={24} /> : <Play size={24} />}
               </button>
               <button
                  onClick={() => setStore(toggleBookmark(surahId, ayat || 1, data.namaLatin))}
                  aria-label="Bookmark ayat ini"
                  aria-pressed={store.bookmarks.some((b) => b.surah === surahId && b.ayat === (ayat || 1))}
                  className="p-3 min-w-11 min-h-11 bg-white/10 rounded-full hover:bg-gold hover:text-white transition-colors"
               >
                  {store.bookmarks.some((b) => b.surah === surahId && b.ayat === (ayat || 1)) ? <BookmarkCheck size={24} /> : <Bookmark size={24} />}
               </button>
               <button
                  onClick={async () => {
                    const url = window.location.href;
                    try {
                      if (navigator.share) await navigator.share({ title: `Surah ${data.namaLatin}`, url });
                      else await navigator.clipboard.writeText(url);
                      setShared(true);
                    } catch { /* dibatalkan pengguna */ }
                  }}
                  aria-label="Bagikan tautan surah"
                  className="p-3 min-w-11 min-h-11 bg-white/10 rounded-full hover:bg-gold hover:text-white transition-colors"
               >
                  <Share2 size={24} />
               </button>
            </div>
            {shared && <p className="mt-4 text-sm" role="status">Tautan siap dibagikan.</p>}
            {audioError && <p className="mt-4 text-sm text-red-200" role="alert">{audioError}</p>}
          </div>

          <div className="space-y-12 max-w-4xl mx-auto mt-12">
            {data.ayat.map((ayat) => (
              <div key={ayat.nomorAyat} id={`ayat-${ayat.nomorAyat}`} className="group scroll-mt-24">
                <div className="flex justify-between items-start gap-8 border-b border-gray-100 dark:border-white/5 pb-10">
                  <div className="flex flex-col items-center gap-2 flex-shrink-0">
                    <a
                      href={`/quran/${surahId}/${ayat.nomorAyat}`}
                      onClick={(e) => handleLinkClick(e, `/quran/${surahId}/${ayat.nomorAyat}`)}
                      aria-label={`Tautan ayat ${ayat.nomorAyat}`}
                      className="w-11 h-11 rounded-full border border-gold flex items-center justify-center text-xs text-gold"
                    >
                      {ayat.nomorAyat}
                    </a>
                    <button
                      onClick={() => setStore(toggleBookmark(surahId, ayat.nomorAyat, data.namaLatin))}
                      aria-label={`Bookmark ayat ${ayat.nomorAyat}`}
                      aria-pressed={store.bookmarks.some((b) => b.surah === surahId && b.ayat === ayat.nomorAyat)}
                      className="min-w-11 min-h-11 flex items-center justify-center text-gold"
                    >
                      {store.bookmarks.some((b) => b.surah === surahId && b.ayat === ayat.nomorAyat) ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                    </button>
                  </div>
                  <div className="flex-1 space-y-6">
                    <p className="font-amiri text-4xl leading-[4.5rem] text-right" dir="rtl">
                      {ayat.teksArab}
                    </p>
                    <p className="text-gold font-medium italic text-sm">{ayat.teksLatin}</p>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{ayat.teksIndonesia}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Quran;

import { BookOpen, Volume2, Type, Clock } from 'lucide-react';

const sources = [
  {
    icon: BookOpen,
    title: 'Teks, Latin, dan Terjemahan Al-Qur\'an',
    body: 'Disajikan melalui API equran.id. equran.id menyatakan data Al-Qur\'annya bersumber dari Kementerian Agama Republik Indonesia. Terima kasih kepada equran.id dan Kementerian Agama RI.',
    link: 'https://equran.id',
    linkLabel: 'equran.id',
  },
  {
    icon: Volume2,
    title: 'Audio Murottal',
    body: 'Bacaan per surah oleh Misyari Rasyid Al-Afasi, disajikan melalui equran.id.',
    link: 'https://equran.id',
    linkLabel: 'equran.id',
  },
  {
    icon: Clock,
    title: 'Waktu Shalat dan Kiblat',
    body: 'Dihitung di perangkat Anda memakai pustaka sumber terbuka adhan dengan kriteria Kemenag RI: Subuh matahari 20 derajat di bawah ufuk, Isya 18 derajat, Ashar Syafi\'i, ihtiyath +2 menit (Dzuhur +3, Terbit -2), dan Imsak 10 menit sebelum Subuh. Arah kiblat dihitung great-circle ke Ka\'bah dari koordinat Anda. Koordinat tidak dikirim ke server mana pun dan hanya disimpan di perangkat ini. Hasil dapat berbeda 1-2 menit dari jadwal masjid setempat.',
    link: 'https://github.com/batoulapps/adhan-js',
    linkLabel: 'adhan (GitHub)',
  },
  {
    icon: Clock,
    title: 'Kalender Hijriah',
    body: 'Dihitung di perangkat dengan kalender hisab Ummul Qura bawaan Intl. Awal bulan resmi di Indonesia mengikuti rukyat dan sidang isbat pemerintah, sehingga dapat berbeda satu hari.',
    link: 'https://bimasislam.kemenag.go.id',
    linkLabel: 'Bimas Islam Kemenag RI',
  },
  {
    icon: Type,
    title: 'Font',
    body: 'Amiri untuk teks Arab dan Plus Jakarta Sans untuk teks Latin, keduanya berlisensi SIL Open Font License.',
    link: 'https://fonts.google.com',
    linkLabel: 'Google Fonts',
  },
];

const SumberData = () => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold">Sumber Data</h2>
      <p className="text-gray-500 dark:text-gray-400 mt-2">
        Mega Islam gratis, tanpa akun, dan tanpa iklan. Berikut sumber data yang dipakai aplikasi ini.
      </p>
    </div>
    <div className="space-y-4">
      {sources.map((source) => (
        <div
          key={source.title}
          className="bg-white dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-white/10"
        >
          <div className="flex items-center gap-3 mb-2">
            <source.icon size={22} className="text-gold" />
            <h3 className="font-bold text-lg">{source.title}</h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{source.body}</p>
          <a
            href={source.link}
            target="_blank"
            rel="noreferrer"
            className="text-gold font-medium inline-block mt-3"
          >
            {source.linkLabel}
          </a>
        </div>
      ))}
    </div>
    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
      Kode aplikasi ini berlisensi MIT. Teks Al-Qur&apos;an, terjemahan, dan audio adalah milik sumbernya
      masing-masing dan tetap tunduk pada ketentuan sumber tersebut.
    </p>
  </div>
);

export default SumberData;

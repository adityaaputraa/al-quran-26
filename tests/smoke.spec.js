import { test, expect } from '@playwright/test';

const surahList = {
  data: [
    { nomor: 1, nama: 'الفاتحة', namaLatin: 'Al-Fatihah', arti: 'Pembukaan', jumlahAyat: 7, tempatTurun: 'Mekah' },
    { nomor: 2, nama: 'البقرة', namaLatin: 'Al-Baqarah', arti: 'Sapi', jumlahAyat: 286, tempatTurun: 'Madinah' },
  ],
};

async function mockQuranApi(page) {
  await page.route('https://equran.id/api/v2/surat', (route) =>
    route.fulfill({ contentType: 'application/json', body: JSON.stringify(surahList) }),
  );
}

function watchConsole(page) {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  return errors;
}

async function expectHeading(page, text) {
  await expect(page.getByRole('heading', { name: text, exact: false }).first()).toBeVisible();
  await expect(page.locator('body')).not.toBeEmpty();
}

test('semua tab utama tampil tanpa crash', async ({ page }) => {
  const errors = watchConsole(page);
  await mockQuranApi(page);
  await page.goto('/');
  await expectHeading(page, 'Assalamualaikum');

  await page.getByRole('link', { name: /Al-Qur'an/i }).first().click();
  await expectHeading(page, "Al-Qur'an");
  await expect(page.getByText('Al-Fatihah')).toBeVisible();

  await page.getByRole('link', { name: /Shalat/i }).first().click();
  await expectHeading(page, 'Waktu Shalat');

  await page.getByRole('link', { name: /Kiblat/i }).first().click();
  await expectHeading(page, 'Arah Kiblat');

  await page.getByRole('link', { name: /Lainnya/i }).first().click();
  await expectHeading(page, 'Fitur Lengkap');

  expect(errors).toEqual([]);
});

const subPages = [
  ['Kalkulator Zakat', 'Kalkulator Zakat Maal'],
  ['Doa & Dzikir', 'Tasbih Digital'],
  ['Perpustakaan', 'Perpustakaan Islami'],
  ['Belajar Mengaji', 'Belajar Mengaji'],
  ['Kalender Hijriah', 'Kalender Hijriah'],
  ['Panduan Haji', 'Panduan Haji & Umrah'],
  ['Cari Masjid', 'Masjid Terdekat'],
  ['Pengaturan', 'Pengaturan'],
  ['Sumber Data', 'Sumber Data'],
];

for (const [menu, heading] of subPages) {
  test(`subhalaman ${menu} tampil tanpa crash`, async ({ page }) => {
    const errors = watchConsole(page);
    await mockQuranApi(page);
    await page.goto('/');
    await page.getByRole('link', { name: /Lainnya/i }).first().click();
    await expectHeading(page, 'Fitur Lengkap');
    await page.getByRole('link', { name: menu, exact: true }).click();
    await expectHeading(page, heading);
    expect(errors).toEqual([]);
  });
}

test.describe('gagal fetch tanpa service worker', () => {
  test.use({ serviceWorkers: 'block' });
  test('gagal fetch Qur-an menampilkan pesan dan tombol coba lagi', async ({ page }) => {
  await page.route('https://equran.id/api/v2/surat', (route) => route.abort());
  await page.goto('/');
  await page.getByRole('link', { name: /Al-Qur'an/i }).first().click();
  await expect(page.getByText("Gagal memuat data Al-Qur'an")).toBeVisible();
  await expect(page.getByRole('button', { name: /Coba Lagi/i })).toBeVisible();
  });
});

test.describe('kejujuran lokasi Fase 2', () => {
  test.use({
    geolocation: { latitude: -7.4706, longitude: 110.2178 },
    permissions: ['geolocation'],
    timezoneId: 'Asia/Jakarta',
  });

  test('Magelang metode Kemenag dan kiblat per lokasi', async ({ page }) => {
    const errors = watchConsole(page);
    await mockQuranApi(page);
    await page.clock.setFixedTime(new Date('2026-12-30T10:00:00+07:00'));
    await page.goto('/');
    await page.getByRole('link', { name: /Shalat/i }).first().click();
    await page.getByRole('button', { name: /Gunakan lokasi perangkat/i }).click();
    await expect(page.getByText(/Lokasi perangkat · Metode Kemenag RI/)).toBeVisible();
    // Jadwal Magelang 30 Des 2026 sumber Bimas Islam via EQuran: 04:01, 11:45, 15:11, 18:01, 19:17.
    // Toleransi titik acuan/ihtiyath 1-2 menit; nilai aplikasi saat tes ditulis: 04:02, 11:45, 15:11, 18:01, 19:17.
    for (const time of ['04:02', '11:45', '15:11', '18:01', '19:17']) {
      await expect(page.getByText(time, { exact: true }).first()).toBeVisible();
    }
    await page.getByRole('link', { name: /Kiblat/i }).first().click();
    await expect(page.getByText('294.67°', { exact: true })).toBeVisible();
    await expect(page.getByText(/8\.3\d\d km/)).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test('izin lokasi ditolak tidak menampilkan Jakarta, kota manual bekerja', async ({ page }) => {
  const errors = watchConsole(page);
  await mockQuranApi(page);
  await page.clock.setFixedTime(new Date('2026-12-30T10:00:00+07:00'));
  await page.goto('/');
  await page.getByRole('link', { name: /Shalat/i }).first().click();
  await expect(page.getByText('Lokasi belum dipilih', { exact: true })).toBeVisible();
  await expect(page.getByText(/Jakarta, Indonesia \(Otomatis\)/)).toHaveCount(0);
  await page.getByRole('button', { name: /Gunakan lokasi perangkat/i }).click();
  await expect(page.getByText(/Izin lokasi ditolak/)).toBeVisible();
  await page.getByLabel('Pilih kota manual').selectOption('Magelang');
  await expect(page.getByText(/Magelang · Metode Kemenag RI/)).toBeVisible();
  await expect(page.getByText('11:45', { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('deep-link surah ayat, bookmark, terakhir dibaca, tombol back', async ({ page }) => {
  const errors = watchConsole(page);
  await mockQuranApi(page);
  await page.route('https://equran.id/api/v2/surat/1', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        data: {
          nomor: 1, nama: 'الفاتحة', namaLatin: 'Al-Fatihah', arti: 'Pembukaan',
          tempatTurun: 'Mekah', jumlahAyat: 7, audioFull: { '05': 'https://example.com/a.mp3' },
          ayat: [
            { nomorAyat: 1, teksArab: 'بِسْمِ اللَّهِ', teksLatin: 'Bismillah', teksIndonesia: 'Dengan nama Allah' },
            { nomorAyat: 2, teksArab: 'الْحَمْدُ لِلَّهِ', teksLatin: 'Alhamdulillah', teksIndonesia: 'Segala puji bagi Allah' },
          ],
        },
      }),
    }),
  );
  await page.goto('/quran/1/2');
  await expectHeading(page, 'Al-Fatihah');
  await expect(page.locator('#ayat-2')).toBeVisible();
  await page.getByRole('button', { name: 'Bookmark ayat 2' }).click();
  await expect(page.getByRole('button', { name: 'Bookmark ayat 2' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: /Kembali ke Daftar/i }).click();
  await expect(page).toHaveURL(/\/quran$/);
  await expect(page.getByText('Terakhir dibaca')).toBeVisible();
  await expect(page.getByText(/Bookmark \(1\)/)).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/quran\/1\/2$/);
  await page.goto('/');
  await expect(page.getByText(/Terakhir dibaca Al-Fatihah ayat 2/)).toBeVisible();
  await expect(page.getByText(/Target khatam 30 hari/)).toBeVisible();
  expect(errors).toEqual([]);
});

test('manifest PWA, ikon, dan service worker tersedia', async ({ page, request }) => {
  const manifest = await request.get('/manifest.webmanifest');
  expect(manifest.ok()).toBeTruthy();
  const body = await manifest.json();
  expect(body.name).toContain('Mega Islam');
  expect(body.display).toBe('standalone');
  expect(body.icons.length).toBeGreaterThanOrEqual(3);
  for (const path of ['/icon.svg', '/icon-192.png', '/icon-512.png', '/sw.js']) {
    const res = await request.get(path);
    expect(res.ok(), path).toBeTruthy();
  }
  await page.goto('/');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/icon.svg');
  await expect(page).toHaveTitle(/Mega Islam/);
});

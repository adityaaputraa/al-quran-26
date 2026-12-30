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

  await page.getByRole('button', { name: /Al-Qur'an/i }).first().click();
  await expectHeading(page, "Al-Qur'an");
  await expect(page.getByText('Al-Fatihah')).toBeVisible();

  await page.getByRole('button', { name: /Shalat/i }).first().click();
  await expectHeading(page, 'Waktu Shalat');

  await page.getByRole('button', { name: /Kiblat/i }).first().click();
  await expectHeading(page, 'Arah Kiblat');

  await page.getByRole('button', { name: /Lainnya/i }).first().click();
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
    await page.getByRole('button', { name: /Lainnya/i }).first().click();
    await expectHeading(page, 'Fitur Lengkap');
    await page.getByRole('button', { name: menu, exact: true }).click();
    await expectHeading(page, heading);
    expect(errors).toEqual([]);
  });
}

test('gagal fetch Qur-an menampilkan pesan dan tombol coba lagi', async ({ page }) => {
  await page.route('https://equran.id/api/v2/surat', (route) => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: /Al-Qur'an/i }).first().click();
  await expect(page.getByText("Gagal memuat data Al-Qur'an")).toBeVisible();
  await expect(page.getByRole('button', { name: /Coba Lagi/i })).toBeVisible();
});

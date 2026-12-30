# Mega Islam (al-quran-26)

Mega Islam is a free, lightweight Indonesian-language web app for daily worship: Qur'an reading with audio, prayer times, qibla direction, dhikr counter, and zakat calculator. It runs in the browser, needs no account, and shows no ads.

Live: https://al-quran-26.vercel.app

## Features

- Qur'an: all 114 surahs with Arabic text, Latin transliteration, Indonesian translation, and full-surah audio.
- Prayer times calculated locally in the browser.
- Qibla compass.
- Digital tasbih (dhikr counter).
- Zakat maal calculator.
- Daily verse and hadith, Asmaul Husna, Hijri calendar, Hajj guide, and learning pages.

The long-term goal is a fast, honest, offline-capable super app for Indonesian Muslims, including on low-end phones. Data accuracy and clear source attribution come before new features.

## Tech stack

- React 18 + Vite 5
- Tailwind CSS 3
- framer-motion, lucide-react, adhan, date-fns

## Run locally

```bash
npm ci
npm run dev
```

## Build

```bash
npm run build
npm run preview
npm run lint
```

## Data sources and attribution

- Qur'an text, transliteration, Indonesian translation, and audio are served by the [equran.id](https://equran.id) API v2. equran.id states that its Qur'an data comes from the Ministry of Religious Affairs of the Republic of Indonesia (Kementerian Agama RI). This project credits equran.id and Kementerian Agama RI as the sources, as required by equran.id's terms of service.
- Full-surah audio recitation is by Misyari Rasyid Al-Afasi, served through equran.id.
- Fonts: Amiri and Plus Jakarta Sans, both under the SIL Open Font License.
- Prayer-time calculation uses the open-source [adhan](https://github.com/batoulapps/adhan-js) library, computed on the user's device.

An integration with IslamHouse content (QuranEnc translations and footnotes, HadeethEnc hadiths) is being discussed with the IslamHouse team. It is not part of the app yet, and this project does not claim any partnership until that is confirmed in writing.

## License

The application code is licensed under the [MIT License](LICENSE).

The MIT license covers this project's code only. Qur'an text, translations, audio recitation, and other content belong to their respective sources named above and remain under their own terms.

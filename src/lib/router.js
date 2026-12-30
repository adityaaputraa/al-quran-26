import { useEffect, useState } from 'react';

export function parseRoute(pathname = window.location.pathname) {
  const parts = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) return { page: 'home', path: '/' };
  if (parts[0] === 'quran') {
    const surah = Number(parts[1]);
    const ayat = Number(parts[2]);
    return {
      page: 'quran',
      surah: Number.isInteger(surah) && surah >= 1 && surah <= 114 ? surah : null,
      ayat: Number.isInteger(ayat) && ayat >= 1 ? ayat : null,
      path: pathname,
    };
  }
  if (parts[0] === 'shalat') return { page: 'prayer', path: pathname };
  if (parts[0] === 'kiblat') return { page: 'qibla', path: pathname };
  if (parts[0] === 'lainnya') return { page: 'more', subPage: parts[1] || null, path: pathname };
  return { page: 'home', path: '/', notFound: pathname };
}

export function navigate(path) {
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseRoute());
  useEffect(() => {
    const update = () => setRoute(parseRoute());
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  return route;
}

// Tautan internal: href asli agar bisa dibagikan/dibuka tab baru,
// klik biasa ditangani router tanpa muat ulang.
export function handleLinkClick(event, path) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  navigate(path);
}

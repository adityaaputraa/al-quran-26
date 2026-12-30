import { lazy, Suspense } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LocationProvider } from './context/LocationContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import { useRoute } from './lib/router';

const Quran = lazy(() => import('./pages/Quran'));
const Prayer = lazy(() => import('./pages/Prayer'));
const Qibla = lazy(() => import('./pages/Qibla'));
const More = lazy(() => import('./pages/More'));

const Loading = () => (
  <div className="space-y-4" role="status" aria-label="Memuat halaman">
    <div className="h-10 w-48 bg-gray-100 dark:bg-white/5 rounded-2xl shimmer" />
    <div className="h-40 bg-gray-100 dark:bg-white/5 rounded-3xl shimmer" />
  </div>
);

function App() {
  const route = useRoute();

  const renderContent = () => {
    switch (route.page) {
      case 'quran': return <Quran surahId={route.surah} ayat={route.ayat} />;
      case 'prayer': return <Prayer />;
      case 'qibla': return <Qibla />;
      case 'more': return <More subPage={route.subPage} />;
      default: return <Home />;
    }
  };

  return (
    <ThemeProvider>
      <LocationProvider>
        <Layout activeTab={route.page}>
          <Suspense fallback={<Loading />}>{renderContent()}</Suspense>
        </Layout>
      </LocationProvider>
    </ThemeProvider>
  );
}

export default App;

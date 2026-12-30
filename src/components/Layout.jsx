import { useEffect, useState } from 'react';
import { Home, Book, Clock, Navigation, Grid, Moon, Sun, Menu, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { handleLinkClick } from '../lib/router';

const NavItem = ({ icon: Icon, label, active, path }) => (
  <a
    href={path}
    aria-current={active ? 'page' : undefined}
    onClick={(e) => handleLinkClick(e, path)}
    className={`flex flex-col items-center justify-center space-y-1 transition-colors min-w-11 min-h-11 px-1 ${
      active ? 'text-gold' : 'text-gray-400 hover:text-white'
    }`}
  >
    <Icon size={24} />
    <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
  </a>
);

const SidebarItem = ({ icon: Icon, label, active, path, collapsed }) => (
  <a
    href={path}
    aria-current={active ? 'page' : undefined}
    aria-label={collapsed ? label : undefined}
    onClick={(e) => handleLinkClick(e, path)}
    className={`flex items-center w-full p-4 space-x-4 transition-all hover:bg-white/5 ${
      active ? 'text-gold border-r-2 border-gold bg-white/5' : 'text-gray-400'
    }`}
  >
    <Icon size={20} />
    {!collapsed && <span className="font-medium">{label}</span>}
  </a>
);

const Layout = ({ children, activeTab }) => {
  const { isDark, toggleTheme } = useTheme();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  const tabs = [
    { id: 'home', label: 'Beranda', icon: Home, path: '/' },
    { id: 'quran', label: 'Al-Qur\'an', icon: Book, path: '/quran' },
    { id: 'prayer', label: 'Shalat', icon: Clock, path: '/shalat' },
    { id: 'qibla', label: 'Kiblat', icon: Navigation, path: '/kiblat' },
    { id: 'more', label: 'Lainnya', icon: Grid, path: '/lainnya' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0F1E] text-gray-900 dark:text-white transition-colors duration-300">
      {/* Desktop Sidebar */}
      <aside className={`fixed left-0 top-0 h-full bg-[#0D7377] hidden md:flex flex-col z-50 transition-all duration-300 ${sidebarCollapsed ? 'w-20' : 'w-64'}`}>
        <div className="p-6 flex items-center justify-between">
          {!sidebarCollapsed && <h1 className="text-2xl font-bold text-white font-amiri tracking-wider">Mega Islam</h1>}
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} aria-label={sidebarCollapsed ? 'Perluas menu' : 'Ciutkan menu'} className="text-white hover:text-gold min-w-11 min-h-11 flex items-center justify-center">
            {sidebarCollapsed ? <Menu size={24} /> : <X size={24} />}
          </button>
        </div>

        <nav className="flex-1 mt-6" aria-label="Navigasi utama">
          {tabs.map((tab) => (
            <SidebarItem
              key={tab.id}
              icon={tab.icon}
              label={tab.label}
              active={activeTab === tab.id}
              path={tab.path}
              collapsed={sidebarCollapsed}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={toggleTheme}
            className="flex items-center space-x-4 w-full p-4 text-gray-400 hover:text-white"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
            {!sidebarCollapsed && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav aria-label="Navigasi utama" className="fixed bottom-0 left-0 right-0 bg-[#0D7377] md:hidden z-50 px-6 py-3 flex justify-between items-center rounded-t-2xl shadow-lg border-t border-white/10">
        {tabs.map((tab) => (
          <NavItem
            key={tab.id}
            icon={tab.icon}
            label={tab.label}
            active={activeTab === tab.id}
            path={tab.path}
          />
        ))}
      </nav>

      {/* Main Content */}
      <main className={`transition-all duration-300 pb-24 md:pb-0 ${sidebarCollapsed ? 'md:ml-20' : 'md:ml-64'}`}>
        {/* Header for Mobile */}
        <header className="md:hidden p-6 flex justify-between items-center bg-[#0D7377] text-white">
          <h1 className="text-xl font-bold font-amiri tracking-wider">Mega Islam</h1>
          <button onClick={toggleTheme} aria-label={isDark ? 'Mode terang' : 'Mode gelap'} className="text-gold min-w-11 min-h-11 flex items-center justify-center">
            {isDark ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </header>

        {!online && (
          <p role="status" className="mx-6 mt-4 rounded-2xl bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200 px-4 py-3 text-sm">
            Anda sedang offline. Halaman dan surah yang pernah dibuka tetap bisa dibaca; audio dan data baru menunggu jaringan.
          </p>
        )}
        <div className="max-w-7xl mx-auto p-6 bg-islamic min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;

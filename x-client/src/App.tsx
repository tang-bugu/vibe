import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useThemeStore } from './stores/theme';
import { useAuthStore } from './stores/auth';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Search from './pages/Search';
import Notifications from './pages/Notifications';
import DM from './pages/DM';
import Login from './pages/Login';
import Bookmarks from './pages/Bookmarks';
import Compose from './pages/Compose';
import Sidebar from './components/sidebar/Sidebar';

function AppContent(): React.ReactElement {
  const { theme } = useThemeStore();
  const { isAuthenticated } = useAuthStore();

  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-black text-gray-100 font-sans">
      <div className="flex h-full">
        <Sidebar />
        <main className="flex-1 overflow-y-auto border-r border-gray-800 max-w-[600px] w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/dm" element={<DM />} />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/user/:username" element={<Profile />} />
            <Route path="/compose" element={<Compose />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App(): React.ReactElement {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}

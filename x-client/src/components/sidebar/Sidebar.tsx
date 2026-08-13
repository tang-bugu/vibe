import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth';
import { useThemeStore } from '../../stores/theme';
import Avatar from '../common/Avatar';

export default function Sidebar(): React.ReactElement {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentAccount, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  const navItems = [
    { label: 'Home', href: '/', icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1.696L.622 8.807l1.06 1.696L3 9.679V19.5A2.5 2.5 0 005.5 22h5V14h3v8h5.5a2.5 2.5 0 002.5-2.5V9.679l1.318.824 1.06-1.696L12 1.696zM12 5.223l7.28 4.55v9.727a.5.5 0 01-.5.5h-3.5V13a2 2 0 00-2-2h-3a2 2 0 00-2 2v7H5a.5.5 0 01-.5-.5V9.773L12 5.223z"/>
      </svg>
    )},
    { label: 'Search', href: '/search', icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z"/>
      </svg>
    )},
    { label: 'Notifications', href: '/notifications', icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.996 2c-4.062 0-7.49 3.021-7.999 7.051L2.886 18H7.1c.424 1.488 1.774 2.6 3.4 2.763V21h2v-2.237c1.626-.163 2.976-1.275 3.4-2.763h4.214l-1.111-8.949C19.486 5.021 16.058 2 11.996 2zM4.953 7C5.455 3.848 8.115 1.5 11.996 1.5s6.541 2.348 7.045 5.503l1.011 8.147H17.5c-.409-1.487-1.735-2.6-3.354-2.75V13h-2v1.398c-1.619.16-2.945 1.263-3.354 2.75H3.95l1.003-8.148z"/>
      </svg>
    )},
    { label: 'DMs', href: '/dm', icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
        <path d="M1.75 6.5q0-.3.1-.6.1-.3.3-.5.2-.2.5-.3.3-.1.6-.1h15q.3 0 .6.1.3.1.5.3.2.2.3.5.1.3.1.6v11q0 .3-.1.6-.1.3-.3.5-.2.2-.5.3-.3.1-.6.1H9.7l-4.45 2.84q-.1.07-.21.06-.12-.01-.2-.12-.08-.1-.06-.22.02-.12.12-.2L5.75 18H1.75q-.3 0-.6-.1-.3-.1-.5-.3-.2-.2-.3-.5-.1-.3-.1-.6v-11zm2 0v11h15v-11h-15zm2 2h3q.4 0 .7.3t.3.7-.3.7-.7.3H5.75v2.5h3q.4 0 .7.3t.3.7-.3.7-.7.3h-3q-.4 0-.7-.3t-.3-.7.3-.7.7-.3H5.75V8.5z"/>
        <path d="M17 8.5q0 .4-.3.7t-.7.3-.7-.3-.3-.7.3-.7.7-.3.7.3.3.7z"/>
      </svg>
    )},
    { label: 'Bookmarks', href: '/bookmarks', icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z"/>
      </svg>
    )},
    { label: 'Profile', href: `/user/${currentAccount?.username || 'me'}`, icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.86 18.55l-.23.18c-2.54 1.94-5.76 1.94-8.3 0l-.23-.18a.75.75 0 010-1.17l.23-.18c2.07-1.58 4.64-1.94 6.99-1.04.59.2 1.16.46 1.7.77l.23.15a.75.75 0 010 1.17l-.19.1zM12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V17a1 1 0 001 1h6a1 1 0 001-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7z"/>
      </svg>
    )},
  ];

  const isActive = (href: string): boolean => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  const handleLogoClick = (): void => {
    navigate('/');
  };

  const handleLogout = async (): Promise<void> => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-[275px] bg-black border-r border-[#2F3336] flex flex-col px-3 py-4 z-50">
      {/* Logo */}
      <button
        onClick={handleLogoClick}
        className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-white/5 transition-all duration-300 mb-2"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" className="text-white">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      </button>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.label}
            to={item.href}
            className={`nav-item ${isActive(item.href) ? 'active' : ''}`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="nav-item"
        >
          <span className="text-[#71767B]">
            {theme === 'dark' ? (
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 18a6 6 0 110-12 6 6 0 010 12zM12 20a8 8 0 100-16 8 8 0 000 16zM11 1h2v3h-2V1zm0 19h2v3h-2v-3zM3.515 4.929l1.414-1.414L7.05 5.636 5.636 7.05 3.515 4.93zM16.95 18.364l1.414-1.414 2.121 2.121-1.414 1.414-2.121-2.121zm2.121-14.85l1.414 1.415-2.121 2.121-1.414-1.414 2.121-2.121zM5.636 16.95l1.414 1.414-2.121 2.121-1.414-1.414 2.121-2.121zM23 11v2h-3v-2h3zM1 11v2H0v-2h3z"/>
              </svg>
            ) : (
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3a9 9 0 109 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 01-4.4 2.26 5.403 5.403 0 01-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/>
              </svg>
            )}
          </span>
          <span>Theme</span>
        </button>
      </nav>

      {/* Post Button - opens compose modal */}
      <button
        onClick={() => navigate('/compose')}
        className="bg-[#1D9BF0] text-white font-bold rounded-full w-full py-3.5 hover:bg-[#1A8CD8] transition-all duration-300 text-lg mb-3 active:scale-95"
      >
        Post
      </button>

      {/* User Profile */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 p-3 rounded-full hover:bg-white/5 transition-all duration-300 w-full text-left"
      >
        <Avatar size="md" imageUrl={currentAccount?.avatarUrl} />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm truncate">{currentAccount?.displayName}</p>
          <p className="text-[#71767B] text-sm truncate">@{currentAccount?.username}</p>
        </div>
      </button>
    </aside>
  );
}

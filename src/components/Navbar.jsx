'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, mounted } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!user) {
      setNotifCount(0);
      return;
    }
    const fetchCount = () => {
      fetch('/api/notifications')
        .then(r => r.json())
        .then(d => setNotifCount(d.unreadCount || 0))
        .catch(() => {});
    };
    fetchCount();
    const interval = setInterval(fetchCount, 60000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const dashboardPath = user ? `/dashboard/${user.role}` : '/auth/login';

  return (
    <nav className={scrolled ? 'nav-scrolled' : ''}>
      <Link href="/" className="nav-logo">
        <div className="logo-icon">🌱</div>
        <span>Food<em>Bridge</em></span>
      </Link>

      <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
        {mobileOpen ? '✕' : '☰'}
      </button>

      <ul className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
        <li><Link href="/#how" className={pathname === '/#how' ? 'active' : ''} onClick={() => setMobileOpen(false)}>How It Works</Link></li>
        <li><Link href="/browse" className={pathname === '/browse' ? 'active' : ''} onClick={() => setMobileOpen(false)}>Browse Food</Link></li>
        <li><Link href="/donate" className={pathname === '/donate' ? 'active' : ''} onClick={() => setMobileOpen(false)}>Donate Food</Link></li>
        <li><Link href="/tracking" className={pathname === '/tracking' ? 'active' : ''} onClick={() => setMobileOpen(false)}>Track Delivery</Link></li>
        {user && (
          <li>
            <Link href={dashboardPath} className={pathname.startsWith('/dashboard') ? 'active' : ''} onClick={() => setMobileOpen(false)}>
              Dashboard
            </Link>
          </li>
        )}
      </ul>

      <div className={`nav-cta ${mobileOpen ? 'mobile-open' : ''}`}>
        {mounted && (
          <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle Dark Mode">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        )}

        {user ? (
          <>
            <Link href="/dashboard/notifications" className="nav-notif-btn" title="Notifications">
              🔔
              {notifCount > 0 && <span className="notif-badge-nav">{notifCount}</span>}
            </Link>
            <Link href={dashboardPath} className="btn-nav-outline">
              <span className="nav-avatar" style={{ fontSize: '1rem', background: 'transparent' }}>{user.avatar}</span>
              {user.name?.split(' ')[0]}
            </Link>
            <button className="btn-nav-fill" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link href="/auth/login" className="btn-nav-outline">Sign In</Link>
            <Link href="/auth/register" className="btn-nav-fill">Join Free</Link>
          </>
        )}
      </div>
    </nav>
  );
}

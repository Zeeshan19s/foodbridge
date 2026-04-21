'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const roleLabels = {
  donor: 'Donor',
  ngo: 'NGO',
  volunteer: 'Volunteer',
  admin: 'Admin',
};

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/auth/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="page-wrap narrow">
        <div className="card empty-state">
          <h2>Loading dashboard...</h2>
        </div>
      </div>
    );
  }

  const links = [
    { href: `/dashboard/${user.role}`, label: `${roleLabels[user.role]} Dashboard` },
    { href: '/dashboard/notifications', label: 'Notifications' },
    { href: '/tracking', label: 'Delivery Tracking' },
    { href: '/browse', label: 'Browse Food' },
    ...(user.role === 'donor' ? [{ href: '/donate', label: 'Create Listing' }] : []),
  ];

  return (
    <div className="dashboard-shell page-wrap">
      <aside className="dashboard-sidebar card">
        <div className="sidebar-user">
          <span className="nav-avatar big">{user.avatar}</span>
          <div>
            <strong>{user.name}</strong>
            <small>{roleLabels[user.role]}</small>
          </div>
        </div>
        <nav>
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`side-link ${pathname === item.href ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <section className="dashboard-content">{children}</section>
    </div>
  );
}

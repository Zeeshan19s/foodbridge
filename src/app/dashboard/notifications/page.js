'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState('');

  const loadNotifications = async () => {
    setLoading(true);
    const res = await fetch('/api/notifications', { cache: 'no-store' });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      showToast(data.error || 'Failed to load notifications', 'error');
      return;
    }

    setNotifications(data.notifications || []);
    setUnreadCount(data.unreadCount || 0);
  };

  useEffect(() => {
    if (user) loadNotifications();
  }, [user?.id]);

  const markOne = async (id) => {
    setActingId(id);
    const res = await fetch(`/api/notifications/${id}`, { method: 'PUT' });
    const data = await res.json();
    setActingId('');

    if (!res.ok) {
      showToast(data.error || 'Unable to mark notification', 'error');
      return;
    }

    setNotifications((prev) =>
      prev.map((item) => (item._id === id ? { ...item, read: true } : item))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAll = async () => {
    const res = await fetch('/api/notifications', { method: 'PUT' });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Unable to mark all notifications', 'error');
      return;
    }
    showToast('All notifications marked as read');
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    setUnreadCount(0);
  };

  if (user && !['donor', 'ngo', 'volunteer', 'admin'].includes(user.role)) {
    return (
      <div className="card empty-state">
        <h2>Access denied</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-stack">
      <header className="dashboard-header card">
        <h1>Notifications</h1>
        <p>Unread: {unreadCount}</p>
        <button className="btn btn-primary" onClick={markAll} disabled={unreadCount === 0}>
          Mark all as read
        </button>
      </header>

      <section className="card">
        {loading ? (
          <p className="state-text">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <h3>No notifications yet</h3>
            <p>Updates about requests and deliveries will appear here.</p>
          </div>
        ) : (
          <ul className="notification-list">
            {notifications.map((item) => (
              <li key={item._id} className={`notification-item ${item.read ? 'read' : 'unread'}`}>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.message}</p>
                  <small>{formatDate(item.createdAt)}</small>
                </div>
                <div className="inline-actions">
                  {item.link ? (
                    <Link href={item.link} className="btn btn-ghost small">Open</Link>
                  ) : null}
                  {!item.read && (
                    <button
                      className="btn btn-primary small"
                      onClick={() => markOne(item._id)}
                      disabled={actingId === item._id}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

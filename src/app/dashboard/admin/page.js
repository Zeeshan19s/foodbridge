'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const roleOptions = ['donor', 'ngo', 'volunteer', 'admin'];

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
};

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [publicStats, setPublicStats] = useState({});
  const [roleStats, setRoleStats] = useState({});
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, listingsRes, deliveriesRes] = await Promise.all([
        fetch('/api/stats', { cache: 'no-store' }),
        fetch('/api/users', { cache: 'no-store' }),
        fetch('/api/food?limit=12', { cache: 'no-store' }),
        fetch('/api/deliveries', { cache: 'no-store' }),
      ]);

      const [statsData, usersData, listingsData, deliveriesData] = await Promise.all([
        statsRes.json(),
        usersRes.json(),
        listingsRes.json(),
        deliveriesRes.json(),
      ]);

      if (statsRes.ok) {
        setPublicStats(statsData.publicStats || {});
        setRoleStats(statsData.roleStats || {});
      }
      
      if (usersRes.ok) setUsers(usersData.users || []);
      if (listingsRes.ok) setListings(listingsData.listings || []);
      if (deliveriesRes.ok) setDeliveries(deliveriesData.deliveries || []);
    } catch (err) {
      console.error('Error loading admin data:', err);
      showToast('Error loading some dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadData();
    }
  }, [user]);

  const updateUser = async (id, payload) => {
    setActingId(id);
    const res = await fetch(`/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setActingId('');

    if (!res.ok) {
      showToast(data.error || 'User update failed', 'error');
      return;
    }

    showToast('User updated', 'success');
    loadData();
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user permanently?')) return;
    setActingId(id);
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    const data = await res.json();
    setActingId('');

    if (!res.ok) {
      showToast(data.error || 'Delete failed', 'error');
      return;
    }

    showToast('User deleted', 'success');
    loadData();
  };

  if (user && user.role !== 'admin') {
    return (
      <div className="card empty-state">
        <h2>Admin dashboard access only</h2>
        <p>Your current role is: <strong>{user.role}</strong></p>
      </div>
    );
  }

  return (
    <div className="dashboard-stack">
      <header className="dashboard-header card" style={{ borderRadius: 'var(--radius-lg)' }}>
        <div>
          <h1 style={{ background: 'linear-gradient(135deg, var(--primary-strong), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Admin Dashboard
          </h1>
          <p>Monitor platform health, manage users, and oversee operations.</p>
        </div>
        <div style={{ fontSize: '3rem' }}>🛡️</div>
      </header>

      <section className="dashboard-metrics">
        <article className="metric-card card" style={{ borderTopColor: 'var(--primary)' }}>
          <strong>{loading ? '...' : publicStats.totalUsers || 0}</strong>
          <span>Total Users</span>
        </article>
        <article className="metric-card card" style={{ borderTopColor: 'var(--secondary)' }}>
          <strong>{loading ? '...' : publicStats.totalDonations || 0}</strong>
          <span>Total Listings</span>
        </article>
        <article className="metric-card card" style={{ borderTopColor: 'var(--success)' }}>
          <strong>{loading ? '...' : roleStats.completedDeliveries || 0}</strong>
          <span>Completed Deliveries</span>
        </article>
        <article className="metric-card card" style={{ borderTopColor: 'var(--warning)' }}>
          <strong>{loading ? '...' : roleStats.todayDeliveries || 0}</strong>
          <span>Today Deliveries</span>
        </article>
      </section>

      <section className="card">
        <h2 style={{ margin: '0 0 1.5rem 0' }}>User management</h2>
        {loading && users.length === 0 ? (
          <div className="empty-state">
            <p>Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <p>No users found in the database. Try running the seed script.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((member) => (
                  <tr key={member._id}>
                    <td>
                      <strong>{member.name}</strong>
                    </td>
                    <td>{member.email}</td>
                    <td>
                      <select
                        value={member.role}
                        onChange={(e) => updateUser(member._id, { role: e.target.value })}
                        disabled={actingId === member._id}
                        style={{ padding: '0.4rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                      >
                        {roleOptions.map((role) => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className={`badge ${member.isVerified ? 'status-verified' : 'status-pending'}`}
                        onClick={() => updateUser(member._id, { isVerified: !member.isVerified })}
                        disabled={actingId === member._id}
                        style={{ cursor: 'pointer', border: 'none', padding: '0.4rem 0.75rem' }}
                      >
                        {member.isVerified ? 'Verified' : 'Unverified'}
                      </button>
                    </td>
                    <td>
                      <button
                        className="btn btn-danger small"
                        onClick={() => deleteUser(member._id)}
                        disabled={actingId === member._id || member._id === user?.id}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="two-col">
        <article className="card">
          <h2 style={{ margin: '0 0 1.5rem 0' }}>Latest food listings</h2>
          {loading && listings.length === 0 ? (
            <p className="muted">Loading listings...</p>
          ) : listings.length === 0 ? (
            <div className="empty-state" style={{ minHeight: '150px' }}>
              <p>No listings found.</p>
            </div>
          ) : (
            <div className="stack">
              {listings.map((item) => (
                <div key={item._id} className="mini-card">
                  <div className="mini-head">
                    <h3 style={{ margin: 0 }}>{item.name}</h3>
                    <span className={`badge status-${item.status}`}>{item.status}</span>
                  </div>
                  <p>{item.category} · {item.quantity} {item.unit}</p>
                  <small>Created: {formatDate(item.createdAt)}</small>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="card">
          <h2 style={{ margin: '0 0 1.5rem 0' }}>Recent deliveries</h2>
          {loading && deliveries.length === 0 ? (
            <p className="muted">Loading deliveries...</p>
          ) : deliveries.length === 0 ? (
            <div className="empty-state" style={{ minHeight: '150px' }}>
              <p>No deliveries found.</p>
            </div>
          ) : (
            <div className="stack">
              {deliveries.slice(0, 10).map((item) => (
                <div key={item._id} className="mini-card">
                  <div className="mini-head">
                    <h3 style={{ margin: 0 }}>{item.deliveryId}</h3>
                    <span className={`badge status-${item.status}`}>{item.status}</span>
                  </div>
                  <p>{item.foodListing?.name || 'Unknown Item'}</p>
                  <small>Updated: {formatDate(item.updatedAt)}</small>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const flow = ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'verified'];
const labels = {
  pending: 'Pending',
  assigned: 'Assigned',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  verified: 'Verified',
};

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
};

export default function VolunteerDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState({});
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState('');

  const loadData = async () => {
    setLoading(true);
    const [statsRes, deliveriesRes] = await Promise.all([
      fetch('/api/stats', { cache: 'no-store' }),
      fetch('/api/deliveries', { cache: 'no-store' }),
    ]);
    const [statsData, deliveriesData] = await Promise.all([statsRes.json(), deliveriesRes.json()]);
    setLoading(false);

    if (!statsRes.ok) return showToast(statsData.error || 'Stats failed', 'error');
    if (!deliveriesRes.ok) return showToast(deliveriesData.error || 'Deliveries failed', 'error');

    setStats(statsData.roleStats || {});
    setDeliveries(deliveriesData.deliveries || []);
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const activeDeliveries = useMemo(
    () => deliveries.filter((item) => ['assigned', 'picked_up', 'in_transit'].includes(item.status)),
    [deliveries]
  );

  const getNextStatus = (status) => {
    const idx = flow.indexOf(status);
    return idx >= 0 && idx < flow.length - 1 ? flow[idx + 1] : null;
  };

  const updateDelivery = async (delivery) => {
    const next = getNextStatus(delivery.status);
    if (!next) return;

    setActingId(delivery._id);
    const res = await fetch(`/api/deliveries/${delivery.deliveryId || delivery._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next, note: `Updated by volunteer: ${labels[next]}` }),
    });
    const data = await res.json();
    setActingId('');

    if (!res.ok) {
      showToast(data.error || 'Status update failed', 'error');
      return;
    }

    showToast('Delivery status updated');
    loadData();
  };

  if (user && user.role !== 'volunteer') {
    return (
      <div className="card empty-state">
        <h2>Volunteer dashboard access only</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-stack">
      <header className="dashboard-header card">
        <h1>Volunteer Dashboard</h1>
        <p>Manage assigned deliveries and update pickup-to-drop milestones.</p>
        <Link href="/tracking" className="btn btn-primary">Open Tracking Board</Link>
      </header>

      <section className="dashboard-metrics">
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.totalDeliveries || 0}</strong>
          <span>Total Assigned</span>
        </article>
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.activeDeliveries || 0}</strong>
          <span>Active</span>
        </article>
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.completedDeliveries || 0}</strong>
          <span>Completed</span>
        </article>
      </section>

      <section className="card">
        <h2>Active delivery tasks</h2>
        {activeDeliveries.length === 0 ? (
          <p className="state-text">No active tasks assigned right now.</p>
        ) : (
          <div className="stack">
            {activeDeliveries.map((delivery) => (
              <article key={delivery._id} className="mini-card">
                <div className="mini-head">
                  <h3>{delivery.deliveryId}</h3>
                  <span className={`badge status-${delivery.status}`}>{labels[delivery.status]}</span>
                </div>
                <p><strong>Food:</strong> {delivery.foodListing?.name}</p>
                <p><strong>Pickup:</strong> {delivery.foodListing?.address}</p>
                <p><strong>Drop:</strong> {delivery.ngo?.organization || delivery.ngo?.name}</p>
                <small>Last update: {formatDate(delivery.updatedAt)}</small>
                <div className="inline-actions">
                  {getNextStatus(delivery.status) ? (
                    <button
                      className="btn btn-primary"
                      onClick={() => updateDelivery(delivery)}
                      disabled={actingId === delivery._id}
                    >
                      {actingId === delivery._id
                        ? 'Updating...'
                        : `Mark ${labels[getNextStatus(delivery.status)]}`}
                    </button>
                  ) : (
                    <span className="badge status-verified">Fully Completed</span>
                  )}
                  <Link href={`/tracking?id=${delivery.deliveryId}`} className="btn btn-ghost">View Tracker</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>Delivery history</h2>
        {deliveries.length === 0 ? (
          <p className="state-text">No delivery history found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Food</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.map((item) => (
                  <tr key={item._id}>
                    <td>{item.deliveryId}</td>
                    <td>{item.foodListing?.name}</td>
                    <td><span className={`badge status-${item.status}`}>{labels[item.status]}</span></td>
                    <td>{formatDate(item.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

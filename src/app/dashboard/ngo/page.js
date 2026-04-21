'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
};

export default function NgoDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState({});
  const [requests, setRequests] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [statsRes, requestsRes, deliveriesRes] = await Promise.all([
      fetch('/api/stats', { cache: 'no-store' }),
      fetch('/api/requests', { cache: 'no-store' }),
      fetch('/api/deliveries', { cache: 'no-store' }),
    ]);
    const [statsData, requestsData, deliveriesData] = await Promise.all([
      statsRes.json(),
      requestsRes.json(),
      deliveriesRes.json(),
    ]);
    setLoading(false);

    if (!statsRes.ok) return showToast(statsData.error || 'Stats failed', 'error');
    if (!requestsRes.ok) return showToast(requestsData.error || 'Requests failed', 'error');
    if (!deliveriesRes.ok) return showToast(deliveriesData.error || 'Deliveries failed', 'error');

    setStats(statsData.roleStats || {});
    setRequests(requestsData.requests || []);
    setDeliveries(deliveriesData.deliveries || []);
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  if (user && user.role !== 'ngo') {
    return (
      <div className="card empty-state">
        <h2>NGO dashboard access only</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-stack">
      <header className="dashboard-header card">
        <h1>NGO Dashboard</h1>
        <p>Track your requests and delivery progress from one place.</p>
        <Link href="/browse" className="btn btn-primary">Browse Available Food</Link>
      </header>

      <section className="dashboard-metrics">
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.myRequests || 0}</strong>
          <span>Total Requests</span>
        </article>
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.pendingRequests || 0}</strong>
          <span>Pending</span>
        </article>
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.acceptedRequests || 0}</strong>
          <span>Accepted</span>
        </article>
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.deliveriesReceived || 0}</strong>
          <span>Deliveries Received</span>
        </article>
      </section>

      <section className="card">
        <h2>My food requests</h2>
        {requests.length === 0 ? (
          <p className="state-text">No requests yet. Start by browsing listings.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Donor</th>
                  <th>Status</th>
                  <th>Message</th>
                  <th>Requested At</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr key={request._id}>
                    <td>{request.foodListing?.name}</td>
                    <td>{request.foodListing?.donor?.organization || request.foodListing?.donor?.name}</td>
                    <td><span className={`badge status-${request.status}`}>{request.status}</span></td>
                    <td>{request.message || '-'}</td>
                    <td>{formatDate(request.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Deliveries linked to your requests</h2>
        {deliveries.length === 0 ? (
          <p className="state-text">No deliveries assigned yet.</p>
        ) : (
          <div className="stack">
            {deliveries.map((delivery) => (
              <article className="mini-card" key={delivery._id}>
                <div className="mini-head">
                  <h3>{delivery.deliveryId}</h3>
                  <span className={`badge status-${delivery.status}`}>{delivery.status}</span>
                </div>
                <p><strong>Food:</strong> {delivery.foodListing?.name}</p>
                <p><strong>Volunteer:</strong> {delivery.volunteer?.name || 'Unassigned'}</p>
                <small>Updated: {formatDate(delivery.updatedAt)}</small>
                <Link href={`/tracking?id=${delivery.deliveryId}`} className="btn btn-ghost">Open Tracker</Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

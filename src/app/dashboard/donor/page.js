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

const parseError = async (res) => {
  const data = await res.json().catch(() => ({}));
  return data.error || 'Request failed';
};

export default function DonorDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState({});
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState('');

  const loadData = async () => {
    if (!user?.id) return;
    setLoading(true);

    const [statsRes, listingsRes, requestsRes] = await Promise.all([
      fetch('/api/stats', { cache: 'no-store' }),
      fetch(`/api/food?donor=${user.id}&limit=30`, { cache: 'no-store' }),
      fetch('/api/requests?status=pending', { cache: 'no-store' }),
    ]);

    const [statsData, listingsData, requestsData] = await Promise.all([
      statsRes.json(),
      listingsRes.json(),
      requestsRes.json(),
    ]);
    setLoading(false);

    if (!statsRes.ok) return showToast(statsData.error || 'Failed loading stats', 'error');
    if (!listingsRes.ok) return showToast(listingsData.error || 'Failed loading listings', 'error');
    if (!requestsRes.ok) return showToast(requestsData.error || 'Failed loading requests', 'error');

    setStats(statsData.roleStats || {});
    setListings(listingsData.listings || []);
    setRequests(requestsData.requests || []);
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleRequestAction = async (requestId, status) => {
    setActingId(requestId);
    const res = await fetch(`/api/requests/${requestId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setActingId('');

    if (!res.ok) {
      showToast(await parseError(res), 'error');
      return;
    }

    showToast(`Request ${status}`);
    loadData();
  };

  if (user && user.role !== 'donor' && user.role !== 'admin') {
    return (
      <div className="card empty-state">
        <h2>Donor dashboard access only</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-stack">
      <header className="dashboard-header card">
        <h1>Donor Dashboard</h1>
        <p>Manage your listings and respond to NGO requests.</p>
        <Link href="/donate" className="btn btn-primary">Create New Listing</Link>
      </header>

      <section className="dashboard-metrics">
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.myListings || 0}</strong>
          <span>My Listings</span>
        </article>
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.activeListings || 0}</strong>
          <span>Active Listings</span>
        </article>
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.pendingRequests || 0}</strong>
          <span>Pending Requests</span>
        </article>
        <article className="metric-card card">
          <strong>{loading ? '...' : stats.deliveredListings || 0}</strong>
          <span>Delivered</span>
        </article>
      </section>

      <section className="card">
        <h2>Incoming request queue</h2>
        {requests.length === 0 ? (
          <p className="state-text">No pending requests right now.</p>
        ) : (
          <div className="stack">
            {requests.map((request) => (
              <article className="mini-card" key={request._id}>
                <div className="mini-head">
                  <h3>{request.foodListing?.name}</h3>
                  <span className="badge">Pending</span>
                </div>
                <p><strong>NGO:</strong> {request.ngo?.organization || request.ngo?.name}</p>
                <p><strong>Message:</strong> {request.message || 'No note provided'}</p>
                <small>Requested at: {formatDate(request.createdAt)}</small>
                <div className="inline-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() => handleRequestAction(request._id, 'accepted')}
                    disabled={actingId === request._id}
                  >
                    Accept
                  </button>
                  <button
                    className="btn btn-ghost"
                    onClick={() => handleRequestAction(request._id, 'declined')}
                    disabled={actingId === request._id}
                  >
                    Decline
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>My listings</h2>
        {listings.length === 0 ? (
          <p className="state-text">No listings found. Create your first listing.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Food</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Expiry</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((listing) => (
                  <tr key={listing._id}>
                    <td>{listing.name}</td>
                    <td>{listing.category}</td>
                    <td>{listing.quantity} {listing.unit}</td>
                    <td><span className={`badge status-${listing.status}`}>{listing.status}</span></td>
                    <td>{formatDate(listing.expiryDate)}</td>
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

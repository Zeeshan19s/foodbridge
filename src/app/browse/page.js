'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const categories = ['All', 'Cooked Meals', 'Packaged Food', 'Fresh Produce', 'Bakery Items', 'Beverages'];

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
};

export default function BrowsePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [requestMessage, setRequestMessage] = useState('');
  const [requestingId, setRequestingId] = useState('');

  const canRequest = user && (user.role === 'ngo' || user.role === 'admin');

  const queryUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set('status', 'available');
    if (category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    return `/api/food?${params.toString()}`;
  }, [category, search]);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(queryUrl, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to load listings', 'error');
        return;
      }
      setListings(data.listings || []);
    } finally {
      setLoading(false);
    }
  }, [queryUrl, showToast]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleRequest = async (listingId) => {
    if (!user) {
      showToast('Please sign in to request food', 'error');
      router.push('/auth/login');
      return;
    }
    if (!canRequest) {
      showToast('Only NGOs can request food listings', 'error');
      return;
    }

    setRequestingId(listingId);
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ foodListingId: listingId, message: requestMessage }),
    });
    const data = await res.json();
    setRequestingId('');

    if (!res.ok) {
      showToast(data.error || 'Unable to send request', 'error');
      return;
    }

    showToast('Food request sent successfully');
    setRequestMessage('');
    loadListings();
  };

  return (
    <div className="page-wrap">
      <section className="section">
        <div className="section-head">
          <h1>Browse food listings</h1>
          <p>Find available food donations and request pickup for your NGO.</p>
        </div>

        <div className="toolbar card">
          <label>
            Search
            <input
              type="text"
              placeholder="Search by food name, address, or notes"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="full">
            Request note (optional)
            <input
              type="text"
              placeholder="Add context for donors (time/need/beneficiaries)"
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
            />
          </label>
        </div>

        {loading ? (
          <p className="state-text">Loading listings...</p>
        ) : listings.length === 0 ? (
          <div className="card empty-state">
            <h3>No listings found</h3>
            <p>Try adjusting your filters or check back soon.</p>
          </div>
        ) : (
          <div className="listing-grid">
            {listings.map((listing) => (
              <article className="card listing-card" key={listing._id}>
                <div className="listing-head">
                  <h3>{listing.name}</h3>
                  <span className={`badge status-${listing.status}`}>{listing.status}</span>
                </div>
                <p className="muted">{listing.description || 'No description provided.'}</p>
                <div className="listing-meta">
                  <span><strong>Category:</strong> {listing.category}</span>
                  <span><strong>Quantity:</strong> {listing.quantity} {listing.unit}</span>
                  <span><strong>Expiry:</strong> {formatDate(listing.expiryDate)}</span>
                  <span><strong>Pickup:</strong> {listing.address}</span>
                  <span><strong>Donor:</strong> {listing.donor?.organization || listing.donor?.name}</span>
                </div>
                <div className="listing-actions">
                  {canRequest ? (
                    <button
                      className="btn btn-primary"
                      disabled={requestingId === listing._id}
                      onClick={() => handleRequest(listing._id)}
                    >
                      {requestingId === listing._id ? 'Requesting...' : 'Request Food'}
                    </button>
                  ) : (
                    <Link href={user ? '/dashboard/ngo' : '/auth/login'} className="btn btn-ghost">
                      {user ? 'NGO access required' : 'Sign in to request'}
                    </Link>
                  )}
                  <Link href="/tracking" className="btn btn-ghost">Track Deliveries</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

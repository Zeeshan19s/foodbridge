'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const categories = ['Cooked Meals', 'Packaged Food', 'Fresh Produce', 'Bakery Items', 'Beverages'];
const units = ['Servings', 'KG', 'Pieces', 'Boxes', 'Liters'];

const initialForm = {
  name: '',
  category: 'Cooked Meals',
  quantity: 1,
  unit: 'Servings',
  expiryDate: '',
  address: '',
  description: '',
  image: '',
};

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
};

export default function DonatePage() {
  const { user, loading } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [myListings, setMyListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(true);

  const canDonate = user && (user.role === 'donor' || user.role === 'admin');

  const loadMyListings = async () => {
    if (!user?.id) {
      setLoadingListings(false);
      return;
    }
    setLoadingListings(true);
    const res = await fetch(`/api/food?donor=${user.id}&limit=20`, { cache: 'no-store' });
    const data = await res.json();
    setLoadingListings(false);
    if (!res.ok) {
      showToast(data.error || 'Failed to load your listings', 'error');
      return;
    }
    setMyListings(data.listings || []);
  };

  useEffect(() => {
    loadMyListings();
  }, [user?.id]);

  const handleUpload = async (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);

    setUploading(true);
    const body = new FormData();
    body.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body });
    const data = await res.json();
    setUploading(false);

    if (!res.ok) {
      showToast(data.error || 'Image upload failed', 'error');
      setImagePreview('');
      return;
    }
    setForm((prev) => ({ ...prev, image: data.url }));
    showToast('Image uploaded');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canDonate) {
      showToast('Only donors can create listings', 'error');
      return;
    }
    setSubmitting(true);
    const res = await fetch('/api/food', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, quantity: Number(form.quantity) }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      showToast(data.error || 'Could not create listing', 'error');
      return;
    }
    showToast('Food listing created successfully');
    setForm(initialForm);
    setImagePreview('');
    loadMyListings();
  };

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  if (!loading && !user) {
    return (
      <div className="page-wrap narrow">
        <div className="card empty-state">
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🔒</div>
          <h1>Sign in to donate food</h1>
          <p>Please sign in to create and manage food listings.</p>
          <Link href="/auth/login" className="btn btn-primary">Go to Sign In</Link>
        </div>
      </div>
    );
  }

  if (!loading && !canDonate) {
    return (
      <div className="page-wrap narrow">
        <div className="card empty-state">
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🚫</div>
          <h1>Donor access required</h1>
          <p>This page is available for donor accounts only.</p>
          <Link href="/browse" className="btn btn-ghost">Browse Listings Instead</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <section className="section two-col">

        {/* FORM */}
        <div className="card">
          <h1>Create a food listing</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Share surplus food details so nearby NGOs can request pickup.
          </p>

          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Food name *
              <input type="text" value={form.name} onChange={set('name')} required
                placeholder="e.g. Biryani, Bread loaves, Mixed vegetables" />
            </label>

            <label>
              Category *
              <select value={form.category} onChange={set('category')} required>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>

            <label>
              Quantity *
              <input type="number" min={1} value={form.quantity} onChange={set('quantity')} required />
            </label>

            <label>
              Unit
              <select value={form.unit} onChange={set('unit')}>
                {units.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
              </select>
            </label>

            <label>
              Expiry date & time *
              <input type="datetime-local" value={form.expiryDate} onChange={set('expiryDate')} required />
            </label>

            <label>
              Pickup address *
              <input type="text" value={form.address} onChange={set('address')} required
                placeholder="Full pickup address" />
            </label>

            <label className="full">
              Description
              <textarea rows={3} value={form.description} onChange={set('description')}
                placeholder="Allergens, packaging, pickup window, portion details…" />
            </label>

            {/* IMAGE UPLOAD WITH PREVIEW */}
            <div className="full" style={{ display: 'grid', gap: '0.75rem' }}>
              <label style={{ marginBottom: 0 }}>
                Food photo (optional)
                <input type="file" accept="image/*"
                  onChange={(e) => handleUpload(e.target.files?.[0])}
                  style={{ marginTop: '0.4rem' }} />
              </label>

              {uploading && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  ⏳ Uploading image…
                </p>
              )}

              {imagePreview && !uploading && (
                <div style={{
                  border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                  overflow: 'hidden', position: 'relative',
                }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagePreview} alt="Preview"
                    style={{ width: '100%', height: '180px', objectFit: 'cover', display: 'block' }} />
                  <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0,
                    background: 'rgba(0,0,0,0.55)', color: '#fff',
                    padding: '0.4rem 0.75rem', fontSize: '0.78rem',
                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                  }}>
                    ✅ Image ready
                    <button type="button"
                      onClick={() => { setImagePreview(''); setForm((p) => ({ ...p, image: '' })); }}
                      style={{
                        marginLeft: 'auto', background: 'rgba(255,255,255,0.2)',
                        border: 'none', color: '#fff', borderRadius: '4px',
                        padding: '2px 8px', cursor: 'pointer', fontSize: '0.75rem',
                      }}>
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button className="btn btn-primary btn-full" disabled={submitting || uploading}>
              {submitting ? 'Creating listing…' : '🍱 Create Listing'}
            </button>
          </form>
        </div>

        {/* SIDEBAR */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h2 style={{ marginBottom: '0.25rem' }}>My recent listings</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1rem' }}>
              {myListings.length} listing{myListings.length !== 1 ? 's' : ''} total
            </p>

            {loadingListings ? (
              <p className="state-text">Loading your listings…</p>
            ) : myListings.length === 0 ? (
              <div className="empty-state" style={{ padding: '1.5rem 0' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📦</div>
                <h3>No listings yet</h3>
                <p>Your first listing will appear here once created.</p>
              </div>
            ) : (
              <div className="stack">
                {myListings.map((listing) => (
                  <article key={listing._id} className="mini-card">
                    <div className="mini-head">
                      <h3>{listing.name}</h3>
                      <span className={`badge status-${listing.status}`}>{listing.status}</span>
                    </div>
                    <p><strong>{listing.quantity} {listing.unit}</strong> · {listing.category}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      📍 {listing.address}
                    </p>
                    <small>Expires: {formatDate(listing.expiryDate)}</small>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Tips card */}
          <div className="card" style={{
            background: 'linear-gradient(135deg, var(--primary-soft), #e0f4f2)',
            border: '1px solid #a7f3d0',
          }}>
            <h3 style={{ color: 'var(--primary-strong)', marginBottom: '0.75rem' }}>💡 Listing tips</h3>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: '0.5rem' }}>
              {[
                'Add a photo — it increases request rate significantly',
                'Set an accurate expiry to avoid waste',
                'Include allergen info in description',
                'Mention the pickup time window in address',
              ].map((tip) => (
                <li key={tip} style={{
                  fontSize: '0.85rem', color: 'var(--text-muted)',
                  display: 'flex', gap: '0.5rem', alignItems: 'flex-start',
                }}>
                  <span style={{ color: 'var(--primary)', marginTop: '1px' }}>✓</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

      </section>
    </div>
  );
}

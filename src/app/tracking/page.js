'use client';

import { useEffect, useMemo, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const flow = ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'verified'];

const statusMeta = {
  pending:    { label: 'Pending',     icon: '🕐', color: '#94a3b8' },
  assigned:   { label: 'Assigned',    icon: '👤', color: '#60a5fa' },
  picked_up:  { label: 'Picked Up',   icon: '📦', color: '#f59e0b' },
  in_transit: { label: 'In Transit',  icon: '🚚', color: '#8b5cf6' },
  delivered:  { label: 'Delivered',   icon: '🏁', color: '#10b981' },
  verified:   { label: 'Verified',    icon: '✅', color: '#0f766e' },
};

const formatDate = (value) => {
  try { return new Date(value).toLocaleString(); } catch { return value; }
};

function TrackingInner() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [deliveryId, setDeliveryId] = useState(searchParams.get('id') || '');
  const [delivery, setDelivery] = useState(null);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [note, setNote] = useState('');

  const currentStep = useMemo(() => {
    if (!delivery?.status) return -1;
    return flow.indexOf(delivery.status);
  }, [delivery?.status]);

  const progress = useMemo(() => {
    if (currentStep < 0) return 0;
    return Math.round((currentStep / (flow.length - 1)) * 100);
  }, [currentStep]);

  const nextStatus = useMemo(() => {
    if (currentStep < 0 || currentStep >= flow.length - 1) return null;
    return flow[currentStep + 1];
  }, [currentStep]);

  const canUpdate = user && delivery && ['volunteer', 'ngo', 'admin'].includes(user.role) && nextStatus;

  const loadMyDeliveries = async () => {
    if (!user) return;
    const res = await fetch('/api/deliveries', { cache: 'no-store' });
    const data = await res.json();
    if (res.ok) setMyDeliveries(data.deliveries || []);
  };

  useEffect(() => { loadMyDeliveries(); }, [user?.id]);

  const searchDelivery = async (id) => {
    if (!id?.trim()) return;
    setLoading(true);
    const res = await fetch(`/api/deliveries/${encodeURIComponent(id.trim())}`, { cache: 'no-store' });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setDelivery(null);
      showToast(data.error || 'Delivery not found', 'error');
      return;
    }
    setDelivery(data.delivery);
  };

  const handleStatusUpdate = async () => {
    if (!canUpdate || !nextStatus) return;
    setUpdating(true);
    const ref = delivery.deliveryId || delivery._id;
    const res = await fetch(`/api/deliveries/${encodeURIComponent(ref)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus, note }),
    });
    const data = await res.json();
    setUpdating(false);
    if (!res.ok) {
      showToast(data.error || 'Unable to update status', 'error');
      return;
    }
    showToast('Delivery status updated');
    setNote('');
    searchDelivery(ref);
    loadMyDeliveries();
  };

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) searchDelivery(id);
  }, [searchParams]);

  return (
    <div className="page-wrap">
      <section className="section">
        <div className="section-head">
          <h1>Delivery tracking</h1>
          <p>Track your delivery by ID and monitor each status milestone in real time.</p>
        </div>

        {/* Search bar */}
        <div className="toolbar card">
          <label>
            Delivery ID
            <input
              type="text"
              placeholder="e.g. DEL-1024"
              value={deliveryId}
              onChange={(e) => setDeliveryId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchDelivery(deliveryId)}
            />
          </label>
          <button className="btn btn-primary" onClick={() => searchDelivery(deliveryId)} disabled={loading}>
            {loading ? 'Searching…' : '🔍 Track Delivery'}
          </button>
        </div>

        {/* Quick delivery pills */}
        {myDeliveries.length > 0 && (
          <div className="card quick-list">
            <h3>Your recent deliveries</h3>
            <div className="pill-row">
              {myDeliveries.slice(0, 8).map((item) => {
                const meta = statusMeta[item.status] || {};
                return (
                  <button
                    key={item._id}
                    className="pill-button"
                    onClick={() => {
                      const ref = item.deliveryId || item._id;
                      setDeliveryId(ref);
                      searchDelivery(ref);
                    }}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                  >
                    <span>{meta.icon}</span>
                    {item.deliveryId}
                    <span style={{
                      fontSize: '0.7rem', opacity: 0.7, fontWeight: 400,
                    }}>· {meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!delivery && !loading && (
          <div className="card empty-state">
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🚚</div>
            <h3>No delivery selected</h3>
            <p>Enter a delivery ID above or click one of your recent deliveries to view live details.</p>
          </div>
        )}

        {/* Delivery details */}
        {delivery && (
          <div className="tracker-grid">

            {/* Main info + progress */}
            <article className="card">
              <div className="listing-head" style={{ marginBottom: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                    DELIVERY ID
                  </div>
                  <h2 style={{ margin: 0 }}>{delivery.deliveryId}</h2>
                </div>
                <span className={`badge status-${delivery.status}`}>
                  {statusMeta[delivery.status]?.icon} {statusMeta[delivery.status]?.label}
                </span>
              </div>

              {/* Visual step stepper */}
              <div style={{ margin: '1.25rem 0 1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>
                  {flow.map((step, idx) => {
                    const meta = statusMeta[step];
                    const done = idx <= currentStep;
                    const active = idx === currentStep;
                    const isLast = idx === flow.length - 1;
                    return (
                      <div key={step} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                        {/* Connector line */}
                        {!isLast && (
                          <div style={{
                            position: 'absolute',
                            top: '18px',
                            left: '50%',
                            width: '100%',
                            height: '3px',
                            background: idx < currentStep
                              ? 'linear-gradient(90deg, #14b8a6, #0ea5e9)'
                              : '#e2e8f0',
                            zIndex: 0,
                          }} />
                        )}
                        {/* Circle */}
                        <div style={{
                          width: '38px', height: '38px', borderRadius: '50%',
                          background: done ? (active ? meta.color : '#14b8a6') : '#e2e8f0',
                          border: active ? `3px solid ${meta.color}` : '3px solid transparent',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '1rem', zIndex: 1, position: 'relative',
                          boxShadow: active ? `0 0 0 4px ${meta.color}22` : 'none',
                          transition: 'all 0.3s ease',
                        }}>
                          {done ? (active ? meta.icon : '✓') : '○'}
                        </div>
                        {/* Label */}
                        <div style={{
                          fontSize: '0.65rem', fontWeight: active ? 700 : 500,
                          color: done ? 'var(--text)' : 'var(--text-muted)',
                          textAlign: 'center', marginTop: '0.4rem',
                          lineHeight: 1.3, maxWidth: '52px',
                        }}>
                          {meta.label}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Progress bar */}
                <div className="progress-wrap" style={{ marginTop: '1.25rem' }}>
                  <div className="progress-bar">
                    <span style={{ width: `${progress}%`, transition: 'width 0.6s ease' }} />
                  </div>
                  <small style={{ color: 'var(--text-muted)' }}>{progress}% complete</small>
                </div>
              </div>

              {/* Details */}
              <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '1rem' }}>
                <p><strong>Food:</strong> {delivery.foodListing?.name}</p>
                <p><strong>Donor:</strong> {delivery.donor?.organization || delivery.donor?.name}</p>
                <p><strong>NGO:</strong> {delivery.ngo?.organization || delivery.ngo?.name}</p>
                <p><strong>Volunteer:</strong> {delivery.volunteer?.name || 'Not assigned yet'}</p>
              </div>

              {/* Update status */}
              {canUpdate && (
                <div className="form-grid compact" style={{
                  borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem',
                }}>
                  <h4 style={{ gridColumn: '1 / -1', margin: 0, color: 'var(--text)' }}>
                    Update status → {statusMeta[nextStatus]?.icon} {statusMeta[nextStatus]?.label}
                  </h4>
                  <label className="full">
                    Note (optional)
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Add pickup or transit update…"
                    />
                  </label>
                  <button className="btn btn-primary" onClick={handleStatusUpdate} disabled={updating}>
                    {updating ? 'Updating…' : `Mark as ${statusMeta[nextStatus]?.label}`}
                  </button>
                </div>
              )}
            </article>

            {/* Map UI */}
            <article className="card map-card">
              <h3>Route overview</h3>
              <div className="map-shell">
                <div className="map-dot origin">📍 {delivery.donor?.organization || 'Donor'}</div>
                <div className="map-line" />
                <div className={`map-dot van ${delivery.status === 'in_transit' ? 'active' : ''}`}
                  style={delivery.status === 'in_transit' ? {
                    background: '#dbeafe', borderColor: '#60a5fa',
                    animation: 'pulse 1.5s ease-in-out infinite',
                  } : {}}>
                  🚚 Volunteer
                </div>
                <div className="map-line" />
                <div className={`map-dot destination ${delivery.status === 'delivered' || delivery.status === 'verified' ? 'arrived' : ''}`}
                  style={(delivery.status === 'delivered' || delivery.status === 'verified') ? {
                    background: '#dcfce7', borderColor: '#86efac',
                  } : {}}>
                  🏁 {delivery.ngo?.organization || 'NGO'}
                </div>
              </div>
              {delivery.foodListing?.address && (
                <p className="muted" style={{ fontSize: '0.82rem', textAlign: 'center' }}>
                  📍 {delivery.foodListing.address}
                </p>
              )}
            </article>

            {/* Timeline */}
            <article className="card timeline-card">
              <h3>Delivery timeline</h3>
              {delivery.timeline?.length ? (
                <ul className="timeline">
                  {delivery.timeline.map((entry, idx) => {
                    const meta = statusMeta[entry.status] || {};
                    return (
                      <li key={`${entry.status}-${idx}`}
                        style={{ borderLeftColor: meta.color || '#bfdbfe' }}>
                        <div>
                          <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span>{meta.icon}</span>
                            {meta.label || entry.status}
                          </strong>
                          {entry.note && <p>{entry.note}</p>}
                        </div>
                        <small>{formatDate(entry.timestamp)}</small>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="state-text">Timeline will appear as the delivery progresses.</p>
              )}
            </article>

          </div>
        )}
      </section>
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<div className="page-wrap"><div className="card empty-state"><h2>Loading tracker…</h2></div></div>}>
      <TrackingInner />
    </Suspense>
  );
}

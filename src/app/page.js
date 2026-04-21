'use client';

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';

const fallbackStats = {
  totalDonations: 0,
  totalDelivered: 0,
  totalNGOs: 0,
  totalVolunteers: 0,
  totalKgSaved: 0,
};

const roles = [
  {
    icon: '🍽️',
    title: 'Donors',
    desc: 'Restaurants, hotels, and households list surplus food in under a minute. No waste, no guilt.',
    cta: 'Start Donating',
    href: '/donate',
  },
  {
    icon: '🏥',
    title: 'NGOs',
    desc: 'Discover verified food listings nearby, request pickup, and track deliveries end-to-end.',
    cta: 'Browse Food',
    href: '/browse',
  },
  {
    icon: '🚴',
    title: 'Volunteers',
    desc: 'Accept delivery assignments, update milestones on the go, and make a real difference daily.',
    cta: 'Join as Volunteer',
    href: '/auth/register?role=volunteer',
  },
  {
    icon: '🛡️',
    title: 'Admins',
    desc: 'Verify organisations, manage users, and keep the entire platform healthy and accountable.',
    cta: 'Admin Panel',
    href: '/dashboard/admin',
  },
];

const steps = [
  {
    num: '01',
    icon: '📋',
    title: 'Donor lists surplus food',
    desc: 'Restaurants, hotels, and households create a listing in under a minute — name, quantity, expiry, pickup address, and a photo.',
  },
  {
    num: '02',
    icon: '🤝',
    title: 'NGO requests the listing',
    desc: 'Verified NGOs browse available food and send a request with their pickup requirements instantly.',
  },
  {
    num: '03',
    icon: '✅',
    title: 'Donor approves the request',
    desc: 'The donor reviews incoming requests and accepts the best match. A delivery record is auto-created.',
  },
  {
    num: '04',
    icon: '🚚',
    title: 'Volunteer delivers safely',
    desc: 'Assigned volunteers track pickup and drop with real-time status updates that everyone can see.',
  },
];

const impactNumbers = [
  { value: '10K+', label: 'Meals rescued' },
  { value: '98%', label: 'Delivery success rate' },
  { value: '50+', label: 'Partner NGOs' },
  { value: '200+', label: 'Active volunteers' },
];

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats] = useState(fallbackStats);
  const [loading, setLoading] = useState(true);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetch('/api/stats', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && data.publicStats) setStats(data.publicStats);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const stat = (key) => (loading ? '…' : (stats[key] ?? 0));

  return (
    <div className="page-wrap">

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-copy animate-on-scroll">
          <span className="pill">✨ Reducing food waste with real-time rescue</span>
          <h1>Feed more people.<br />Waste less food.<br />Build impact together.</h1>
          <p>
            FoodBridge connects donors, NGOs, and volunteers to move surplus food
            quickly from source to communities that need it most.
          </p>
          <div className="hero-actions">
            <Link href="/donate" className="btn btn-primary">🍱 Donate Food</Link>
            <Link href="/browse" className="btn btn-ghost">Browse Listings</Link>
          </div>
        </div>

        <div className="hero-visual animate-on-scroll delay-200">
          <div className="floating-badge b1">🟢 40 Servings</div>
          <div className="floating-badge b2">✅ Delivered</div>
          <div className="floating-badge b3">🚚 In Transit</div>
        </div>
      </section>

      {/* ── LIVE STATS ── */}
      <section className="section animate-on-scroll">
        <div className="metric-grid">
          <div className="metric-card card">
            <strong>{stat('totalDonations')}</strong>
            <span>Donations</span>
          </div>
          <div className="metric-card card">
            <strong>{stat('totalDelivered')}</strong>
            <span>Delivered</span>
          </div>
          <div className="metric-card card">
            <strong>{stat('totalNGOs')}</strong>
            <span>NGOs</span>
          </div>
          <div className="metric-card card">
            <strong>{stat('totalVolunteers')}</strong>
            <span>Volunteers</span>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className="section animate-on-scroll">
        <div className="section-head">
          <h2>How FoodBridge works</h2>
          <p>A simple four-step flow designed for speed, transparency, and accountability.</p>
        </div>
        <div className="step-grid">
          {steps.map((step, idx) => (
            <article className={`card step-card animate-on-scroll delay-${(idx + 1) * 100}`} key={step.num} data-num={step.num}>
              <div className="step-icon">{step.icon}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── ROLES ── */}
      <section className="section animate-on-scroll">
        <div className="section-head">
          <h2>Built for every role</h2>
          <p>Each user type gets a purpose-built dashboard and workflow.</p>
        </div>
        <div className="feature-grid">
          {roles.map((role, idx) => (
            <article className={`card animate-on-scroll delay-${(idx + 1) * 100}`} key={role.title} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ fontSize: '2.5rem' }}>{role.icon}</div>
              <h3>{role.title}</h3>
              <p style={{ flex: 1 }}>{role.desc}</p>
              <Link href={role.href} className="btn btn-ghost" style={{ alignSelf: 'flex-start' }}>
                {role.cta} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* ── IMPACT NUMBERS ── */}
      <section className="section animate-on-scroll">
        <div className="section-head">
          <h2>Measured impact</h2>
          <p>Every listing, request, and delivery is tracked and counted.</p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem',
        }}>
          {impactNumbers.map((item, idx) => (
            <div key={item.label} className={`card animate-on-scroll delay-${(idx + 1) * 100}`} style={{
              textAlign: 'center', padding: '2.5rem 1.5rem',
              background: 'linear-gradient(135deg, var(--primary-soft), var(--surface))',
              borderTop: '4px solid var(--primary-strong)',
            }}>
              <strong style={{
                display: 'block', fontSize: '2.5rem', fontWeight: 800,
                color: 'var(--primary-strong)', lineHeight: 1,
              }}>{item.value}</strong>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.75rem', display: 'block', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── DASHBOARD PREVIEW CTA ── */}
      <section className="section animate-on-scroll">
        <div className="card" style={{
          background: 'linear-gradient(135deg, var(--primary-strong) 0%, var(--primary) 100%)',
          color: '#fff', padding: '4rem 3rem',
          display: 'grid', gridTemplateColumns: '1fr auto', gap: '3rem', alignItems: 'center',
          borderRadius: 'var(--radius-lg)'
        }}>
          <div>
            <h2 style={{ color: '#fff', margin: '0 0 1rem 0', fontSize: '2.5rem' }}>Ready to make an impact?</h2>
            <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '1.1rem', maxWidth: '60ch' }}>
              Join hundreds of donors, NGOs, and volunteers already using FoodBridge to
              rescue food and feed communities every day.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '200px' }}>
            <Link
              href={user ? `/dashboard/${user.role}` : '/auth/register'}
              className="btn"
              style={{
                background: '#fff', color: 'var(--primary-strong)',
                fontSize: '1rem', padding: '1rem 2rem'
              }}
            >
              {user ? 'Go to Dashboard' : 'Join Free'}
            </Link>
            <Link
              href="/tracking"
              className="btn"
              style={{
                background: 'rgba(255,255,255,0.1)', color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)',
                fontSize: '1rem', padding: '1rem 2rem'
              }}
            >
              Track a Delivery
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

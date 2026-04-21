'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const demoCredentials = [
  { label: 'Donor Demo', email: 'donor@foodbridge.com', password: 'password123', icon: '🍽️' },
  { label: 'NGO Demo', email: 'ngo@foodbridge.com', password: 'password123', icon: '🏥' },
  { label: 'Volunteer Demo', email: 'volunteer@foodbridge.com', password: 'password123', icon: '🚴' },
  { label: 'Admin Demo', email: 'admin@foodbridge.com', password: 'password123', icon: '🛡️' },
];

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, login } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(`/dashboard/${user.role}`);
    }
  }, [loading, user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await login(form.email, form.password);
    setSubmitting(false);

    if (!result.success) {
      showToast(result.error || 'Login failed', 'error');
      return;
    }

    showToast('Welcome back!', 'success');
    router.push(`/dashboard/${result.user.role}`);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/seed');
      const data = await res.json();
      if (res.ok) {
        showToast(data.message, 'success');
        // Auto-fill admin after seed
        setForm({ email: 'admin@foodbridge.com', password: 'password123' });
      } else {
        showToast(data.error || 'Seeding failed', 'error');
      }
    } catch (err) {
      showToast('Seeding failed', 'error');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="page-wrap narrow">
      <section className="auth-shell">
        <div className="auth-card card">
          <h1>Sign in to FoodBridge</h1>
          <p>Access your dashboard, requests, and live delivery updates.</p>

          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Email Address
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                required
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                required
                minLength={6}
                placeholder="••••••••"
              />
            </label>
            <button className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-meta">
            <span>New to FoodBridge?</span>
            <Link href="/auth/register">Create an account</Link>
          </div>
        </div>

        <div className="auth-side card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 0.5rem 0' }}>Quick demo access</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            Use one-click autofill to test every role. If login fails, you may need to seed the database first.
          </p>
          
          <button 
            onClick={handleSeed} 
            disabled={seeding}
            className="btn btn-full"
            style={{ 
              background: 'var(--primary-strong)', 
              color: 'white',
              marginBottom: '1.5rem'
            }}
          >
            {seeding ? '🌱 Seeding Database...' : '🌱 Seed Demo Data'}
          </button>

          <div className="quick-actions" style={{ flex: 1 }}>
            {demoCredentials.map((item) => (
              <button
                key={item.label}
                type="button"
                className="btn btn-ghost btn-full"
                style={{ justifyContent: 'flex-start', padding: '0.75rem 1rem' }}
                onClick={() => setForm({ email: item.email, password: item.password })}
              >
                <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>{item.icon}</span>
                <span style={{ fontWeight: 600 }}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

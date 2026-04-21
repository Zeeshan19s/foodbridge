'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const roles = [
  { value: 'donor', label: 'Donor' },
  { value: 'ngo', label: 'NGO' },
  { value: 'volunteer', label: 'Volunteer' },
];

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = useMemo(() => {
    const qpRole = searchParams.get('role');
    return roles.some((r) => r.value === qpRole) ? qpRole : 'donor';
  }, [searchParams]);

  const { user, loading, register } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: defaultRole,
    organization: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setForm((prev) => ({ ...prev, role: defaultRole }));
  }, [defaultRole]);

  useEffect(() => {
    if (!loading && user) {
      router.replace(`/dashboard/${user.role}`);
    }
  }, [loading, user, router]);

  const requiresOrg = form.role === 'donor' || form.role === 'ngo';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await register(form);
    setSubmitting(false);

    if (!result.success) {
      showToast(result.error || 'Registration failed', 'error');
      return;
    }

    showToast('Account created successfully');
    router.push(`/dashboard/${result.user.role}`);
  };

  return (
    <div className="page-wrap narrow">
      <section className="auth-shell single">
        <div className="auth-card card">
          <h1>Create your FoodBridge account</h1>
          <p>Join as a donor, NGO, or volunteer and start collaborating.</p>

          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Full name
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                required
                placeholder="Your name"
              />
            </label>
            <label>
              Email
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
                placeholder="Minimum 6 characters"
              />
            </label>
            <label>
              Role
              <select
                value={form.role}
                onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                required
              >
                {roles.map((role) => (
                  <option key={role.value} value={role.value}>{role.label}</option>
                ))}
              </select>
            </label>
            <label>
              Phone
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="+91 XXXXX XXXXX"
              />
            </label>
            <label>
              Organization {requiresOrg ? '*' : '(Optional)'}
              <input
                type="text"
                value={form.organization}
                onChange={(e) => setForm((prev) => ({ ...prev, organization: e.target.value }))}
                required={requiresOrg}
                placeholder={form.role === 'volunteer' ? 'Optional' : 'Organization name'}
              />
            </label>
            <label className="full">
              Address
              <textarea
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                rows={3}
                placeholder="Pickup or operating location"
              />
            </label>
            <button className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-meta">
            <span>Already have an account?</span>
            <Link href="/auth/login">Sign in</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="page-wrap narrow"><div className="card empty-state"><h2>Loading…</h2></div></div>}>
      <RegisterForm />
    </Suspense>
  );
}

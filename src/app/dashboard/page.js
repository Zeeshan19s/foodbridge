'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function DashboardEntryPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/auth/login');
      return;
    }
    router.replace(`/dashboard/${user.role}`);
  }, [loading, user, router]);

  return (
    <div className="card empty-state">
      <h2>Redirecting...</h2>
    </div>
  );
}

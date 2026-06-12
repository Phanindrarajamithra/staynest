'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';

export default function DashboardPage() {
  const { api } = useAuth();
  const { data } = useQuery({
    queryKey: ['my-hostels'],
    queryFn: () => api.hostels.mine(),
  });

  const hostels = data?.data || [];
  const approved = hostels.filter((h) => h.status === 'approved').length;
  const pending = hostels.filter((h) => h.status === 'pending').length;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Total Listings" value={hostels.length} />
        <StatCard label="Approved" value={approved} color="text-green-600" />
        <StatCard label="Pending Review" value={pending} color="text-amber-600" />
      </div>
    </div>
  );
}

function StatCard({ label, value, color = 'text-primary' }: { label: string; value: number; color?: string }) {
  return (
    <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-4xl font-bold mt-2 ${color}`}>{value}</p>
    </div>
  );
}

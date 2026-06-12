'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function AdminDashboardPage() {
  const { api } = useAuth();
  const { data } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.admin.getAnalytics(),
  });

  const analytics = data?.data;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Analytics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Total Users" value={analytics?.totalUsers ?? 0} />
        <StatCard label="Total Hostels" value={analytics?.totalHostels ?? 0} />
        <StatCard label="Students" value={analytics?.usersByRole?.student ?? 0} />
        <StatCard label="Pending Hostels" value={analytics?.hostelsByStatus?.pending ?? 0} color="text-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold mb-4">Top Cities</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analytics?.topCities || []}>
              <XAxis dataKey="city" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#FF385C" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold mb-4">Registrations</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={analytics?.registrationsOverTime || []}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#FF385C" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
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

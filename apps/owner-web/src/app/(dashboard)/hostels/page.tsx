'use client';

import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';

const STATUS_COLORS: Record<string, string> = {
  approved: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function HostelsPage() {
  const { api } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-hostels'],
    queryFn: () => api.hostels.mine(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.hostels.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-hostels'] }),
  });

  const hostels = data?.data || [];

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Hostels</h1>
        <Link href="/hostels/new" className="px-4 py-2 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark">
          Add Hostel
        </Link>
      </div>

      {isLoading ? (
        <p className="text-gray-500">Loading...</p>
      ) : hostels.length === 0 ? (
        <p className="text-gray-500">No listings yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hostels.map((hostel) => (
            <div key={hostel._id} className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900">
              <img
                src={hostel.photos[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c2d0e2?w=400'}
                alt={hostel.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold">{hostel.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${STATUS_COLORS[hostel.status]}`}>
                    {hostel.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{hostel.area}, {hostel.city}</p>
                <p className="text-primary font-bold mt-2">₹{hostel.rent.toLocaleString()}/mo</p>
                <div className="flex gap-2 mt-4">
                  <Link href={`/hostels/${hostel._id}/edit`} className="flex-1 text-center py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm">
                    Edit
                  </Link>
                  <button
                    onClick={() => deleteMutation.mutate(hostel._id)}
                    className="flex-1 py-2 rounded-lg bg-red-50 text-red-600 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';

export default function PendingHostelsPage() {
  const { api } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['pending-hostels'],
    queryFn: () => api.admin.getPendingHostels(),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => api.admin.approve(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pending-hostels'] }),
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => api.admin.reject(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pending-hostels'] }),
  });

  const hostels = data?.data || [];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Pending Approvals</h1>
      {isLoading ? (
        <p className="text-gray-500">Loading...</p>
      ) : hostels.length === 0 ? (
        <p className="text-gray-500">No pending hostels.</p>
      ) : (
        <div className="space-y-6">
          {hostels.map((hostel) => (
            <div key={hostel._id} className="flex gap-6 p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
              <img
                src={hostel.photos[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c2d0e2?w=200'}
                alt={hostel.name}
                className="w-40 h-32 rounded-xl object-cover"
              />
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{hostel.name}</h3>
                <p className="text-sm text-gray-500">{hostel.area}, {hostel.city}</p>
                <p className="text-sm mt-2 line-clamp-2">{hostel.description}</p>
                <p className="text-primary font-bold mt-2">₹{hostel.rent.toLocaleString()}/mo</p>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => approveMutation.mutate(hostel._id)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium"
                >
                  Approve
                </button>
                <button
                  onClick={() => rejectMutation.mutate(hostel._id)}
                  className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

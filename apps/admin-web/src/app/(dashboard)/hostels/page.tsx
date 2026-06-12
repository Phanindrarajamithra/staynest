'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';

export default function AllHostelsPage() {
  const { api } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['all-hostels'],
    queryFn: () => api.admin.getAllHostels(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.admin.deleteHostel(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['all-hostels'] }),
  });

  const hostels = data?.data || [];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">All Hostels</h1>
      {isLoading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 text-left">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Rent</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {hostels.map((h) => (
                <tr key={h._id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-3 px-4 font-medium">{h.name}</td>
                  <td className="py-3 px-4">{h.city}</td>
                  <td className="py-3 px-4">₹{h.rent.toLocaleString()}</td>
                  <td className="py-3 px-4 capitalize">{h.status}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => deleteMutation.mutate(h._id)}
                      className="text-red-600 text-sm hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

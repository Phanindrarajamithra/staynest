'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { FACILITIES } from '@staynest/shared-types';
import { useAuth } from '@/context/AuthContext';

export default function EditHostelPage() {
  const { id } = useParams<{ id: string }>();
  const { api } = useAuth();
  const router = useRouter();
  const [facilities, setFacilities] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    city: '',
    area: '',
    collegeNearby: '',
    rent: '',
    contactNumber: '',
  });

  const { data } = useQuery({
    queryKey: ['hostel', id],
    queryFn: () => api.hostels.get(id),
  });

  useEffect(() => {
    if (data?.data) {
      const h = data.data;
      setForm({
        name: h.name,
        description: h.description,
        city: h.city,
        area: h.area,
        collegeNearby: h.collegeNearby,
        rent: String(h.rent),
        contactNumber: h.contactNumber,
      });
      setFacilities(h.facilities);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: () =>
      api.hostels.update(id, {
        ...form,
        rent: Number(form.rent),
        facilities: facilities as never[],
      }),
    onSuccess: () => router.push('/hostels'),
  });

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Edit Hostel</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="space-y-4"
      >
        {Object.entries(form).map(([key, value]) => (
          <input
            key={key}
            placeholder={key}
            value={value}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent"
          />
        ))}
        <div className="flex flex-wrap gap-2">
          {FACILITIES.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFacilities((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]))}
              className={`px-3 py-1.5 rounded-full text-sm border ${
                facilities.includes(f) ? 'bg-primary text-white border-primary' : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <button type="submit" className="w-full py-3 bg-primary text-white rounded-xl font-semibold">
          Save Changes
        </button>
      </form>
    </div>
  );
}

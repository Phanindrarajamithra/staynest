'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { FACILITIES } from '@staynest/shared-types';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';

const schema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  city: z.string().min(1),
  area: z.string().min(1),
  collegeNearby: z.string().min(1),
  rent: z.number().min(0),
  contactNumber: z.string().min(1),
});

export default function NewHostelPage() {
  const { api } = useAuth();
  const router = useRouter();
  const [photos, setPhotos] = useState<string[]>([]);
  const [facilities, setFacilities] = useState<string[]>([]);
  const [location, setLocation] = useState({ lat: 12.9716, lng: 77.5946 });
  const [form, setForm] = useState({
    name: '',
    description: '',
    city: '',
    area: '',
    collegeNearby: '',
    rent: '',
    contactNumber: '',
  });
  const [error, setError] = useState('');

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  });

  const mutation = useMutation({
    mutationFn: () =>
      api.hostels.create({
        ...form,
        rent: Number(form.rent),
        photos,
        facilities: facilities as never[],
        location,
      }),
    onSuccess: () => router.push('/hostels'),
    onError: (err: unknown) => {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed');
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await api.upload.image(file);
    setPhotos((p) => [...p, res.data.url]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ ...form, rent: Number(form.rent) });
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    mutation.mutate();
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Add Hostel</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        {Object.entries(form).map(([key, value]) => (
          <input
            key={key}
            placeholder={key}
            value={value}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent"
          />
        ))}

        <div>
          <p className="text-sm text-gray-500 mb-2">Facilities</p>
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
        </div>

        <div>
          <p className="text-sm text-gray-500 mb-2">Photos</p>
          <input type="file" accept="image/*" onChange={handleUpload} />
          <div className="flex gap-2 mt-2">
            {photos.map((url, i) => (
              <img key={i} src={url} alt="" className="w-20 h-20 rounded-lg object-cover" />
            ))}
          </div>
        </div>

        {isLoaded && (
          <div>
            <p className="text-sm text-gray-500 mb-2">Location (click map to set pin)</p>
            <GoogleMap
              mapContainerStyle={{ width: '100%', height: 300, borderRadius: 16 }}
              center={location}
              zoom={14}
              onClick={(e) => {
                if (e.latLng) setLocation({ lat: e.latLng.lat(), lng: e.latLng.lng() });
              }}
            >
              <Marker position={location} />
            </GoogleMap>
          </div>
        )}

        <button type="submit" disabled={mutation.isPending} className="w-full py-3 bg-primary text-white rounded-xl font-semibold">
          {mutation.isPending ? 'Submitting...' : 'Submit for Approval'}
        </button>
      </form>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';

export default function StoresPage() {
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStores = async () => {
      const { data, error } = await supabase
        .from('stores')
        .select('id, name, description');

      if (error) {
        console.error('Error loading stores:', error.message);
        setStores([]);
      } else {
        setStores(data || []);
      }
      setLoading(false);
    };

    loadStores();
  }, []);

  if (loading) return <p className="p-10">Loading stores...</p>;

  return (
    <div className="p-10 space-y-6">
      <h1 className="text-2xl font-bold">All Stores</h1>

      {stores.length === 0 ? (
        <p>No stores available</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {stores.map((store) => (
            <div key={store.id} className="border p-4 rounded shadow">
              <h2 className="font-bold text-lg">{store.name}</h2>
              <p>{store.description}</p>
              <Link
                href={`/store/${store.id}`}
                className="inline-block mt-2 text-green-600 font-semibold"
              >
                View Products
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

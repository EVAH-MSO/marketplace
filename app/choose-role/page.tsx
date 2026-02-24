'use client';

import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function ChooseRole() {
  const router = useRouter();

  const chooseRole = async (role: 'owner' | 'customer') => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    // Optionally save role to profiles table (optional)
    await supabase
      .from('profiles')
      .upsert({ id: userData.user.id, role: role });

    // Redirect based on role
    if (role === 'owner') router.push('/dashboard');
    else router.push('/stores'); // page that lists all stores
  };

  return (
    <div className="p-10 flex flex-col gap-4 items-center">
      <h1 className="text-2xl font-bold">Welcome! Choose your role:</h1>
      <button
        className="bg-black text-white px-4 py-2 rounded w-48"
        onClick={() => chooseRole('owner')}
      >
        I want to create a store
      </button>
      <button
        className="bg-green-600 text-white px-4 py-2 rounded w-48"
        onClick={() => chooseRole('customer')}
      >
        I want to shop
      </button>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };

    checkUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-10">
      <h1 className="text-4xl font-bold">Multi-Vendor Marketplace</h1>

      {!user ? (
        <div className="flex gap-4">
          <button
            onClick={() => router.push('/signup')}
            className="bg-black text-white px-6 py-2 rounded"
          >
            Sign Up
          </button>

          <button
            onClick={() => router.push('/login')}
            className="border px-6 py-2 rounded"
          >
            Login
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <p>Welcome, {user.email}</p>

          <button
            onClick={() => router.push('/dashboard')}
            className="bg-black text-white px-6 py-2 rounded"
          >
            Go to Dashboard
          </button>

          <button onClick={handleLogout} className="border px-6 py-2 rounded">
            Logout
          </button>
        </div>
      )}
    </main>
  );
}

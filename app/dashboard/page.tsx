'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();
  const [store, setStore] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStoreAndProducts = async () => {
      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        router.push('/login');
        return;
      }

      const { data: storeData, error: storeError } = await supabase
        .from('stores')
        .select('*, products(*)')
        .eq('owner_id', userData.user.id)
        .maybeSingle();

      if (storeError) console.error('Error loading store:', storeError.message);
      else {
        setStore(storeData);

        if (storeData) {
          const { data: productData, error: productError } = await supabase
            .from('products')
            .select('*')
            .eq('store_id', storeData.id);

          if (productError)
            console.error('Error loading products:', productError.message);
          else if (productData) {
            const productsWithUrls = await Promise.all(
              productData.map(async (p) => {
                let publicUrl: string | null = null;
                if (p.image_path) {
                  const { data: urlData, error } = await supabase.storage
                    .from('product-images')
                    .createSignedUrl(p.image_path, 3600);
                  if (!error) publicUrl = urlData?.signedUrl ?? null;
                }
                return { ...p, publicUrl };
              }),
            );
            setProducts(productsWithUrls);
          }
        }
      }
      setLoading(false);
    };

    loadStoreAndProducts();
  }, [router]);

  if (loading)
    return <p className="p-10 text-gray-500">Loading dashboard...</p>;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl md:text-4xl font-bold text-indigo-700">
        Dashboard
      </h1>

      {!store ? (
        <button
          onClick={() => router.push('/create-store')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition"
        >
          Create Your Store
        </button>
      ) : (
        <div className="space-y-6">
          {/* Store Info */}
          <div className="border rounded-lg p-4 bg-white shadow-sm">
            <h2 className="text-2xl font-semibold text-gray-800">
              {store.name}
            </h2>
            <p className="text-gray-600">{store.description}</p>
          </div>

          {/* Add Product Button */}
          <button
            onClick={() => router.push('/add-product')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition"
          >
            Add Product
          </button>

          {/* Products Grid */}
          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="card flex flex-col bg-white rounded-lg shadow-md hover:shadow-xl transition p-4"
                >
                  {product.publicUrl ? (
                    <img
                      src={product.publicUrl}
                      alt={product.name}
                      className="w-full h-48 object-contain mb-4 rounded"
                    />
                  ) : (
                    <div className="h-48 bg-gray-100 mb-4 flex items-center justify-center rounded text-gray-400">
                      No Image
                    </div>
                  )}
                  <h3 className="font-bold text-lg text-gray-800">
                    {product.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-2">
                    {product.description}
                  </p>
                  <p className="text-indigo-600 font-semibold mb-2">
                    ${product.price}
                  </p>
                  <p className="text-gray-500 text-sm mb-2">
                    Stock: {product.stock}
                  </p>

                  {/* Publish toggle */}
                  <div className="mt-auto flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={product.published || false}
                      onChange={async (e) => {
                        const { error } = await supabase
                          .from('products')
                          .update({ published: e.target.checked })
                          .eq('id', product.id);
                        if (!error) {
                          setProducts((prev) =>
                            prev.map((p) =>
                              p.id === product.id
                                ? { ...p, published: e.target.checked }
                                : p,
                            ),
                          );
                        }
                      }}
                    />
                    <label
                      className={`font-semibold ${
                        product.published ? 'text-green-600' : 'text-gray-500'
                      }`}
                    >
                      {product.published ? 'Published' : 'Unpublished'}
                    </label>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No products yet</p>
          )}
        </div>
      )}
    </div>
  );
}

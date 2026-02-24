'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { useCart } from '@/context/CartContext';

export default function StorePage() {
  const params = useParams();
  const storeId = params.id; // dynamic store ID
  const { addToCart } = useCart();

  const [store, setStore] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStoreAndProducts = async () => {
      // 1️⃣ Load store info
      const { data: storeData } = await supabase
        .from('stores')
        .select('*')
        .eq('id', storeId)
        .maybeSingle();

      setStore(storeData);

      // 2️⃣ Load published products for this store
      const { data: productData } = await supabase
        .from('products')
        .select('*')
        .eq('store_id', storeId)
        .eq('published', true);

      if (productData) {
        // 3️⃣ Generate signed URLs for private images
        const productsWithUrls = await Promise.all(
          productData.map(async (p) => {
            let publicUrl: string | null = null;
            if (p.image_path) {
              const { data: urlData, error } = await supabase.storage
                .from('product-images')
                .createSignedUrl(p.image_path, 3600); // 1 hour
              if (!error) publicUrl = urlData?.signedUrl ?? null;
            }
            return { ...p, publicUrl };
          }),
        );

        setProducts(productsWithUrls);
      }

      setLoading(false);
    };

    loadStoreAndProducts();
  }, [storeId]);

  if (loading) return <p className="p-10">Loading store...</p>;
  if (!store) return <p className="p-10">Store not found</p>;

  return (
    <div className="p-10 space-y-6">
      <h1 className="text-2xl font-bold">{store.name}</h1>
      <p>{store.description}</p>

      {products.length === 0 ? (
        <p>No products yet</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
          {products.map((product) => (
            <div key={product.id} className="border p-3 rounded flex flex-col">
              {product.publicUrl && (
                <img
                  src={product.publicUrl}
                  alt={product.name}
                  className="w-full h-48 object-cover mb-2 rounded"
                />
              )}
              <h3 className="font-bold">{product.name}</h3>
              <p>{product.description}</p>
              <p>Price: ${product.price}</p>
              <p>Stock: {product.stock}</p>
              <button
                className="mt-auto bg-green-600 text-white px-3 py-1 rounded"
                onClick={() =>
                  addToCart({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    quantity: 1,
                  })
                }
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

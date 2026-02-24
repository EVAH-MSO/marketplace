'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useCart } from '@/context/CartContext';
import { useParams } from 'next/navigation';

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  category?: string | null;
  image_path?: string | null;
  publicUrl?: string | null;
};

export default function Storefront() {
  const params = useParams();
  const { cart, addToCart, total } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<'newest' | 'priceAsc' | 'priceDesc'>(
    'newest',
  );
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 6; // Number of products per page

  // Load categories
  const loadCategories = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('category')
      .neq('category', null);
    if (!error && data) {
      const unique = Array.from(
        new Set(data.map((p) => p.category).filter(Boolean)),
      );
      setCategories(unique as string[]);
    }
  };

  // Load products with pagination, sorting, and search
  const loadProducts = async () => {
    setLoading(true);

    let query = supabase
      .from('products')
      .select('id, name, description, price, stock, category, image_path', {
        count: 'exact',
      })
      .eq('published', true);

    if (search) query = query.ilike('name', `%${search}%`);
    if (category) query = query.eq('category', category);

    // Sorting
    switch (sort) {
      case 'priceAsc':
        query = query.order('price', { ascending: true });
        break;
      case 'priceDesc':
        query = query.order('price', { ascending: false });
        break;
      default:
        query = query.order('id', { ascending: false });
    }

    // Pagination
    const from = (page - 1) * pageSize;
    const to = page * pageSize - 1;
    query = query.range(from, to);

    const { data, count, error } = await query;

    if (!error && data) {
      const withUrls = await Promise.all(
        data.map(async (p) => {
          let publicUrl: string | null = null;
          if (p.image_path) {
            try {
              const { data: urlData, error: urlError } = await supabase.storage
                .from('product-images')
                .createSignedUrl(p.image_path, 3600);
              if (!urlError) publicUrl = urlData?.signedUrl ?? null;
            } catch {}
          }
          return { ...p, publicUrl };
        }),
      );
      setProducts(withUrls);
      setTotalPages(Math.ceil((count || 0) / pageSize));
    }

    setLoading(false);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // Reload products whenever search, category, sort, or page changes
  useEffect(() => {
    loadProducts();
  }, [search, category, sort, page]);

  if (loading) return <p className="p-10">Loading products...</p>;

  return (
    <div className="p-10 space-y-6">
      <h1 className="text-2xl font-bold">Marketplace</h1>

      {/* Cart Info */}
      <div className="mb-4 border p-3 rounded bg-gray-50">
        <p className="font-semibold text-indigo-600">
          Cart Items: {cart.reduce((sum, i) => sum + i.quantity, 0)}
        </p>
        <p className="font-semibold text-indigo-600">
          Total: ${total.toFixed(2)}
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <input
          type="text"
          placeholder="Search products..."
          className="border p-2 rounded flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border p-2 rounded"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1); // Reset page when changing filter
          }}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          className="border p-2 rounded"
          value={sort}
          onChange={(e) => setSort(e.target.value as any)}
        >
          <option value="newest">Newest</option>
          <option value="priceAsc">Price Low → High</option>
          <option value="priceDesc">Price High → Low</option>
        </select>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <p>No products found</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="border p-3 rounded flex flex-col shadow hover:shadow-lg transition"
            >
              {p.publicUrl ? (
                <img
                  src={p.publicUrl}
                  alt={p.name}
                  className="w-full h-48 object-cover mb-2 rounded"
                />
              ) : (
                <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400 mb-2 rounded">
                  No Image
                </div>
              )}
              <h3 className="font-bold">{p.name}</h3>
              <p>{p.description}</p>
              <p>Price: ${p.price}</p>
              <p>Stock: {p.stock}</p>
              <button
                className="mt-auto bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
                onClick={() =>
                  addToCart({
                    id: p.id,
                    name: p.name,
                    price: p.price,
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex gap-2 justify-center mt-6">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Prev
          </button>
          <span className="px-3 py-1 border rounded">
            {page} / {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

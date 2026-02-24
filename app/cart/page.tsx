'use client';

import { useCart } from '@/context/CartContext';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, total, clearCart } = useCart();

  if (cart.length === 0)
    return (
      <div className="p-10">
        <h1 className="text-2xl font-bold">Your Cart</h1>
        <p className="mt-4">Your cart is empty</p>
      </div>
    );

  return (
    <div className="p-10 space-y-6">
      <h1 className="text-2xl font-bold">Your Cart</h1>
      <div className="space-y-4">
        {cart.map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center border p-3 rounded"
          >
            <div>
              <h2 className="font-bold">{item.name}</h2>
              <p>${item.price}</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={item.quantity}
                min={1}
                onChange={(e) =>
                  updateQuantity(item.id, parseInt(e.target.value))
                }
                className="border p-1 w-16"
              />
              <button
                className="text-red-600 font-bold"
                onClick={() => removeFromCart(item.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xl font-bold">Total: ${total.toFixed(2)}</p>
      <div className="flex gap-4">
        <button
          className="bg-green-600 text-white px-4 py-2 rounded"
          onClick={() => alert('Checkout mocked!')}
        >
          Checkout
        </button>
        <button
          className="bg-gray-400 text-white px-4 py-2 rounded"
          onClick={clearCart}
        >
          Clear Cart
        </button>
      </div>
    </div>
  );
}

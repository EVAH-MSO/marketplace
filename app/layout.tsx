import './globals.css';
import { CartProvider } from '@/context/CartContext'; // ✅ import this

export const metadata = {
  title: 'My Marketplace',
  description: 'Next.js + Supabase Store',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          {' '}
          {/* ✅ Wrap children */}
          {children}
        </CartProvider>
      </body>
    </html>
  );
}

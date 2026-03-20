"use client"

import { useCart } from '@/hooks/useCart'
import { removeFromCart, updateQuantity } from '@/lib/cart'
import Link from 'next/link'
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react'

export default function CartPage() {
  const { cart, totalPrice, totalItems } = useCart()

  if (totalItems === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-3xl font-bold mb-4">Your cart is empty</h1>
        <p className="text-gray-500 mb-8">Looks like you haven't added anything yet.</p>
        <Link 
          href="/"
          className="px-8 py-3 rounded-full text-white font-bold"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          Start Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
       <nav className="bg-white border-b px-4 py-4 mb-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>Store</Link>
          <Link href="/" className="text-gray-600 font-medium">Continue Shopping</Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-extrabold mb-8">Your Cart ({totalItems})</h1>

        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden mb-8">
          <ul className="divide-y">
            {cart.map((item) => (
              <li key={item.id} className="p-6 flex items-center gap-6">
                <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">📦</div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{item.title}</h3>
                  <p className="text-gray-500 font-medium" style={{ color: 'var(--color-primary)' }}>
                    ${item.price.toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                  <button 
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-2 hover:bg-white rounded-md transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="font-bold w-6 text-center">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-2 hover:bg-white rounded-md transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="text-red-500 hover:text-red-700 p-2"
                >
                  <Trash2 size={20} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm border">
          <div className="flex justify-between items-center mb-6">
            <span className="text-xl text-gray-500">Subtotal</span>
            <span className="text-3xl font-extrabold">${totalPrice.toFixed(2)}</span>
          </div>
          <Link 
            href="/checkout"
            className="flex items-center justify-center gap-3 w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Checkout with COD <ArrowRight size={20} />
          </Link>
          <p className="text-center text-sm text-gray-500 mt-4">
            Cash on Delivery only. You will pay when you receive your order.
          </p>
        </div>
      </main>
    </div>
  )
}

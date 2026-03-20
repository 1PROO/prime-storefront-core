"use client"

import { addToCart } from '@/lib/cart'
import { useState } from 'react'

export default function AddToCartButton({ item }: { item: any }) {
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    addToCart(item, 1)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <button
      onClick={handleAdd}
      className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all transform active:scale-95 ${added ? 'bg-green-500' : ''}`}
      style={{ backgroundColor: added ? undefined : 'var(--color-primary)' }}
    >
      {added ? '✓ Added to Cart' : 'Add to Cart'}
    </button>
  )
}

"use client"

import { useState, useEffect } from 'react'
import { getCart, CartItem } from '../lib/cart'

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    setCart(getCart())
    
    const handleStorage = () => setCart(getCart())
    window.addEventListener('cart_updated', handleStorage)
    
    return () => window.removeEventListener('cart_updated', handleStorage)
  }, [])

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0)
  const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0)

  // Avoid hydration mismatch by rendering 0 initially on server
  if (!isClient) return { cart: [], totalItems: 0, totalPrice: 0 }

  return { cart, totalItems, totalPrice }
}

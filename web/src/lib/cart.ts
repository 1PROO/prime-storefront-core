export interface CartItem {
  id: number;
  title: string;
  price: number;
  image_url: string;
  quantity: number;
  meta_data: any;
}

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem('store_cart')
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function addToCart(item: Omit<CartItem, 'quantity'>, quantity: number = 1) {
  const cart = getCart()
  const existing = cart.find(i => i.id === item.id)
  if (existing) {
    existing.quantity += quantity
  } else {
    cart.push({ ...item, quantity })
  }
  localStorage.setItem('store_cart', JSON.stringify(cart))
  window.dispatchEvent(new Event('cart_updated'))
}

export function updateQuantity(id: number, quantity: number) {
  let cart = getCart()
  const item = cart.find(i => i.id === id)
  if (item) {
    item.quantity = quantity
    if (quantity <= 0) {
      cart = cart.filter(i => i.id !== id)
    }
    localStorage.setItem('store_cart', JSON.stringify(cart))
    window.dispatchEvent(new Event('cart_updated'))
  }
}

export function removeFromCart(id: number) {
  let cart = getCart()
  cart = cart.filter(i => i.id !== id)
  localStorage.setItem('store_cart', JSON.stringify(cart))
  window.dispatchEvent(new Event('cart_updated'))
}

export function clearCart() {
  localStorage.removeItem('store_cart')
  window.dispatchEvent(new Event('cart_updated'))
}

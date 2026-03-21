"use client"

import { useCart } from '@/hooks/useCart'
import { clearCart } from '@/lib/cart'
import { fetchApi } from '@/lib/api'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle2, ChevronRight, Home } from 'lucide-react'

function CheckoutContent() {
  const { cart, totalPrice } = useCart()
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const [isService, setIsService] = useState(false)
  const [serviceItem, setServiceItem] = useState<any>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    notes: ''
  })

  useEffect(() => {
    const type = searchParams.get('type')
    const itemId = searchParams.get('item_id')
    
    if (type === 'service' && itemId) {
      setIsService(true)
      fetchApi<any>(`/items/${itemId}`).then(setServiceItem)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const payload = {
        customer_details: {
          name: form.name,
          phone: form.phone,
          address: form.address
        },
        order_type: isService ? 'service_request' : 'purchase',
        items: isService ? [serviceItem] : cart,
        total_amount: isService ? 0 : totalPrice,
        notes: form.notes
      }

      await fetchApi('/orders', {
        method: 'POST',
        body: JSON.stringify(payload)
      })

      if (!isService) clearCart()
      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50 text-center">
        <div className="bg-white p-12 rounded-3xl shadow-xl w-full max-w-lg">
          <CheckCircle2 color="var(--color-primary)" size={80} className="mx-auto mb-6" />
          <h1 className="text-4xl font-extrabold mb-4">Request Sent!</h1>
          <p className="text-xl text-gray-600 mb-8 px-6">
            Thank you, <strong>{form.name}</strong>. We received your request and will contact you at <strong>{form.phone}</strong> shortly.
          </p>
          <div className="space-y-4">
             <Link 
              href="/"
              className="flex items-center justify-center gap-3 w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg hover:opacity-90 transition-opacity"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <Home size={20} /> Return Home
            </Link>
            <Link 
              href={`https://wa.me/${form.phone.replace(/[^0-9]/g, '')}`}
              className="block w-full text-blue-600 font-bold hover:underline"
            >
              Message us on WhatsApp
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto lg:grid lg:grid-cols-12 lg:gap-12">
        
        {/* Mobile Header / Summary */}
        <div className="lg:hidden mb-8">
           <Link href="/" className="text-2xl font-bold mb-4 block" style={{ color: 'var(--color-primary)' }}>Store</Link>
           <h1 className="text-3xl font-bold mb-2">Checkout</h1>
           <div className="bg-white p-4 rounded-xl shadow-sm border">
             <div className="flex justify-between font-bold">
               <span>Total to pay (COD):</span>
               <span>${totalPrice.toFixed(2)}</span>
             </div>
           </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-8 shadow-xl border overflow-hidden">
          <h1 className="hidden lg:block text-3xl font-extrabold mb-8">Complete Your Request</h1>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="bg-red-100 text-red-700 p-4 rounded-xl font-medium border border-red-200">{error}</div>}
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-all"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
                <input 
                  type="tel" 
                  required
                  value={form.phone}
                  onChange={e => setForm({...form, phone: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-all"
                  placeholder="0123456789"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Full Address (for delivery)</label>
                <textarea 
                  required
                  rows={3}
                  value={form.address}
                  onChange={e => setForm({...form, address: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-all"
                  placeholder="Your complete address..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Notes (Optional)</label>
                <textarea 
                  rows={2}
                  value={form.notes}
                  onChange={e => setForm({...form, notes: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-all"
                  placeholder="Additional delivery instructions..."
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-3 w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              {loading ? 'Processing...' : (isService ? 'Send Service Request' : 'Place COD Order')}
              <ChevronRight size={20} />
            </button>
          </form>
        </div>

        {/* Sidebar Summary */}
        <div className="hidden lg:block lg:col-span-5">
           <div className="bg-white rounded-3xl p-8 shadow-xl border sticky top-12">
              <h2 className="text-xl font-bold mb-6 border-b pb-4">Order Summary</h2>
              
              <div className="max-h-80 overflow-y-auto mb-6 pr-2 space-y-4">
                {isService ? (
                  serviceItem && (
                    <div className="flex gap-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0">
                        {serviceItem.image_url && <img src={serviceItem.image_url} className="w-full h-full object-cover rounded-lg" />}
                      </div>
                      <div>
                        <p className="font-bold leading-tight">{serviceItem.title}</p>
                        <p className="text-sm text-green-600">Service Request</p>
                      </div>
                    </div>
                  )
                ) : (
                  cart.map(item => (
                    <div key={item.id} className="flex gap-4">
                       <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0">
                        {item.image_url && <img src={item.image_url} className="w-full h-full object-cover rounded-lg" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold leading-tight">{item.title}</p>
                        <p className="text-sm text-gray-500">{item.quantity} x ${item.price.toFixed(2)}</p>
                      </div>
                      <p className="font-bold text-sm">${(item.quantity * item.price).toFixed(2)}</p>
                    </div>
                  ))
                )}
              </div>

              {!isService && (
                <div className="border-t pt-6 space-y-3">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Shipping</span>
                    <span className="text-green-600 font-bold uppercase tracking-wider text-xs">Free</span>
                  </div>
                  <div className="flex justify-between items-center text-2xl font-black pt-2 border-t mt-4">
                    <span>Total</span>
                    <span style={{ color: 'var(--color-primary)' }}>${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              )}
           </div>
        </div>

      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-bold text-gray-400">Loading Checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  )
}

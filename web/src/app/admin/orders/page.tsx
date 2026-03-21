"use client"

import { useEffect, useState } from "react"
import { fetchApi } from "@/lib/api"
import { Eye, ChevronDown } from "lucide-react"

interface Order {
  id: number
  customer_details: Record<string, any>
  total_amount: number
  status: string
  items: any[]
  order_type: 'purchase' | 'service_request'
  notes: string | null
  created_at: string
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  contacted: 'bg-teal-100 text-teal-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'purchase' | 'service_request'>('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const loadOrders = async () => {
    try {
      const data = await fetchApi<Order[]>('/orders')
      setOrders(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadOrders() }, [])

  const updateStatus = async (id: number, status: string) => {
    try {
      await fetchApi(`/orders/${id}/status`, {
        method: 'PUT', body: JSON.stringify({ status })
      })
      loadOrders()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const filtered = filter === 'all' ? orders : orders.filter(o => o.order_type === filter)

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Orders & Leads</h2>
          <div className="mt-2 flex gap-2">
            {(['all', 'purchase', 'service_request'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-sm ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                {f === 'all' ? 'All' : f === 'purchase' ? 'Orders (COD)' : 'Service Leads'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-white shadow-sm overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">#</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date</th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filtered.map(order => (
              <tr key={order.id}>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{order.id}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                  {order.customer_details?.name || 'N/A'}
                  <div className="text-xs text-gray-500">{order.customer_details?.phone || ''}</div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${order.order_type === 'purchase' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                    {order.order_type === 'purchase' ? 'COD Order' : 'Service Lead'}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                  {order.order_type === 'purchase' ? `$${order.total_amount.toFixed(2)}` : '—'}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  <div className="relative inline-block">
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className={`rounded-full px-3 py-1 text-xs font-medium appearance-none pr-6 cursor-pointer ${statusColors[order.status] || 'bg-gray-100 text-gray-800'}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="contacted">Contacted</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                  <button onClick={() => setSelectedOrder(order)} className="text-blue-600 hover:text-blue-800"><Eye size={16} /></button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400">No orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40" onClick={() => setSelectedOrder(null)}>
          <div className="h-full w-full max-w-md bg-white p-6 shadow-xl overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Order #{selectedOrder.id}</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-500 hover:text-gray-700 text-xl">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Customer Details</h4>
                <pre className="mt-1 rounded bg-gray-50 p-3 text-sm">{JSON.stringify(selectedOrder.customer_details, null, 2)}</pre>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Items</h4>
                <pre className="mt-1 rounded bg-gray-50 p-3 text-sm">{JSON.stringify(selectedOrder.items, null, 2)}</pre>
              </div>
              {selectedOrder.notes && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Notes</h4>
                  <p className="mt-1 text-sm text-gray-900">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

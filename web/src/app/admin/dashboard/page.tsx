"use client"

import { useEffect, useState } from "react"
import { fetchApi } from "@/lib/api"
import { ShoppingBag, Package, List, DollarSign } from "lucide-react"

export default function DashboardPage() {
  const [stats, setStats] = useState({
    orders: 0,
    items: 0,
    categories: 0,
    revenue: 0
  })
  
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        const [orders, items, categories] = await Promise.all([
          fetchApi<any[]>('/orders'),
          fetchApi<any[]>('/items'),
          fetchApi<any[]>('/categories')
        ])
        
        const revenue = orders
          .filter(o => o.order_type === 'purchase' && o.status !== 'cancelled')
          .reduce((sum, o) => sum + (o.total_amount || 0), 0)

        setStats({
          orders: orders.length,
          items: items.length,
          categories: categories.length,
          revenue
        })
      } catch (err) {
        console.error("Failed to load dashboard stats", err)
      } finally {
        setLoading(false)
      }
    }
    
    loadStats()
  }, [])

  if (loading) return <div>Loading dashboard...</div>

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-500">Welcome back. Here is your store summary.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center rounded-lg bg-white p-6 shadow-sm">
          <div className="rounded-full bg-blue-100 p-3 text-blue-600">
            <ShoppingBag size={24} />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Total Orders/Leads</p>
            <p className="text-2xl font-semibold text-gray-900">{stats.orders}</p>
          </div>
        </div>

        <div className="flex items-center rounded-lg bg-white p-6 shadow-sm">
          <div className="rounded-full bg-green-100 p-3 text-green-600">
            <DollarSign size={24} />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Estimated Revenue</p>
            <p className="text-2xl font-semibold text-gray-900">${stats.revenue.toFixed(2)}</p>
          </div>
        </div>

        <div className="flex items-center rounded-lg bg-white p-6 shadow-sm">
          <div className="rounded-full bg-purple-100 p-3 text-purple-600">
            <Package size={24} />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Active Items</p>
            <p className="text-2xl font-semibold text-gray-900">{stats.items}</p>
          </div>
        </div>

        <div className="flex items-center rounded-lg bg-white p-6 shadow-sm">
          <div className="rounded-full bg-orange-100 p-3 text-orange-600">
            <List size={24} />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Categories</p>
            <p className="text-2xl font-semibold text-gray-900">{stats.categories}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { fetchApi } from "@/lib/api"
import { Plus, Pencil, Trash2, X } from "lucide-react"

interface Item {
  id: number
  title: string
  description: string
  price: number
  type: 'product' | 'service'
  meta_data: Record<string, any>
  category_id: number | null
  category_name: string | null
  image_url: string | null
  is_active: number
}

interface Category { id: number; name: string; slug: string }

const emptyItem = { title: '', description: '', price: 0, type: 'product' as 'product' | 'service', meta_data: {} as Record<string, any>, category_id: null as number | null, image_url: '', is_active: 1 }

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Item | null>(null)
  const [form, setForm] = useState(emptyItem)
  const [metaKey, setMetaKey] = useState('')
  const [metaValue, setMetaValue] = useState('')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'all' | 'product' | 'service'>('all')

  const loadData = async () => {
    try {
      const [itemsData, catsData] = await Promise.all([
        fetchApi<Item[]>('/items'),
        fetchApi<Category[]>('/categories')
      ])
      setItems(itemsData)
      setCategories(catsData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const payload = { ...form, price: Number(form.price) }
      if (editing) {
        await fetchApi(`/items/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) })
      } else {
        await fetchApi('/items', { method: 'POST', body: JSON.stringify(payload) })
      }
      setShowForm(false)
      setEditing(null)
      setForm(emptyItem)
      loadData()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this item?')) return
    try {
      await fetchApi(`/items/${id}`, { method: 'DELETE' })
      loadData()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const openEdit = (item: Item) => {
    setEditing(item)
    setForm({
      title: item.title, description: item.description || '', price: item.price,
      type: item.type, meta_data: item.meta_data || {},
      category_id: item.category_id, image_url: item.image_url || '', is_active: item.is_active
    })
    setShowForm(true)
  }

  const addMeta = () => {
    if (!metaKey) return
    setForm({ ...form, meta_data: { ...form.meta_data, [metaKey]: metaValue } })
    setMetaKey('')
    setMetaValue('')
  }

  const removeMeta = (key: string) => {
    const copy = { ...form.meta_data }
    delete copy[key]
    setForm({ ...form, meta_data: copy })
  }

  const filtered = filter === 'all' ? items : items.filter(i => i.type === filter)

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Items</h2>
          <div className="mt-2 flex gap-2">
            {(['all', 'product', 'service'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-sm ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                {f === 'all' ? 'All' : f === 'product' ? 'Products' : 'Services'}
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm(emptyItem) }}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          <Plus size={18} /> Add Item
        </button>
      </div>

      {showForm && (
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{editing ? 'Edit Item' : 'New Item'}</h3>
            <button onClick={() => setShowForm(false)}><X size={20} /></button>
          </div>
          {error && <div className="mb-4 rounded border border-red-400 bg-red-100 p-3 text-red-700">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Price</label>
                <input type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: parseFloat(e.target.value) || 0})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value as 'product' | 'service'})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none">
                  <option value="product">Product</option>
                  <option value="service">Service</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select value={form.category_id ?? ''} onChange={e => setForm({...form, category_id: e.target.value ? Number(e.target.value) : null})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none">
                  <option value="">None</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Image URL</label>
                <input type="text" value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Dynamic Attributes (meta_data)</label>
              <div className="flex gap-2 mb-2">
                <input type="text" placeholder="Key" value={metaKey} onChange={e => setMetaKey(e.target.value)}
                  className="flex-1 rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
                <input type="text" placeholder="Value" value={metaValue} onChange={e => setMetaValue(e.target.value)}
                  className="flex-1 rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
                <button type="button" onClick={addMeta} className="rounded-md bg-gray-200 px-3 py-2 text-gray-700 hover:bg-gray-300">Add</button>
              </div>
              {Object.entries(form.meta_data).length > 0 && (
                <div className="rounded-md border p-3 space-y-1">
                  {Object.entries(form.meta_data).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between text-sm">
                      <span><strong>{k}:</strong> {String(v)}</span>
                      <button type="button" onClick={() => removeMeta(k)} className="text-red-500 hover:text-red-700"><X size={14} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
              {editing ? 'Update' : 'Create'}
            </button>
          </form>
        </div>
      )}

      <div className="rounded-lg bg-white shadow-sm overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Category</th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filtered.map(item => (
              <tr key={item.id}>
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{item.title}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${item.type === 'product' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                    {item.type}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">${item.price.toFixed(2)}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{item.category_name || '—'}</td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                  <button onClick={() => openEdit(item)} className="mr-3 text-blue-600 hover:text-blue-800"><Pencil size={16} /></button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No items yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

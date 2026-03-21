"use client"

import { useEffect, useState } from "react"
import { fetchApi } from "@/lib/api"
import { Plus, Pencil, Trash2, X } from "lucide-react"

interface Category {
  id: number
  name: string
  slug: string
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [error, setError] = useState('')

  const loadCategories = async () => {
    try {
      const data = await fetchApi<Category[]>('/categories')
      setCategories(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadCategories() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      if (editing) {
        await fetchApi(`/categories/${editing.id}`, {
          method: 'PUT', body: JSON.stringify({ name, slug })
        })
      } else {
        await fetchApi('/categories', {
          method: 'POST', body: JSON.stringify({ name, slug })
        })
      }
      setShowForm(false)
      setEditing(null)
      setName('')
      setSlug('')
      loadCategories()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return
    try {
      await fetchApi(`/categories/${id}`, { method: 'DELETE' })
      loadCategories()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const openEdit = (cat: Category) => {
    setEditing(cat)
    setName(cat.name)
    setSlug(cat.slug)
    setShowForm(true)
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
        <button onClick={() => { setShowForm(true); setEditing(null); setName(''); setSlug('') }}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          <Plus size={18} /> Add Category
        </button>
      </div>

      {showForm && (
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{editing ? 'Edit Category' : 'New Category'}</h3>
            <button onClick={() => setShowForm(false)}><X size={20} /></button>
          </div>
          {error && <div className="mb-4 rounded border border-red-400 bg-red-100 p-3 text-red-700">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Slug</label>
              <input type="text" value={slug} onChange={e => setSlug(e.target.value)} required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
            </div>
            <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
              {editing ? 'Update' : 'Create'}
            </button>
          </form>
        </div>
      )}

      <div className="rounded-lg bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Slug</th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {categories.map(cat => (
              <tr key={cat.id}>
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{cat.name}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{cat.slug}</td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                  <button onClick={() => openEdit(cat)} className="mr-3 text-blue-600 hover:text-blue-800"><Pencil size={16} /></button>
                  <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:text-red-800"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td colSpan={3} className="px-6 py-8 text-center text-gray-400">No categories yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

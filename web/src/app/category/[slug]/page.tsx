import { fetchApi } from '@/lib/api'
import { fetchStoreSettings } from '@/lib/theme'
import Link from 'next/link'

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [items, settings] = await Promise.all([
    fetchApi<any[]>(`/items?category_slug=${slug}`),
    fetchStoreSettings()
  ])

  const storeName = settings?.store_name || 'Store'
  const categoryName = items?.[0]?.category_name || slug.replace('-', ' ')

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{storeName}</Link>
          <Link href="/cart" className="text-gray-600 font-medium">Cart</Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8 capitalize">{categoryName}</h1>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items?.map((item: any) => (
            <Link key={item.id} href={`/item/${item.id}`} className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
               <div className="aspect-square bg-gray-100">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">📦</div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>
                  {item.type === 'product' ? `$${item.price.toFixed(2)}` : 'View Service'}
                </p>
              </div>
            </Link>
          ))}
          {(!items || items.length === 0) && (
            <div className="col-span-full py-20 text-center text-gray-500">
              No items found in this category.
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

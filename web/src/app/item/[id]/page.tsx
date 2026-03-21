import { fetchApi } from '@/lib/api'
import { fetchStoreSettings } from '@/lib/theme'
import Link from 'next/link'
import AddToCartButton from '@/components/AddToCartButton'

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [item, settings] = await Promise.all([
    fetchApi<any>(`/items/${id}`),
    fetchStoreSettings()
  ])

  if (!item) return <div className="text-center py-20">Item not found.</div>

  const storeName = settings?.store_name || 'Store'

  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{storeName}</Link>
          <Link href="/cart" className="text-gray-600 hover:text-black font-medium">Cart</Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-12 lg:grid lg:grid-cols-2 lg:gap-12">
        {/* Gallery */}
        <div className="rounded-2xl overflow-hidden bg-gray-100 aspect-square">
          {item.image_url ? (
            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400 text-6xl">📦</div>
          )}
        </div>

        {/* Info */}
        <div className="mt-8 lg:mt-0">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white mb-4 ${item.type === 'product' ? 'bg-blue-500' : 'bg-green-500'}`}>
            {item.type === 'product' ? 'PHYSICAL PRODUCT' : 'PROFESSIONAL SERVICE'}
          </span>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{item.title}</h1>
          <p className="text-2xl font-bold mb-6" style={{ color: 'var(--color-primary)' }}>
            {item.type === 'product' ? `$${item.price.toFixed(2)}` : 'Contact for Quote'}
          </p>
          
          <div className="prose prose-sm text-gray-600 mb-8">
            <p>{item.description || 'No description provided.'}</p>
          </div>

          {item.type === 'product' ? (
            <AddToCartButton item={item} />
          ) : (
            <Link 
              href={`/checkout?item_id=${item.id}&type=service`}
              className="block w-full py-4 rounded-xl text-center text-white font-bold text-lg shadow-lg"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              Request Service Now
            </Link>
          )}

          {/* Specs / Meta Data */}
          {Object.keys(item.meta_data || {}).length > 0 && (
            <div className="mt-12 pt-8 border-t">
              <h3 className="text-lg font-bold mb-4">Specifications</h3>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                {Object.entries(item.meta_data).map(([key, value]) => (
                  <div key={key} className="border-b pb-2">
                    <dt className="text-sm font-medium text-gray-500 capitalize">{key.replace('_', ' ')}</dt>
                    <dd className="mt-1 text-sm text-gray-900 font-semibold">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

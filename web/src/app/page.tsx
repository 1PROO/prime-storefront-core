import Link from 'next/link'
import { ShoppingCart, ArrowRight, Package, ShieldCheck, Zap, PhoneCall } from 'lucide-react'

// Define a robust API fetcher for RSC
async function getStoreData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787'
  try {
    const urls = [`${API_URL}/items`, `${API_URL}/categories`, `${API_URL}/settings`]
    const [items, categories, settings] = await Promise.all(
      urls.map(url => fetch(url, { next: { revalidate: 60 } }).then(res => res.json()))
    )
    return { items, categories, settings }
  } catch (err) {
    console.error("Store data fetch error:", err)
    return { items: [], categories: [], settings: null }
  }
}

export default async function HomePage() {
  const { items, categories, settings } = await getStoreData()
  const storeName = settings?.store_name || 'Worker HUB'

  return (
    <div className="min-h-screen bg-[#fafafa] selection:bg-[var(--color-primary)] selection:text-white">
      {/* 1. Glass Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-black tracking-tighter flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] flex items-center justify-center text-white scale-125 group-hover:rotate-12 transition-transform shadow-lg shadow-[var(--color-primary)]/20">
              {storeName[0]}
            </div>
            <span style={{ color: 'var(--color-primary)' }}>{storeName}</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold uppercase tracking-widest text-gray-500">
            <Link href="/" className="text-[var(--color-primary)]">Home</Link>
            <Link href="#shop" className="hover:text-black transition-colors">Products</Link>
            <Link href="#services" className="hover:text-black transition-colors">Services</Link>
            <Link href="/admin/login" className="hover:text-black transition-colors">Admin</Link>
          </div>

          <Link href="/cart" className="relative p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-all border border-gray-100 group">
            <ShoppingCart size={22} className="text-gray-700 group-active:scale-90" />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--color-primary)] rounded-full text-[10px] flex items-center justify-center text-white border-2 border-white font-bold">
              0
            </div>
          </Link>
        </div>
      </nav>

      {/* 2. Hero Section - Extreme Premium */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 -z-10 w-[500px] h-[500px] bg-[var(--color-primary)] opacity-[0.03] blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 -z-10 w-[700px] h-[700px] bg-[var(--color-secondary)] opacity-[0.03] blur-[150px] rounded-full -translate-x-1/2 translate-y-1/2"></div>

        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 text-[var(--color-primary)] text-xs font-bold tracking-widest uppercase mb-6 animate-fade-in">
              <Zap size={14} className="animate-pulse" />
              White-Label Hub Ready
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tight text-gray-900 mb-8 leading-[0.9]">
              Everything You Need <br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-[var(--color-primary)] to-[var(--color-secondary)]">in One Place.</span>
            </h1>
            <p className="max-w-2xl mx-auto text-xl text-gray-500 mb-10 leading-relaxed px-4">
              Premium physical products and professional services, delivered and performed at your doorstep with <strong>Cash on Delivery</strong> confidence.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="#shop" 
                className="px-10 py-5 rounded-2xl bg-black text-white font-bold text-lg hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-black/10 flex items-center gap-2 group">
                Browse Collection <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="#services" 
                 className="px-10 py-5 rounded-2xl bg-white border border-gray-200 text-gray-700 font-bold text-lg hover:bg-gray-50 transition-all flex items-center gap-2">
                Our Services <PhoneCall size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Stats Section */}
      <section className="mx-auto max-w-7xl px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Orders Completed', value: '1.2K+', icon: ShieldCheck },
          { label: 'Premium Brands', value: '50+', icon: Package },
          { label: 'Active Services', value: '15+', icon: Zap },
          { label: 'Happy Clients', value: '100%', icon: ShieldCheck }
        ].map((stat: any, i: number) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 flex flex-col items-center text-center hover:border-[var(--color-primary)]/20 transition-colors">
            <stat.icon className="text-[var(--color-primary)] mb-3 opacity-60" size={24} />
            <h4 className="text-2xl font-black text-gray-900">{stat.value}</h4>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* 4. How it Works */}
      <section className="mx-auto max-w-7xl px-6 py-20 bg-white rounded-[3rem] shadow-sm border border-gray-100 mb-20 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 text-[var(--color-primary)] opacity-5">
          <Zap size={200} />
        </div>
        <div className="relative text-center mb-16">
          <h2 className="text-4xl font-black mb-4">A Seamless Experience</h2>
          <p className="text-gray-500 max-w-xl mx-auto">From high-end products to expert field services, our process is built for trust and reliability.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative px-8">
          {[
            { step: '01', title: 'Discover & Choose', text: 'Browse our diverse catalog of premium goods and professional services tailored to your needs.', icon: Package },
            { step: '02', title: 'Place Your Request', text: 'Orders and service leads are placed instantly without prepayment. We prioritize your privacy and speed.', icon: PhoneCall },
            { step: '03', title: 'Execution & Delivery', text: 'Receive your goods via COD or have our experts perform on-site services at your scheduled time.', icon: ShieldCheck }
          ].map((item: any, i: number) => (
            <div key={i} className="flex flex-col items-center text-center group/step">
               <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-[var(--color-primary)] mb-6 border border-gray-100 group-hover/step:bg-[var(--color-primary)] group-hover/step:text-white transition-all duration-300">
                 <item.icon size={30} />
               </div>
               <span className="text-[var(--color-primary)] font-black text-xs tracking-widest mb-2 opacity-40">{item.step}</span>
               <h3 className="text-xl font-bold mb-3">{item.title}</h3>
               <p className="text-gray-500 text-sm leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Category Strip */}
      <section className="bg-white sticky top-16 z-40 border-b border-gray-100 mb-12">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar scroll-smooth">
             <Link href="/" className="whitespace-nowrap rounded-2xl px-6 py-3 text-xs font-bold uppercase tracking-widest bg-black text-white">All Items</Link>
             {categories.map((cat: any) => (
                <Link key={cat.id} href={`/category/${cat.slug}`} 
                  className="whitespace-nowrap rounded-2xl px-6 py-3 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-black hover:bg-gray-50 transition-all border border-transparent hover:border-gray-200">
                  {cat.name}
                </Link>
             ))}
          </div>
        </div>
      </section>

      {/* 5. Product Grid */}
      <main id="shop" className="mx-auto max-w-7xl px-6 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="text-4xl font-black tracking-tight mb-2">Editor's Picks</h2>
            <p className="text-gray-500 font-medium">Curated products and top-rated services for your lifestyle.</p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-500 uppercase">Sort Best Selling</button>
            <button className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-500 uppercase">Price Low-High</button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item: any) => (
            <Link key={item.id} href={`/item/${item.id}`} className="group relative block">
              {/* Product Card */}
              <div className="relative aspect-[4/5] rounded-[2.5rem] bg-gray-100 overflow-hidden shadow-xs group-hover:shadow-2xl group-hover:-translate-y-2 transition-all duration-500">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-300 text-6xl">📦</div>
                )}
                
                {/* Overlay Tags */}
                <div className="absolute top-6 left-6 flex flex-col gap-2">
                   <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-white shadow-lg ${item.type === 'product' ? 'bg-blue-600' : 'bg-green-600'}`}>
                    {item.type}
                  </div>
                  {item.is_active === 1 && (
                     <div className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-black bg-white/90 backdrop-blur-sm shadow-lg">
                      In Stock
                    </div>
                  )}
                </div>

                {/* Hover Quick Action */}
                <div className="absolute inset-0 bg-black/40 bg-linear-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-8">
                   <span className="text-white font-bold text-lg flex items-center gap-2">
                     {item.type === 'product' ? 'Add to Quick Cart' : 'View Service Details'} <ArrowRight size={18} />
                   </span>
                </div>
              </div>

              {/* Info Below Card */}
              <div className="mt-6 px-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{item.category_name || 'Generic'}</p>
                <h3 className="text-xl font-black text-gray-900 leading-tight mb-2 group-hover:text-[var(--color-primary)] transition-colors">{item.title}</h3>
                <p className="text-2xl font-black" style={{ color: 'var(--color-primary)' }}>
                  {item.type === 'product' ? `$${item.price.toFixed(2)}` : 'Lead Request'}
                </p>
              </div>
            </Link>
          ))}
          
          {items.length === 0 && (
            <div className="col-span-full py-20 bg-white rounded-[3rem] border-2 border-dashed flex flex-col items-center gap-4">
              <Package size={48} className="text-gray-200" />
              <p className="text-gray-400 font-bold uppercase tracking-widest">No products listed in this hub yet.</p>
              <Link href="/admin/login" className="text-[var(--color-primary)] font-bold decoration-[var(--color-primary)] underline">Add your first item →</Link>
            </div>
          )}
        </div>
      </main>

      {/* Footer - Modern & Heavy */}
      <footer className="bg-white border-t border-gray-100 pt-20 pb-10">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-20">
            <div className="md:col-span-5">
              <Link href="/" className="text-3xl font-black tracking-tighter mb-6 block" style={{ color: 'var(--color-primary)' }}>{storeName}</Link>
              <p className="text-gray-500 text-lg leading-relaxed mb-8">
                Building the future of white-label e-commerce. A seamless blend of physical retail and expert service requests, tailored for growth.
              </p>
              <div className="flex gap-4">
                {['FB', 'TW', 'IG', 'LI'].map(social => (
                  <div key={social} className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-400 hover:bg-[var(--color-primary)] hover:text-white hover:border-[var(--color-primary)] cursor-pointer transition-all">
                    {social}
                  </div>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <h5 className="font-black uppercase tracking-widest text-xs mb-6">Explore</h5>
              <ul className="space-y-4 text-gray-500 font-semibold text-sm">
                <li><Link href="#shop" className="hover:text-black">Catalog</Link></li>
                <li><Link href="#services" className="hover:text-black">Services</Link></li>
                <li><Link href="/admin" className="hover:text-black">Dashboard</Link></li>
              </ul>
            </div>
            <div className="md:col-span-2">
              <h5 className="font-black uppercase tracking-widest text-xs mb-6">Support</h5>
              <ul className="space-y-4 text-gray-500 font-semibold text-sm">
                <li><Link href="#" className="hover:text-black">Shipping Policy</Link></li>
                <li><Link href="#" className="hover:text-black">Returns</Link></li>
                <li><Link href="#" className="hover:text-black">Contact & FAQ</Link></li>
              </ul>
            </div>
            <div className="md:col-span-3">
              <h5 className="font-black uppercase tracking-widest text-xs mb-6">Newsletter</h5>
              <div className="flex gap-2">
                <input type="email" placeholder="Email" className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none" />
                <button className="bg-black text-white px-4 rounded-xl font-bold text-xs uppercase">Join</button>
              </div>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between border-t border-gray-100 pt-10 gap-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">© {new Date().getFullYear()} {storeName} PLATFORM</p>
            <div className="flex gap-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
               <span className="cursor-pointer hover:text-black">Privacy</span>
               <span className="cursor-pointer hover:text-black">Terms</span>
               <span className="cursor-pointer hover:text-black">SLA</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

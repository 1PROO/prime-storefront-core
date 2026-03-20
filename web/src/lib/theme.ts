export interface ThemeConfig {
  primary_color: string;
  secondary_color: string;
  layout_style: 'modern' | 'classic' | 'minimal';
}

export async function fetchStoreSettings() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787'
  try {
    const res = await fetch(`${API_URL}/settings`, { 
      next: { revalidate: 60 }
    })
    if (!res.ok) return null
    return await res.json()
  } catch (error) {
    console.error("Failed to fetch settings:", error)
    return null
  }
}

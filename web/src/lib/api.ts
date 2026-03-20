const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787'

export interface FetchOptions extends RequestInit {
  params?: Record<string, string>
}

export async function fetchApi<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { params, ...init } = options
  
  let url = `${API_URL}${endpoint}`
  if (params) {
    const searchParams = new URLSearchParams(params)
    url += `?${searchParams.toString()}`
  }
  
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('admin_token')
    if (token) {
      init.headers = {
        ...init.headers,
        'Authorization': `Bearer ${token}`
      }
    }
  }
  
  const isFormData = typeof window !== 'undefined' && init.body instanceof FormData
  
  if (init.body && !isFormData) {
    init.headers = {
      ...init.headers,
      'Content-Type': 'application/json'
    }
    if (typeof init.body === 'object') {
      init.body = JSON.stringify(init.body)
    }
  }

  const response = await fetch(url, init)
  
  if (!response.ok) {
    let message = response.statusText
    try {
      const errData = await response.json()
      message = errData.error || errData.message || message
    } catch (e) {
      // ignore
    }
    throw new Error(message)
  }
  
  return response.json()
}

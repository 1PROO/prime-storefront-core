import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('admin_token')?.value
  const isLoginPage = request.nextUrl.pathname.startsWith('/admin/login')
  const isAdminPath = request.nextUrl.pathname.startsWith('/admin')

  // If on admin path and no token, redirect to login (unless already on login)
  if (isAdminPath && !isLoginPage && !token) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  // If on login page and already have token, redirect to dashboard
  if (isLoginPage && token) {
     return NextResponse.redirect(new URL('/admin/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}

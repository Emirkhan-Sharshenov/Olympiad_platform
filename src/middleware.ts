// src/middleware.ts
// Упрощённый middleware — не блокирует страницы, только добавляет заголовки
import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Пропускаем статику и публичные маршруты
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname === '/auth' ||
    pathname.startsWith('/api/auth/')
  ) {
    return NextResponse.next()
  }

  const token =
    req.cookies.get('token')?.value ||
    req.headers.get('authorization')?.replace('Bearer ', '')

  const res = NextResponse.next()

  if (token) {
    const payload = verifyToken(token)
    if (payload) {
      res.headers.set('x-user-id', payload.userId)
      res.headers.set('x-user-role', payload.role)
    }
  }

  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/backend';

export function middleware(request: NextRequest) {
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const isLogin = request.nextUrl.pathname === '/login';
  if (isLogin && hasSession) return NextResponse.redirect(new URL('/', request.url));
  if (!isLogin && !hasSession) return NextResponse.redirect(new URL('/login', request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] };

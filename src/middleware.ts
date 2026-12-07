import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const userRole = request.cookies.get('role')?.value;

  const pathname = request.nextUrl.pathname;
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isAdminRoute = pathname.startsWith('/admin');
  const isStudentRoute = pathname.startsWith('/student');

  if (!token) {
    if (isAdminRoute || isStudentRoute) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  if (isAuthPage) {
    if (userRole === 'admin') {
      return NextResponse.redirect(new URL('/admin/courses', request.url));
    }
    return NextResponse.redirect(new URL('/student', request.url));
  }

  if (isAdminRoute && userRole !== 'admin') {
    return NextResponse.redirect(new URL('/student', request.url));
  }

  if (isStudentRoute && userRole === 'admin') {
    return NextResponse.redirect(new URL('/admin/courses', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/student/:path*', '/login', '/register'],
};
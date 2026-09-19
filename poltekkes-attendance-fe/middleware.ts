import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // 1. Ambil cookie token saja (role diabaikan)
  const sessionToken = request.cookies.get('session_token')?.value;
  const { pathname } = request.nextUrl;

  // Halaman publik yang bebas diakses tanpa login
  const loginPath = '/';
  const registerPath = '/register';

  // 2. KONDISI UTAMA: Jika TIDAK ada token di browser
  if (!sessionToken) {
    // Izinkan jika mereka memang mau membuka halaman login atau register
    if (pathname === loginPath || pathname === registerPath) {
      return NextResponse.next();
    }

    // TENDANG BALIK KE LOGIN jika mencoba mengakses halaman lain apapun itu
    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  // Jika lolos (punya token), bebas akses halaman mana saja sesuai navigasi aplikasi
  return NextResponse.next();
}

// Menjaga SEMUA halaman website sekaligus secara otomatis
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.png|.*\\.jpg|.*\\.svg).*)',
  ],
};

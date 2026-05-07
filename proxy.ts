import { NextResponse, NextRequest } from 'next/server';
import { decryptSession } from '@/lib/session';

const OWNER_ONLY = ['/listings/new', '/dashboard'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isOwnerOnly =
    OWNER_ONLY.some(p => pathname.startsWith(p)) ||
    /^\/listings\/[^/]+\/edit/.test(pathname);

  if (!isOwnerOnly) return NextResponse.next();

  const raw = request.cookies.get('session')?.value;
  if (!raw) return NextResponse.redirect(new URL('/login', request.url));

  const session = await decryptSession(raw);
  if (!session) return NextResponse.redirect(new URL('/login', request.url));
  if (session.role !== 'owner') return NextResponse.redirect(new URL('/', request.url));

  return NextResponse.next();
}

export const config = {
  matcher: ['/listings/new', '/listings/:id/edit', '/dashboard'],
};

import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE_NAME, verifyPinSessionToken } from '@/lib/pin-auth';

const PUBLIC_ADMIN_API_PATHS = new Set(['/api/admin/login', '/api/admin/logout']);

export async function updateSessionAndGuardAdmin(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAdminPage = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const isProtectedAdminApi =
    pathname.startsWith('/api/admin/') && !PUBLIC_ADMIN_API_PATHS.has(pathname);

  if (isAdminPage || isProtectedAdminApi) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const valid = await verifyPinSessionToken(token);
    if (!valid) {
      if (isProtectedAdminApi) {
        return NextResponse.json({ error: 'Owner PIN session required.' }, { status: 401 });
      }
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next({ request });
}

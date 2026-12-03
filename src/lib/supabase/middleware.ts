import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE_NAME, verifyPinSessionToken } from '@/lib/pin-auth';

export async function updateSessionAndGuardAdmin(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAdminPage = pathname.startsWith('/admin') && pathname !== '/admin/login';

  if (isAdminPage) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const valid = await verifyPinSessionToken(token);
    if (!valid) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next({ request });
}

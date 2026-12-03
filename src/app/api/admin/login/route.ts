import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, createPinSessionToken, verifyAdminPin } from '@/lib/pin-auth';

export async function POST(request: Request) {
  let body: { pin?: string };
  try {
    body = (await request.json()) as { pin?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!process.env.ADMIN_PIN || !process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json({ error: 'Admin PIN is not configured on the server.' }, { status: 503 });
  }

  if (!verifyAdminPin(body.pin)) {
    return NextResponse.json({ error: 'Incorrect PIN.' }, { status: 401 });
  }

  const token = await createPinSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}

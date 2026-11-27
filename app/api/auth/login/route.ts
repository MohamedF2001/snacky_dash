import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL, SESSION_COOKIE } from '@/lib/backend';

export async function POST(request: NextRequest) {
  const credentials = await request.json().catch(() => null);
  if (!credentials?.email || !credentials?.motDePasse) {
    return NextResponse.json({ message: 'Adresse e-mail et mot de passe requis.' }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${BACKEND_URL}/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(credentials),
      cache: 'no-store',
    });
    const payload = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      return NextResponse.json({ message: payload?.message ?? 'Identifiants incorrects.' }, { status: upstream.status });
    }
    if (!payload?.token || !payload?.user) {
      return NextResponse.json({ message: 'Réponse de connexion invalide.' }, { status: 502 });
    }

    const response = NextResponse.json({ user: payload.user });
    response.cookies.set(SESSION_COOKIE, payload.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ message: 'Le backend Snacky est indisponible.' }, { status: 502 });
  }
}

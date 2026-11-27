export type ApiFailure = { status: number; message: string };

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  let response: Response;
  try {
    response = await fetch(`/api/backend${normalizedPath}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
      cache: 'no-store',
    });
  } catch {
    throw { status: 0, message: 'Impossible de joindre le serveur. Vérifiez votre connexion.' } satisfies ApiFailure;
  }

  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw {
      status: response.status,
      message: payload?.message ?? payload?.error ?? 'Une erreur est survenue sur le serveur.',
    } satisfies ApiFailure;
  }
  return payload as T;
}

export async function adminLogin(email: string, motDePasse: string) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, motDePasse }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw { status: response.status, message: payload?.message ?? 'Connexion impossible.' } satisfies ApiFailure;
  return payload as { user: { id: string; nom: string; email: string; role: string } };
}

export async function adminLogout() {
  await fetch('/api/auth/logout', { method: 'POST' });
}

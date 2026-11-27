export const BACKEND_URL = (process.env.SNACKY_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'https://snacky-api.vercel.app/api').replace(/\/$/, '');
export const SESSION_COOKIE = 'snacky_session';

import { cookies } from 'next/headers';

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
export const ACCESS_COOKIE = 'mifi_builder_access';
export const REFRESH_COOKIE = 'mifi_builder_refresh';

export async function builderUser(token: string) {
  if (!URL || !KEY || !token) return null;
  const response = await fetch(URL + '/auth/v1/user', { headers: { apikey: KEY, Authorization: 'Bearer ' + token }, cache: 'no-store' });
  if (!response.ok) return null;
  return response.json();
}
export async function currentBuilderUser() {
  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  return builderUser(token);
}
export async function builderToken() {
  const jar = await cookies();
  return jar.get(ACCESS_COOKIE)?.value ?? null;
}
export async function builderRest(path: string, token: string, init: RequestInit = {}) {
  return fetch(URL + '/rest/v1/' + path, {
    ...init,
    headers: { apikey: KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', ...(init.headers || {}) },
    cache: 'no-store',
  });
}
export function authConfig() { return { url: URL, key: KEY }; }

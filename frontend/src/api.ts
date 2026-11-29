// Cienka warstwa nad fetch. Token JWT trzymany w localStorage (try/catch: przeglądarka może blokować).
const TOKEN_KEY = 'duommy-token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* brak storage: sesja trwa do odświeżenia */
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined) headers.set('Content-Type', 'application/json');
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(path, { ...init, headers });
  if (res.status === 204) return undefined as T;

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message: string = data?.message ?? fallbackMessage(res.status);
    throw new ApiError(res.status, message);
  }
  return data as T;
}

function fallbackMessage(status: number): string {
  if (status === 401) return 'Sesja wygasła. Zaloguj się ponownie.';
  if (status === 403) return 'Brak dostępu.';
  if (status === 404) return 'Nie znaleziono.';
  if (status === 409) return 'Konflikt danych.';
  return 'Coś poszło nie tak. Spróbuj ponownie.';
}

export function errorText(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  return 'Brak połączenia z serwerem.';
}

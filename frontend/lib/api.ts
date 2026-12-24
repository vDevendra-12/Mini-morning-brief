import type { Brief, Stock } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export function getInstruments() {
  return request<Stock[]>('/instruments');
}

export function getWatchlist() {
  return request<Stock[]>('/watchlist');
}

export function addToWatchlist(symbol: string) {
  return request<Stock>('/watchlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symbol }),
  });
}

export function removeFromWatchlist(symbol: string) {
  return request<void>(`/watchlist/${encodeURIComponent(symbol)}`, { method: 'DELETE' });
}

export function getBrief(date: string) {
  return request<Brief>(date ? `/brief?date=${date}` : '/brief');
}

export function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong';
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new Error('Could not reach the server. Please try again.');
  }

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }

  const hasNoBody = response.status === 204;
  return hasNoBody ? (undefined as T) : response.json();
}

async function readApiError(response: Response) {
  const body = await response.json().catch(() => null);
  const message = body?.message;
  return Array.isArray(message) ? message[0] : (message ?? 'Something went wrong');
}

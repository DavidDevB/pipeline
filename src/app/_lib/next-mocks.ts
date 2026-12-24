// Doublures de next/headers et next/navigation pour les tests de la présentation.
import { vi } from "vitest";

export const cookieJar = new Map<string, string>();

export const requestHeaders = new Headers();

export const cookieStore = {
  get: vi.fn((name: string) =>
    cookieJar.has(name) ? { name, value: cookieJar.get(name)! } : undefined,
  ),
  set: vi.fn((name: string, value: string) => {
    cookieJar.set(name, value);
  }),
  delete: vi.fn((name: string) => {
    cookieJar.delete(name);
  }),
};

// Comme dans Next, redirect() interrompt l'exécution en levant une erreur.
export class RedirectError extends Error {
  constructor(public url: string) {
    super(`NEXT_REDIRECT ${url}`);
  }
}

export function resetNextMocks() {
  cookieJar.clear();
  for (const name of [...requestHeaders.keys()]) requestHeaders.delete(name);
  vi.clearAllMocks();
}

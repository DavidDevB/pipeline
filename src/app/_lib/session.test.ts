import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSessionUser } from "@/services/auth.service";
import { cookieJar, RedirectError, resetNextMocks } from "./next-mocks";
import { requireUser, SESSION_COOKIE } from "./session";

vi.mock("next/headers", async () => {
  const { cookieStore } = await import("./next-mocks");
  return { cookies: async () => cookieStore };
});
vi.mock("next/navigation", async () => {
  const { RedirectError } = await import("./next-mocks");
  return {
    redirect: vi.fn((url: string) => {
      throw new RedirectError(url);
    }),
  };
});
vi.mock("@/services/auth.service", () => ({ getSessionUser: vi.fn() }));

const alice = { id: 1, email: "alice@exemple.fr" };

beforeEach(() => {
  resetNextMocks();
  vi.mocked(getSessionUser).mockReset().mockResolvedValue(null);
});

describe("requireUser", () => {
  it("redirige un visiteur sans cookie vers la connexion", async () => {
    await expect(requireUser()).rejects.toEqual(new RedirectError("/connexion"));
  });

  it("redirige vers la connexion si la session n'existe plus", async () => {
    cookieJar.set(SESSION_COOKIE, "jeton-perime");

    await expect(requireUser()).rejects.toEqual(new RedirectError("/connexion"));
    expect(getSessionUser).toHaveBeenCalledWith("jeton-perime");
  });

  it("renvoie l'utilisateur de la session", async () => {
    cookieJar.set(SESSION_COOKIE, "jeton");
    vi.mocked(getSessionUser).mockResolvedValue(alice);

    await expect(requireUser()).resolves.toEqual(alice);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { refresh } from "next/cache";
import { getSessionUser } from "@/services/auth.service";
import { restockPaint } from "@/services/paint.service";
import { cookieJar, RedirectError, resetNextMocks } from "../_lib/next-mocks";
import { SESSION_COOKIE } from "../_lib/session";
import { restockPaintAction } from "./actions";

vi.mock("next/headers", async () => {
  const { cookieStore } = await import("../_lib/next-mocks");
  return { cookies: async () => cookieStore };
});
vi.mock("next/navigation", async () => {
  const { RedirectError } = await import("../_lib/next-mocks");
  return {
    redirect: vi.fn((url: string) => {
      throw new RedirectError(url);
    }),
  };
});
vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/services/auth.service", () => ({ getSessionUser: vi.fn() }));
vi.mock("@/services/paint.service", () => ({ restockPaint: vi.fn() }));

const alice = { id: 1, email: "alice@exemple.fr" };

function form(quantity: string) {
  const data = new FormData();
  data.set("quantity", quantity);
  return data;
}

beforeEach(() => {
  resetNextMocks();
  vi.mocked(getSessionUser).mockReset().mockResolvedValue(null);
  vi.mocked(restockPaint).mockReset().mockResolvedValue({ ok: true });
});

describe("restockPaintAction", () => {
  it("redirige un visiteur non connecté sans rien modifier", async () => {
    await expect(restockPaintAction(42, { error: null }, form("2"))).rejects.toEqual(
      new RedirectError("/connexion"),
    );
    expect(restockPaint).not.toHaveBeenCalled();
  });

  it("remet la peinture en stock pour l'utilisateur connecté et rafraîchit l'écran", async () => {
    cookieJar.set(SESSION_COOKIE, "jeton");
    vi.mocked(getSessionUser).mockResolvedValue(alice);

    const state = await restockPaintAction(42, { error: null }, form("2"));

    expect(state).toEqual({ error: null });
    expect(restockPaint).toHaveBeenCalledExactlyOnceWith(alice.id, 42, "2");
    expect(refresh).toHaveBeenCalledOnce();
  });

  it.each([
    ["quantite_invalide", "La quantité achetée doit être un nombre entier d'au moins 1."],
    ["introuvable", "Cette peinture n'est plus dans ton stock."],
  ] as const)("renvoie un message pour l'erreur %s", async (error, message) => {
    cookieJar.set(SESSION_COOKIE, "jeton");
    vi.mocked(getSessionUser).mockResolvedValue(alice);
    vi.mocked(restockPaint).mockResolvedValue({ ok: false, error });

    await expect(restockPaintAction(42, { error: null }, form("0"))).resolves.toEqual({
      error: message,
    });
  });
});

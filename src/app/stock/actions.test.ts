import { beforeEach, describe, expect, it, vi } from "vitest";
import { refresh } from "next/cache";
import { getSessionUser } from "@/services/auth.service";
import {
  addPaint,
  decreaseQuantity,
  increaseQuantity,
  removePaint,
} from "@/services/paint.service";
import { cookieJar, RedirectError, resetNextMocks } from "../_lib/next-mocks";
import { SESSION_COOKIE } from "../_lib/session";
import {
  addPaintAction,
  decreaseQuantityAction,
  increaseQuantityAction,
  removePaintAction,
} from "./actions";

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
vi.mock("@/services/paint.service", () => ({
  addPaint: vi.fn(),
  decreaseQuantity: vi.fn(),
  increaseQuantity: vi.fn(),
  removePaint: vi.fn(),
}));

const alice = { id: 1, email: "alice@exemple.fr" };

function form() {
  const data = new FormData();
  data.set("color", "#4a6b3a");
  data.set("quantity", "2");
  return data;
}

beforeEach(() => {
  resetNextMocks();
  vi.mocked(getSessionUser).mockReset().mockResolvedValue(null);
});

describe("addPaintAction", () => {
  it("refuse un visiteur non connecté sans rien enregistrer", async () => {
    await expect(addPaintAction({ error: null }, form())).rejects.toEqual(
      new RedirectError("/connexion"),
    );
    expect(addPaint).not.toHaveBeenCalled();
  });

  it("ajoute la peinture au stock de l'utilisateur connecté", async () => {
    cookieJar.set(SESSION_COOKIE, "jeton");
    vi.mocked(getSessionUser).mockResolvedValue(alice);
    vi.mocked(addPaint).mockResolvedValue({
      ok: true,
      paint: { id: 1, color: "#4A6B3A", quantity: 2 },
    });

    const state = await addPaintAction({ error: null }, form());

    expect(state).toEqual({ error: null });
    expect(addPaint).toHaveBeenCalledWith(alice.id, { color: "#4a6b3a", quantity: "2" });
  });
});

describe.each([
  ["decreaseQuantityAction", decreaseQuantityAction, decreaseQuantity],
  ["increaseQuantityAction", increaseQuantityAction, increaseQuantity],
  ["removePaintAction", removePaintAction, removePaint],
])("%s", (_name, action, service) => {
  it("redirige un visiteur non connecté sans rien modifier", async () => {
    await expect(action(1)).rejects.toEqual(new RedirectError("/connexion"));
    expect(service).not.toHaveBeenCalled();
  });

  it("modifie la peinture de l'utilisateur connecté et rafraîchit l'écran", async () => {
    cookieJar.set(SESSION_COOKIE, "jeton");
    vi.mocked(getSessionUser).mockResolvedValue(alice);

    await action(42);

    expect(service).toHaveBeenCalledExactlyOnceWith(alice.id, 42);
    expect(refresh).toHaveBeenCalledOnce();
  });
});

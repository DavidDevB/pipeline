// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { getSessionUser } from "@/services/auth.service";
import { listShoppingList } from "@/services/paint.service";
import { cookieJar, RedirectError, resetNextMocks } from "../_lib/next-mocks";
import { SESSION_COOKIE } from "../_lib/session";
import { ShoppingContent } from "./shopping-content";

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
vi.mock("@/services/paint.service", () => ({ listShoppingList: vi.fn(), restockPaint: vi.fn() }));

beforeEach(() => {
  resetNextMocks();
  vi.mocked(getSessionUser).mockReset().mockResolvedValue(null);
});
afterEach(cleanup);

describe("écran Liste de courses", () => {
  it("redirige un visiteur non connecté sans lire la liste", async () => {
    await expect(ShoppingContent()).rejects.toEqual(new RedirectError("/connexion"));
    expect(listShoppingList).not.toHaveBeenCalled();
  });

  it("affiche les peintures épuisées de l'utilisateur connecté", async () => {
    cookieJar.set(SESSION_COOKIE, "jeton");
    vi.mocked(getSessionUser).mockResolvedValue({ id: 7, email: "alice@exemple.fr" });
    vi.mocked(listShoppingList).mockResolvedValue([
      { id: 1, color: "#4A6B3A", quantity: 0, soldOut: true },
    ]);

    render(await ShoppingContent());

    expect(listShoppingList).toHaveBeenCalledExactlyOnceWith(7);
    expect(screen.getByRole("img", { name: "Couleur #4A6B3A" })).toBeDefined();
  });
});

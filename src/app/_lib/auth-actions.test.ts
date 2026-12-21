import { beforeEach, describe, expect, it, vi } from "vitest";
import { signIn, signOut, signUp } from "@/services/auth.service";
import { cookieJar, cookieStore, RedirectError, resetNextMocks } from "./next-mocks";
import { logoutAction, signInAction, signUpAction } from "./auth-actions";
import { SESSION_COOKIE } from "./session";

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
vi.mock("@/services/auth.service", () => ({
  signUp: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
  getSessionUser: vi.fn(),
}));

const alice = { id: 1, email: "alice@exemple.fr" };
const expiresAt = new Date("2027-01-20T10:00:00Z");

function form(email: string, password: string) {
  const data = new FormData();
  data.set("email", email);
  data.set("password", password);
  return data;
}

beforeEach(() => {
  resetNextMocks();
});

describe("signUpAction", () => {
  it("connecte le nouvel inscrit et l'envoie sur son stock", async () => {
    vi.mocked(signUp).mockResolvedValue({ ok: true, user: alice, token: "jeton", expiresAt });

    await expect(
      signUpAction({ error: null }, form("alice@exemple.fr", "motdepasse")),
    ).rejects.toEqual(new RedirectError("/stock"));

    expect(signUp).toHaveBeenCalledWith({ email: "alice@exemple.fr", password: "motdepasse" });
    expect(cookieStore.set).toHaveBeenCalledWith(
      SESSION_COOKIE,
      "jeton",
      expect.objectContaining({ httpOnly: true, expires: expiresAt, path: "/" }),
    );
  });

  it("renvoie un message si l'inscription est refusée, sans cookie", async () => {
    vi.mocked(signUp).mockResolvedValue({ ok: false, error: "email_deja_utilise" });

    const state = await signUpAction({ error: null }, form("alice@exemple.fr", "motdepasse"));

    expect(state.error).toMatch(/déjà/);
    expect(cookieStore.set).not.toHaveBeenCalled();
  });
});

describe("signInAction", () => {
  it("affiche une erreur avec un mauvais mot de passe, sans cookie", async () => {
    vi.mocked(signIn).mockResolvedValue({ ok: false, error: "identifiants_invalides" });

    const state = await signInAction({ error: null }, form("alice@exemple.fr", "mauvais"));

    expect(state.error).toBe("E-mail ou mot de passe incorrect.");
    expect(cookieStore.set).not.toHaveBeenCalled();
  });

  it("connecte et envoie sur le stock avec le bon mot de passe", async () => {
    vi.mocked(signIn).mockResolvedValue({ ok: true, user: alice, token: "jeton", expiresAt });

    await expect(
      signInAction({ error: null }, form("alice@exemple.fr", "motdepasse")),
    ).rejects.toEqual(new RedirectError("/stock"));
    expect(cookieJar.get(SESSION_COOKIE)).toBe("jeton");
  });
});

describe("logoutAction", () => {
  it("ferme la session, efface le cookie et renvoie vers la connexion", async () => {
    cookieJar.set(SESSION_COOKIE, "jeton");

    await expect(logoutAction()).rejects.toEqual(new RedirectError("/connexion"));

    expect(signOut).toHaveBeenCalledWith("jeton");
    expect(cookieJar.has(SESSION_COOKIE)).toBe(false);
  });
});

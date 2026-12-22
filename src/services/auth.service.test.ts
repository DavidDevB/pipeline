import { beforeEach, describe, expect, it, vi } from "vitest";
import { findUserByEmail, insertUser } from "@/data/user.repository";
import {
  deleteSession,
  findSessionUser,
  insertSession,
} from "@/data/session.repository";
import { getSessionUser, signIn, signOut, signUp } from "./auth.service";

vi.mock("@/data/user.repository", () => ({
  findUserByEmail: vi.fn(),
  insertUser: vi.fn(),
}));
vi.mock("@/data/session.repository", () => ({
  insertSession: vi.fn(),
  findSessionUser: vi.fn(),
  deleteSession: vi.fn(),
}));

const alice = { id: 1, email: "alice@exemple.fr" };

beforeEach(() => {
  vi.mocked(findUserByEmail).mockReset().mockResolvedValue(null);
  vi.mocked(insertUser).mockReset().mockResolvedValue(alice);
  vi.mocked(insertSession).mockReset().mockResolvedValue(undefined);
  vi.mocked(findSessionUser).mockReset().mockResolvedValue(null);
  vi.mocked(deleteSession).mockReset().mockResolvedValue(undefined);
});

// Inscrit alice et renvoie le haché enregistré, pour simuler un compte existant.
async function compteExistant(password = "motdepasse") {
  await signUp({ email: alice.email, password });
  const { passwordHash } = vi.mocked(insertUser).mock.calls[0][0];
  vi.mocked(findUserByEmail).mockResolvedValue({ ...alice, passwordHash });
  vi.mocked(insertSession).mockClear();
}

describe("signUp", () => {
  it("crée le compte, ouvre une session et renvoie son jeton", async () => {
    const result = await signUp({ email: " Alice@Exemple.fr ", password: "motdepasse" });

    expect(result).toEqual({
      ok: true,
      user: alice,
      token: expect.any(String),
      expiresAt: expect.any(Date),
    });
    expect(insertUser).toHaveBeenCalledWith({
      email: "alice@exemple.fr",
      passwordHash: expect.any(String),
    });
    if (!result.ok) throw new Error("inscription refusée");
    const session = vi.mocked(insertSession).mock.calls[0][0];
    expect(session.userId).toBe(alice.id);
    expect(session.tokenHash).not.toBe(result.token);
    expect(session.expiresAt).toEqual(result.expiresAt);
  });

  it("n'enregistre jamais le mot de passe en clair", async () => {
    await signUp({ email: alice.email, password: "motdepasse" });

    const { passwordHash } = vi.mocked(insertUser).mock.calls[0][0];
    expect(passwordHash).not.toContain("motdepasse");
  });

  it.each(["alice", "alice@", "@exemple.fr", "alice@exemple", "", null])(
    "refuse l'e-mail %s",
    async (email) => {
      const result = await signUp({ email, password: "motdepasse" });

      expect(result).toEqual({ ok: false, error: "email_invalide" });
      expect(insertUser).not.toHaveBeenCalled();
    },
  );

  it.each(["", "1234567", null])("refuse le mot de passe %s (moins de 8 caractères)", async (password) => {
    const result = await signUp({ email: alice.email, password });

    expect(result).toEqual({ ok: false, error: "mot_de_passe_trop_court" });
    expect(insertUser).not.toHaveBeenCalled();
  });

  it("refuse un e-mail déjà utilisé", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue({ ...alice, passwordHash: "h" });

    const result = await signUp({ email: alice.email, password: "motdepasse" });

    expect(result).toEqual({ ok: false, error: "email_deja_utilise" });
    expect(insertUser).not.toHaveBeenCalled();
  });
});

describe("signUp concurrent (#8)", () => {
  it("renvoie email_deja_utilise si le compte a été créé entre la vérification et l'insertion", async () => {
    vi.mocked(insertUser).mockResolvedValue(null);

    const result = await signUp({ email: alice.email, password: "motdepasse" });

    expect(result).toEqual({ ok: false, error: "email_deja_utilise" });
    expect(insertSession).not.toHaveBeenCalled();
  });
});

describe("signIn", () => {
  it("ouvre une session avec le bon mot de passe", async () => {
    await compteExistant();

    const result = await signIn({ email: "ALICE@exemple.fr", password: "motdepasse" });

    expect(result).toMatchObject({ ok: true, user: alice, token: expect.any(String) });
    expect(insertSession).toHaveBeenCalledOnce();
  });

  it("refuse un mauvais mot de passe sans ouvrir de session", async () => {
    await compteExistant();

    const result = await signIn({ email: alice.email, password: "mauvais!!" });

    expect(result).toEqual({ ok: false, error: "identifiants_invalides" });
    expect(insertSession).not.toHaveBeenCalled();
  });

  it("refuse un e-mail inconnu avec la même erreur", async () => {
    const result = await signIn({ email: "inconnu@exemple.fr", password: "motdepasse" });

    expect(result).toEqual({ ok: false, error: "identifiants_invalides" });
    expect(insertSession).not.toHaveBeenCalled();
  });
});

describe("getSessionUser", () => {
  it("renvoie null sans jeton", async () => {
    expect(await getSessionUser(undefined)).toBeNull();
    expect(findSessionUser).not.toHaveBeenCalled();
  });

  it("renvoie null pour un jeton inconnu ou expiré", async () => {
    expect(await getSessionUser("jeton")).toBeNull();
  });

  it("renvoie l'utilisateur de la session ouverte", async () => {
    const result = await signUp({ email: alice.email, password: "motdepasse" });
    if (!result.ok) throw new Error("inscription refusée");
    const { tokenHash } = vi.mocked(insertSession).mock.calls[0][0];
    vi.mocked(findSessionUser).mockImplementation(async (hash) =>
      hash === tokenHash ? alice : null,
    );

    expect(await getSessionUser(result.token)).toEqual(alice);
    expect(findSessionUser).toHaveBeenCalledWith(tokenHash, expect.any(Date));
  });
});

describe("signOut", () => {
  it("supprime la session du jeton", async () => {
    const result = await signUp({ email: alice.email, password: "motdepasse" });
    if (!result.ok) throw new Error("inscription refusée");
    const { tokenHash } = vi.mocked(insertSession).mock.calls[0][0];

    await signOut(result.token);

    expect(deleteSession).toHaveBeenCalledWith(tokenHash);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearAttempts, recordAttempt } from "@/data/login-attempt.repository";
import { findUserByEmail, insertUser } from "@/data/user.repository";
import {
  deleteSession,
  findSessionUser,
  insertSession,
} from "@/data/session.repository";
import { getSessionUser, signIn, signOut, signUp } from "./auth.service";

vi.mock("@/data/login-attempt.repository", () => ({
  recordAttempt: vi.fn(),
  clearAttempts: vi.fn(),
}));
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
const ip = "203.0.113.7";

beforeEach(() => {
  vi.mocked(recordAttempt).mockReset().mockResolvedValue(1);
  vi.mocked(clearAttempts).mockReset().mockResolvedValue(undefined);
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

    const result = await signIn({ email: "ALICE@exemple.fr", password: "motdepasse", ip });

    expect(result).toMatchObject({ ok: true, user: alice, token: expect.any(String) });
    expect(insertSession).toHaveBeenCalledOnce();
  });

  it("refuse un mauvais mot de passe sans ouvrir de session", async () => {
    await compteExistant();

    const result = await signIn({ email: alice.email, password: "mauvais!!", ip });

    expect(result).toEqual({ ok: false, error: "identifiants_invalides" });
    expect(insertSession).not.toHaveBeenCalled();
  });

  it("refuse un e-mail inconnu avec la même erreur", async () => {
    const result = await signIn({ email: "inconnu@exemple.fr", password: "motdepasse", ip });

    expect(result).toEqual({ ok: false, error: "identifiants_invalides" });
    expect(insertSession).not.toHaveBeenCalled();
  });
});

describe("signIn : limite de tentatives (#12)", () => {
  // Compteurs en mémoire, à la place de la base.
  let counts: Map<string, number>;

  beforeEach(() => {
    counts = new Map();
    vi.mocked(recordAttempt).mockImplementation(async (key) => {
      counts.set(key, (counts.get(key) ?? 0) + 1);
      return counts.get(key)!;
    });
    vi.mocked(clearAttempts).mockImplementation(async (key) => {
      counts.delete(key);
    });
  });

  const essai = (email: string, password: string, from: string | null) =>
    signIn({ email, password, ip: from });

  async function echecs(n: number, email: (i: number) => string, from: (i: number) => string | null) {
    for (let i = 0; i < n; i++) {
      expect(await essai(email(i), "mauvais!!", from(i))).toEqual({
        ok: false,
        error: "identifiants_invalides",
      });
    }
  }

  it("bloque un compte après 10 échecs, même avec le bon mot de passe et une autre IP", async () => {
    await compteExistant();
    await echecs(10, () => alice.email, (i) => `203.0.113.${i}`);
    vi.mocked(findUserByEmail).mockClear();

    const result = await essai(" ALICE@exemple.fr", "motdepasse", "198.51.100.1");

    expect(result).toEqual({ ok: false, error: "trop_de_tentatives" });
    expect(findUserByEmail).not.toHaveBeenCalled();
    expect(insertSession).not.toHaveBeenCalled();
  });

  it("bloque de la même façon un e-mail inconnu, sans révéler s'il a un compte", async () => {
    await echecs(10, () => "inconnu@exemple.fr", () => null);

    expect(await essai("inconnu@exemple.fr", "mauvais!!", null)).toEqual({
      ok: false,
      error: "trop_de_tentatives",
    });
  });

  it("bloque une IP après 30 tentatives sur des comptes différents, sans pénaliser le compte visé", async () => {
    await echecs(30, (i) => `compte${i}@exemple.fr`, () => ip);
    await compteExistant();

    expect(await essai(alice.email, "motdepasse", ip)).toEqual({
      ok: false,
      error: "trop_de_tentatives",
    });
    expect(await essai(alice.email, "motdepasse", "198.51.100.1")).toMatchObject({ ok: true });
    expect(counts.size).toBe(32);
  });

  it("une connexion réussie remet le compteur du compte à zéro, pas celui de l'IP", async () => {
    await compteExistant();
    await echecs(9, () => alice.email, () => ip);

    expect(await essai(alice.email, "motdepasse", ip)).toMatchObject({ ok: true });

    expect([...counts.values()]).toEqual([10]);
  });

  it("compte sur 15 minutes et n'enregistre ni l'e-mail ni l'IP en clair", async () => {
    await essai("inconnu@exemple.fr", "mauvais!!", ip);

    expect(recordAttempt).toHaveBeenCalledTimes(2);
    for (const [key, now, expiresAt] of vi.mocked(recordAttempt).mock.calls) {
      expect(key).not.toContain("inconnu");
      expect(key).not.toContain(ip);
      expect(expiresAt.getTime() - now.getTime()).toBe(15 * 60 * 1000);
    }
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

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./test-db";
import { userRepository } from "./user.repository";

let t: TestDb;

beforeEach(async () => {
  t = await createTestDb();
});

afterEach(() => t.dispose());

describe("user.repository", () => {
  it("enregistre un utilisateur et le retrouve par e-mail", async () => {
    const repo = userRepository(t.db);

    const user = await repo.insertUser({ email: "alice@exemple.fr", passwordHash: "hash" });

    expect(user).toEqual({ id: expect.any(Number), email: "alice@exemple.fr" });
    expect(await repo.findUserByEmail("alice@exemple.fr")).toEqual({
      ...user,
      passwordHash: "hash",
    });
  });

  it("renvoie null pour un e-mail inconnu", async () => {
    expect(await userRepository(t.db).findUserByEmail("inconnu@exemple.fr")).toBeNull();
  });

  it("renvoie null pour un e-mail déjà pris, sans créer de second compte", async () => {
    const repo = userRepository(t.db);
    const alice = await repo.insertUser({ email: "alice@exemple.fr", passwordHash: "h" });

    await expect(
      repo.insertUser({ email: "alice@exemple.fr", passwordHash: "h2" }),
    ).resolves.toBeNull();
    expect(await repo.findUserByEmail("alice@exemple.fr")).toEqual({
      ...alice,
      passwordHash: "h",
    });
  });

  it("n'accepte qu'une inscription quand deux arrivent en même temps avec le même e-mail", async () => {
    const repo = userRepository(t.db);

    const results = await Promise.all([
      repo.insertUser({ email: "alice@exemple.fr", passwordHash: "h1" }),
      repo.insertUser({ email: "alice@exemple.fr", passwordHash: "h2" }),
    ]);

    expect(results.filter((user) => user !== null)).toHaveLength(1);
    expect(results.filter((user) => user === null)).toHaveLength(1);
  });
});

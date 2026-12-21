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

  it("refuse deux comptes avec le même e-mail", async () => {
    const repo = userRepository(t.db);
    await repo.insertUser({ email: "alice@exemple.fr", passwordHash: "h" });

    await expect(
      repo.insertUser({ email: "alice@exemple.fr", passwordHash: "h2" }),
    ).rejects.toThrow();
  });
});

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./test-db";
import { sessionRepository } from "./session.repository";
import { userRepository } from "./user.repository";

let t: TestDb;
let alice: { id: number; email: string };
const now = new Date("2026-12-21T10:00:00Z");
const tomorrow = new Date("2026-12-22T10:00:00Z");
const yesterday = new Date("2026-12-20T10:00:00Z");

beforeEach(async () => {
  t = await createTestDb();
  alice = (await userRepository(t.db).insertUser({ email: "alice@exemple.fr", passwordHash: "h" }))!;
});

afterEach(() => t.dispose());

describe("session.repository", () => {
  it("retrouve l'utilisateur d'une session valide", async () => {
    const repo = sessionRepository(t.db);
    await repo.insertSession({ tokenHash: "abc", userId: alice.id, expiresAt: tomorrow });

    expect(await repo.findSessionUser("abc", now)).toEqual(alice);
  });

  it("ignore un jeton inconnu", async () => {
    expect(await sessionRepository(t.db).findSessionUser("inconnu", now)).toBeNull();
  });

  it("ignore une session expirée", async () => {
    const repo = sessionRepository(t.db);
    await repo.insertSession({ tokenHash: "abc", userId: alice.id, expiresAt: yesterday });

    expect(await repo.findSessionUser("abc", now)).toBeNull();
  });

  it("supprime une session", async () => {
    const repo = sessionRepository(t.db);
    await repo.insertSession({ tokenHash: "abc", userId: alice.id, expiresAt: tomorrow });

    await repo.deleteSession("abc");

    expect(await repo.findSessionUser("abc", now)).toBeNull();
  });
});

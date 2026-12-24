import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./test-db";
import { loginAttemptRepository } from "./login-attempt.repository";

let t: TestDb;
const now = new Date("2026-12-24T10:00:00Z");
const in10min = new Date("2026-12-24T10:10:00Z");
const in15min = new Date("2026-12-24T10:15:00Z");
const in25min = new Date("2026-12-24T10:25:00Z");

beforeEach(async () => {
  t = await createTestDb();
});

afterEach(() => t.dispose());

describe("login-attempt.repository", () => {
  it("compte les tentatives de chaque clé séparément", async () => {
    const repo = loginAttemptRepository(t.db);

    expect(await repo.recordAttempt("a", now, in15min)).toBe(1);
    expect(await repo.recordAttempt("a", now, in15min)).toBe(2);
    expect(await repo.recordAttempt("b", now, in15min)).toBe(1);
  });

  it("n'en perd aucune quand elles arrivent en même temps", async () => {
    const repo = loginAttemptRepository(t.db);

    const counts = await Promise.all(
      Array.from({ length: 5 }, () => repo.recordAttempt("a", now, in15min)),
    );

    expect(counts.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("repart à 1 à l'expiration, que les nouvelles tentatives ne repoussent pas", async () => {
    const repo = loginAttemptRepository(t.db);
    await repo.recordAttempt("a", now, in15min);

    expect(await repo.recordAttempt("a", in10min, in25min)).toBe(2);
    expect(await repo.recordAttempt("a", in15min, in25min)).toBe(1);
  });

  it("supprime les compteurs expirés", async () => {
    const repo = loginAttemptRepository(t.db);
    await repo.recordAttempt("ancienne", now, in10min);

    await repo.recordAttempt("a", in15min, in25min);

    const rows = await t.db.execute("SELECT key FROM login_attempts");
    expect(rows.rows.map((row) => row.key)).toEqual(["a"]);
  });

  it("remet une clé à zéro sans toucher aux autres", async () => {
    const repo = loginAttemptRepository(t.db);
    await repo.recordAttempt("a", now, in15min);
    await repo.recordAttempt("b", now, in15min);

    await repo.clearAttempts("a");

    expect(await repo.recordAttempt("a", now, in15min)).toBe(1);
    expect(await repo.recordAttempt("b", now, in15min)).toBe(2);
  });

  it("conserve les tentatives après redémarrage", async () => {
    await loginAttemptRepository(t.db).recordAttempt("a", now, in15min);

    const db = await t.reopen();

    expect(await loginAttemptRepository(db).recordAttempt("a", now, in15min)).toBe(2);
  });
});

import { afterEach, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "../test-db";
import { migrations } from ".";

let t: TestDb;

afterEach(() => t.dispose());

describe("migration 002_auth", () => {
  it("supprime les peintures sans propriétaire du lot 1", async () => {
    t = await createTestDb(migrations.filter((m) => m.id === "001_create_paints"));
    await t.db.execute("INSERT INTO paints (color, quantity) VALUES ('#4A6B3A', 2)");

    const db = await t.reopen();

    const result = await db.execute("SELECT COUNT(*) AS n FROM paints");
    expect(Number(result.rows[0].n)).toBe(0);
  });
});

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openDb, type Db } from "./db";
import { paintRepository } from "./paint.repository";

let dir: string;
let url: string;
let db: Db;

beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "pipeline-"));
  url = `file:${join(dir, "test.db")}`;
  db = await openDb(url);
});

afterEach(() => {
  db.close();
  rmSync(dir, { recursive: true, force: true });
});

describe("paint.repository", () => {
  it("enregistre une peinture et la liste", async () => {
    const repo = paintRepository(db);

    const paint = await repo.insertPaint({ color: "#4A6B3A", quantity: 2 });

    expect(paint).toEqual({ id: expect.any(Number), color: "#4A6B3A", quantity: 2 });
    expect(await repo.listPaints()).toEqual([paint]);
  });

  it("retrouve une peinture par sa couleur", async () => {
    const repo = paintRepository(db);
    const paint = await repo.insertPaint({ color: "#4A6B3A", quantity: 2 });

    expect(await repo.findPaintByColor("#4A6B3A")).toEqual(paint);
    expect(await repo.findPaintByColor("#000000")).toBeNull();
  });

  it("conserve les peintures après fermeture et réouverture de la base (redémarrage)", async () => {
    await paintRepository(db).insertPaint({ color: "#4A6B3A", quantity: 2 });
    db.close();

    db = await openDb(url);

    expect(await paintRepository(db).listPaints()).toEqual([
      { id: expect.any(Number), color: "#4A6B3A", quantity: 2 },
    ]);
  });

  it("refuse deux peintures de même couleur", async () => {
    const repo = paintRepository(db);
    await repo.insertPaint({ color: "#4A6B3A", quantity: 2 });

    await expect(
      repo.insertPaint({ color: "#4A6B3A", quantity: 1 }),
    ).rejects.toThrow();
    expect(await repo.listPaints()).toHaveLength(1);
  });
});

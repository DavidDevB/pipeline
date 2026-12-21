// Base temporaire pour les tests de la couche données.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openDb, type Db } from "./db";
import { migrations } from "./migrations";

export type TestDb = { db: Db; url: string; reopen: () => Promise<Db>; dispose: () => void };

export async function createTestDb(list = migrations): Promise<TestDb> {
  const dir = mkdtempSync(join(tmpdir(), "pipeline-"));
  const url = `file:${join(dir, "test.db")}`;
  const handle: TestDb = {
    db: await openDb(url, undefined, list),
    url,
    async reopen() {
      handle.db.close();
      handle.db = await openDb(url);
      return handle.db;
    },
    dispose() {
      handle.db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
  return handle;
}

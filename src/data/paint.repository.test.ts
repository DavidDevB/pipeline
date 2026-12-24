import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./test-db";
import { paintRepository } from "./paint.repository";
import { userRepository } from "./user.repository";

let t: TestDb;
let alice: number;
let bob: number;

beforeEach(async () => {
  t = await createTestDb();
  const users = userRepository(t.db);
  alice = (await users.insertUser({ email: "alice@exemple.fr", passwordHash: "h" }))!.id;
  bob = (await users.insertUser({ email: "bob@exemple.fr", passwordHash: "h" }))!.id;
});

afterEach(() => t.dispose());

describe("paint.repository", () => {
  it("enregistre une peinture et la liste", async () => {
    const repo = paintRepository(t.db);

    const paint = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });

    expect(paint).toEqual({ id: expect.any(Number), color: "#4A6B3A", quantity: 2 });
    expect(await repo.listPaints(alice)).toEqual([paint]);
  });

  it("renvoie un stock vide pour un nouvel utilisateur", async () => {
    expect(await paintRepository(t.db).listPaints(alice)).toEqual([]);
  });

  it("retrouve une peinture par sa couleur, dans le stock de l'utilisateur", async () => {
    const repo = paintRepository(t.db);
    const paint = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });

    expect(await repo.findPaintByColor(alice, "#4A6B3A")).toEqual(paint);
    expect(await repo.findPaintByColor(alice, "#000000")).toBeNull();
    expect(await repo.findPaintByColor(bob, "#4A6B3A")).toBeNull();
  });

  it("ne liste que les peintures de l'utilisateur", async () => {
    const repo = paintRepository(t.db);
    const deAlice = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });
    const deBob = await repo.insertPaint(bob, { color: "#112233", quantity: 1 });

    expect(await repo.listPaints(alice)).toEqual([deAlice]);
    expect(await repo.listPaints(bob)).toEqual([deBob]);
  });

  it("permet la même couleur dans deux stocks différents", async () => {
    const repo = paintRepository(t.db);
    await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });

    await expect(
      repo.insertPaint(bob, { color: "#4A6B3A", quantity: 1 }),
    ).resolves.toMatchObject({ color: "#4A6B3A" });
  });

  it("refuse deux peintures de même couleur dans un même stock", async () => {
    const repo = paintRepository(t.db);
    await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });

    await expect(
      repo.insertPaint(alice, { color: "#4A6B3A", quantity: 1 }),
    ).rejects.toThrow();
    expect(await repo.listPaints(alice)).toHaveLength(1);
  });

  it("conserve les peintures après fermeture et réouverture de la base (redémarrage)", async () => {
    await paintRepository(t.db).insertPaint(alice, { color: "#4A6B3A", quantity: 2 });

    const db = await t.reopen();

    expect(await paintRepository(db).listPaints(alice)).toEqual([
      { id: expect.any(Number), color: "#4A6B3A", quantity: 2 },
    ]);
  });

  it("passe la quantité de 2 à 1 et la conserve après redémarrage", async () => {
    const repo = paintRepository(t.db);
    const { id } = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });

    expect(await repo.changeQuantity(alice, id, -1)).toEqual({
      id,
      color: "#4A6B3A",
      quantity: 1,
    });

    const db = await t.reopen();
    expect(await paintRepository(db).listPaints(alice)).toEqual([
      { id, color: "#4A6B3A", quantity: 1 },
    ]);
  });

  it("passe la quantité de 1 à 0, puis de 0 à 1", async () => {
    const repo = paintRepository(t.db);
    const { id } = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 1 });

    expect(await repo.changeQuantity(alice, id, -1)).toMatchObject({ quantity: 0 });
    expect(await repo.changeQuantity(alice, id, 1)).toMatchObject({ quantity: 1 });
  });

  it("renvoie null et garde 0 quand on diminue une quantité à 0", async () => {
    const repo = paintRepository(t.db);
    const { id } = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 0 });

    expect(await repo.changeQuantity(alice, id, -1)).toBeNull();
    expect(await repo.listPaints(alice)).toMatchObject([{ quantity: 0 }]);
  });

  it("ne perd aucun changement quand deux arrivent en même temps", async () => {
    const repo = paintRepository(t.db);
    const { id } = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 3 });

    await Promise.all([
      repo.changeQuantity(alice, id, -1),
      repo.changeQuantity(alice, id, -1),
    ]);

    expect(await repo.listPaints(alice)).toMatchObject([{ quantity: 1 }]);
  });

  it("ne modifie pas la peinture d'un autre utilisateur", async () => {
    const repo = paintRepository(t.db);
    const { id } = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });

    expect(await repo.changeQuantity(bob, id, -1)).toBeNull();
    expect(await repo.listPaints(alice)).toMatchObject([{ quantity: 2 }]);
  });

  it("supprime une peinture, toujours absente après redémarrage", async () => {
    const repo = paintRepository(t.db);
    const { id } = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });
    const reste = await repo.insertPaint(alice, { color: "#112233", quantity: 1 });

    await repo.deletePaint(alice, id);

    expect(await repo.listPaints(alice)).toEqual([reste]);
    const db = await t.reopen();
    expect(await paintRepository(db).listPaints(alice)).toEqual([reste]);
  });

  it("ne touche pas à la même couleur dans le stock d'un autre utilisateur", async () => {
    const repo = paintRepository(t.db);
    const deAlice = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });
    const deBob = await repo.insertPaint(bob, { color: "#4A6B3A", quantity: 1 });

    await repo.deletePaint(alice, deAlice.id);

    expect(await repo.listPaints(alice)).toEqual([]);
    expect(await repo.listPaints(bob)).toEqual([deBob]);
  });

  it("ne supprime pas la peinture d'un autre utilisateur", async () => {
    const repo = paintRepository(t.db);
    const deAlice = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });

    await repo.deletePaint(bob, deAlice.id);

    expect(await repo.listPaints(alice)).toEqual([deAlice]);
  });

  it("permet d'ajouter à nouveau une couleur supprimée", async () => {
    const repo = paintRepository(t.db);
    const { id } = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 2 });
    await repo.deletePaint(alice, id);

    const paint = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 1 });

    expect(await repo.listPaints(alice)).toEqual([paint]);
  });

  it("relit à 0 une peinture passée de 1 à 0", async () => {
    const repo = paintRepository(t.db);
    const { id } = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 1 });

    await repo.changeQuantity(alice, id, -1);

    expect(await repo.listPaints(alice)).toEqual([{ id, color: "#4A6B3A", quantity: 0 }]);
  });

  it("ajoute 2 à une peinture épuisée et le conserve après redémarrage", async () => {
    const repo = paintRepository(t.db);
    const { id } = await repo.insertPaint(alice, { color: "#4A6B3A", quantity: 0 });

    expect(await repo.changeQuantity(alice, id, 2)).toMatchObject({ quantity: 2 });

    const db = await t.reopen();
    expect(await paintRepository(db).listPaints(alice)).toEqual([
      { id, color: "#4A6B3A", quantity: 2 },
    ]);
  });
});

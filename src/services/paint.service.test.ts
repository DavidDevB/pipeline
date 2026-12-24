import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  changeQuantity,
  deletePaint,
  findPaintByColor,
  insertPaint,
  listPaints,
} from "@/data/paint.repository";
import {
  addPaint,
  decreaseQuantity,
  increaseQuantity,
  listShoppingList,
  listStock,
  removePaint,
  restockPaint,
} from "./paint.service";

vi.mock("@/data/paint.repository", () => ({
  changeQuantity: vi.fn(),
  deletePaint: vi.fn(),
  findPaintByColor: vi.fn(),
  insertPaint: vi.fn(),
  listPaints: vi.fn(),
}));

const alice = 7;
const vert = { id: 1, color: "#4A6B3A", quantity: 2 };

beforeEach(() => {
  vi.mocked(changeQuantity).mockReset().mockResolvedValue(vert);
  vi.mocked(deletePaint).mockReset().mockResolvedValue(undefined);
  vi.mocked(findPaintByColor).mockReset().mockResolvedValue(null);
  vi.mocked(insertPaint).mockReset().mockResolvedValue(vert);
  vi.mocked(listPaints).mockReset().mockResolvedValue([vert]);
});

describe("addPaint", () => {
  it("ajoute #4A6B3A en quantité 2 dans le stock de l'utilisateur", async () => {
    const result = await addPaint(alice, { color: "#4A6B3A", quantity: "2" });

    expect(result).toEqual({ ok: true, paint: vert });
    expect(insertPaint).toHaveBeenCalledWith(alice, { color: "#4A6B3A", quantity: 2 });
  });

  it("normalise la couleur en #RRGGBB majuscule", async () => {
    await addPaint(alice, { color: "#4a6b3a", quantity: 2 });

    expect(insertPaint).toHaveBeenCalledWith(alice, { color: "#4A6B3A", quantity: 2 });
  });

  it("accepte une quantité à 0", async () => {
    const result = await addPaint(alice, { color: "#4A6B3A", quantity: "0" });

    expect(result.ok).toBe(true);
  });

  it.each([-1, "-1", 1.5, "1.5", "abc", "", " ", null, undefined])(
    "refuse la quantité %s sans rien enregistrer",
    async (quantity) => {
      const result = await addPaint(alice, { color: "#4A6B3A", quantity });

      expect(result).toEqual({ ok: false, error: "quantite_invalide" });
      expect(insertPaint).not.toHaveBeenCalled();
    },
  );

  it.each(["vert", "#12345", "#GGGGGG", "", null])(
    "refuse la couleur %s sans rien enregistrer",
    async (color) => {
      const result = await addPaint(alice, { color, quantity: 2 });

      expect(result).toEqual({ ok: false, error: "couleur_invalide" });
      expect(insertPaint).not.toHaveBeenCalled();
    },
  );

  it("signale une couleur déjà dans le stock de l'utilisateur sans l'ajouter", async () => {
    vi.mocked(findPaintByColor).mockResolvedValue(vert);

    const result = await addPaint(alice, { color: "#4a6b3a", quantity: 1 });

    expect(result).toEqual({ ok: false, error: "deja_en_stock" });
    expect(findPaintByColor).toHaveBeenCalledWith(alice, "#4A6B3A");
    expect(insertPaint).not.toHaveBeenCalled();
  });
});

describe("listStock", () => {
  it("renvoie les peintures de l'utilisateur", async () => {
    await expect(listStock(alice)).resolves.toEqual([{ ...vert, soldOut: false }]);
    expect(listPaints).toHaveBeenCalledWith(alice);
  });

  it.each([
    [0, true],
    [1, false],
    [2, false],
  ])("quantité %i : épuisée = %s", async (quantity, soldOut) => {
    vi.mocked(listPaints).mockResolvedValue([{ ...vert, quantity }]);

    await expect(listStock(alice)).resolves.toEqual([{ ...vert, quantity, soldOut }]);
  });
});

describe("decreaseQuantity", () => {
  it("retire 1 à la peinture de l'utilisateur", async () => {
    await decreaseQuantity(alice, vert.id);

    expect(changeQuantity).toHaveBeenCalledExactlyOnceWith(alice, vert.id, -1);
  });

  it("ne lève pas d'erreur quand la quantité est déjà à 0", async () => {
    vi.mocked(changeQuantity).mockResolvedValue(null);

    await expect(decreaseQuantity(alice, vert.id)).resolves.toBeUndefined();
  });
});

describe("increaseQuantity", () => {
  it("ajoute 1 à la peinture de l'utilisateur", async () => {
    await increaseQuantity(alice, vert.id);

    expect(changeQuantity).toHaveBeenCalledExactlyOnceWith(alice, vert.id, 1);
  });
});

describe("removePaint", () => {
  it("supprime la peinture de l'utilisateur", async () => {
    await removePaint(alice, vert.id);

    expect(deletePaint).toHaveBeenCalledExactlyOnceWith(alice, vert.id);
  });
});

describe("identifiant de peinture invalide", () => {
  it.each([0, -1, 1.5, "1", null, undefined, {}])("ignore %s", async (paintId) => {
    await decreaseQuantity(alice, paintId);
    await increaseQuantity(alice, paintId);
    await removePaint(alice, paintId);

    expect(changeQuantity).not.toHaveBeenCalled();
    expect(deletePaint).not.toHaveBeenCalled();
  });
});

describe("listShoppingList", () => {
  it("ne renvoie que les peintures épuisées de l'utilisateur", async () => {
    const epuisee = { id: 2, color: "#112233", quantity: 0 };
    vi.mocked(listPaints).mockResolvedValue([
      vert,
      epuisee,
      { id: 3, color: "#445566", quantity: 1 },
    ]);

    await expect(listShoppingList(alice)).resolves.toEqual([{ ...epuisee, soldOut: true }]);
    expect(listPaints).toHaveBeenCalledWith(alice);
  });

  it("est vide quand aucune peinture n'est épuisée", async () => {
    await expect(listShoppingList(alice)).resolves.toEqual([]);
  });
});

describe("restockPaint", () => {
  it("ajoute la quantité achetée au stock de l'utilisateur", async () => {
    await expect(restockPaint(alice, vert.id, "2")).resolves.toEqual({ ok: true });

    expect(changeQuantity).toHaveBeenCalledExactlyOnceWith(alice, vert.id, 2);
  });

  it.each(["0", "-1", "1.5", "", "abc", null])(
    "refuse la quantité achetée « %s » sans rien enregistrer",
    async (quantity) => {
      await expect(restockPaint(alice, vert.id, quantity)).resolves.toEqual({
        ok: false,
        error: "quantite_invalide",
      });
      expect(changeQuantity).not.toHaveBeenCalled();
    },
  );

  it("signale une peinture qui n'est plus dans le stock", async () => {
    vi.mocked(changeQuantity).mockResolvedValue(null);

    await expect(restockPaint(alice, vert.id, "2")).resolves.toEqual({
      ok: false,
      error: "introuvable",
    });
  });

  it("signale un identifiant invalide sans rien enregistrer", async () => {
    await expect(restockPaint(alice, "1", "2")).resolves.toEqual({
      ok: false,
      error: "introuvable",
    });
    expect(changeQuantity).not.toHaveBeenCalled();
  });
});

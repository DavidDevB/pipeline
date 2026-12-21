import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  findPaintByColor,
  insertPaint,
  listPaints,
} from "@/data/paint.repository";
import { addPaint, listStock } from "./paint.service";

vi.mock("@/data/paint.repository", () => ({
  findPaintByColor: vi.fn(),
  insertPaint: vi.fn(),
  listPaints: vi.fn(),
}));

const vert = { id: 1, color: "#4A6B3A", quantity: 2 };

beforeEach(() => {
  vi.mocked(findPaintByColor).mockReset().mockResolvedValue(null);
  vi.mocked(insertPaint).mockReset().mockResolvedValue(vert);
  vi.mocked(listPaints).mockReset().mockResolvedValue([vert]);
});

describe("addPaint", () => {
  it("ajoute #4A6B3A en quantité 2 dans un stock vide", async () => {
    const result = await addPaint({ color: "#4A6B3A", quantity: "2" });

    expect(result).toEqual({ ok: true, paint: vert });
    expect(insertPaint).toHaveBeenCalledWith({ color: "#4A6B3A", quantity: 2 });
  });

  it("normalise la couleur en #RRGGBB majuscule", async () => {
    await addPaint({ color: "#4a6b3a", quantity: 2 });

    expect(insertPaint).toHaveBeenCalledWith({ color: "#4A6B3A", quantity: 2 });
  });

  it("accepte une quantité à 0", async () => {
    const result = await addPaint({ color: "#4A6B3A", quantity: "0" });

    expect(result.ok).toBe(true);
  });

  it.each([-1, "-1", 1.5, "1.5", "abc", "", " ", null, undefined])(
    "refuse la quantité %s sans rien enregistrer",
    async (quantity) => {
      const result = await addPaint({ color: "#4A6B3A", quantity });

      expect(result).toEqual({ ok: false, error: "quantite_invalide" });
      expect(insertPaint).not.toHaveBeenCalled();
    },
  );

  it.each(["vert", "#12345", "#GGGGGG", "", null])(
    "refuse la couleur %s sans rien enregistrer",
    async (color) => {
      const result = await addPaint({ color, quantity: 2 });

      expect(result).toEqual({ ok: false, error: "couleur_invalide" });
      expect(insertPaint).not.toHaveBeenCalled();
    },
  );

  it("signale une couleur déjà en stock sans l'ajouter", async () => {
    vi.mocked(findPaintByColor).mockResolvedValue(vert);

    const result = await addPaint({ color: "#4a6b3a", quantity: 1 });

    expect(result).toEqual({ ok: false, error: "deja_en_stock" });
    expect(findPaintByColor).toHaveBeenCalledWith("#4A6B3A");
    expect(insertPaint).not.toHaveBeenCalled();
  });
});

describe("listStock", () => {
  it("renvoie les peintures de la couche données", async () => {
    await expect(listStock()).resolves.toEqual([vert]);
  });
});

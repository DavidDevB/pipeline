// Règles métier du stock de peintures.
import {
  changeQuantity,
  deletePaint,
  findPaintByColor,
  insertPaint,
  listPaints,
  type Paint,
} from "@/data/paint.repository";

export type { Paint };

// Une peinture du stock, avec son statut « épuisée » (quantité à 0).
export type StockPaint = Paint & { soldOut: boolean };

export type AddPaintError =
  | "couleur_invalide"
  | "quantite_invalide"
  | "deja_en_stock";

export type AddPaintResult =
  | { ok: true; paint: Paint }
  | { ok: false; error: AddPaintError };

const HEX_COLOR = /^#[0-9A-F]{6}$/;

function parseColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const color = value.trim().toUpperCase();
  return HEX_COLOR.test(color) ? color : null;
}

function parseQuantity(value: unknown): number | null {
  if (typeof value === "string") {
    if (!/^\s*-?\d+(\.\d+)?\s*$/.test(value)) return null;
    value = Number(value);
  }
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    return null;
  }
  return value;
}

export async function addPaint(userId: number, input: {
  color: unknown;
  quantity: unknown;
}): Promise<AddPaintResult> {
  const color = parseColor(input.color);
  if (!color) return { ok: false, error: "couleur_invalide" };

  const quantity = parseQuantity(input.quantity);
  if (quantity === null) return { ok: false, error: "quantite_invalide" };

  if (await findPaintByColor(userId, color)) {
    return { ok: false, error: "deja_en_stock" };
  }

  const paint = await insertPaint(userId, { color, quantity });
  return { ok: true, paint };
}

export async function listStock(userId: number): Promise<StockPaint[]> {
  const paints = await listPaints(userId);
  return paints.map((paint) => ({ ...paint, soldOut: paint.quantity === 0 }));
}

// L'identifiant vient du navigateur : s'il est invalide, rien ne change.
function isPaintId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

async function adjustQuantity(userId: number, paintId: unknown, delta: number): Promise<void> {
  if (!isPaintId(paintId)) return;
  await changeQuantity(userId, paintId, delta);
}

export function increaseQuantity(userId: number, paintId: unknown): Promise<void> {
  return adjustQuantity(userId, paintId, 1);
}

// À 0, la quantité ne bouge plus : elle n'est jamais négative.
export function decreaseQuantity(userId: number, paintId: unknown): Promise<void> {
  return adjustQuantity(userId, paintId, -1);
}

// Retrait définitif. Une peinture déjà retirée n'est pas une erreur.
export async function removePaint(userId: number, paintId: unknown): Promise<void> {
  if (!isPaintId(paintId)) return;
  await deletePaint(userId, paintId);
}

// Liste de courses : déduite du stock, jamais stockée à part.
export async function listShoppingList(userId: number): Promise<StockPaint[]> {
  return (await listStock(userId)).filter((paint) => paint.soldOut);
}

export type RestockError = "quantite_invalide" | "introuvable";
export type RestockResult = { ok: true } | { ok: false; error: RestockError };

// Rachat : la quantité achetée (au moins 1) s'ajoute au stock.
export async function restockPaint(
  userId: number,
  paintId: unknown,
  bought: unknown,
): Promise<RestockResult> {
  const quantity = parseQuantity(bought);
  if (quantity === null || quantity < 1) return { ok: false, error: "quantite_invalide" };

  if (!isPaintId(paintId) || !(await changeQuantity(userId, paintId, quantity))) {
    return { ok: false, error: "introuvable" };
  }
  return { ok: true };
}

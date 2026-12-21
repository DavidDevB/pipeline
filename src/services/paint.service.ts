// Règles métier du stock de peintures.
import {
  findPaintByColor,
  insertPaint,
  listPaints,
  type Paint,
} from "@/data/paint.repository";

export type { Paint };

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

export function listStock(userId: number): Promise<Paint[]> {
  return listPaints(userId);
}

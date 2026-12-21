// Accès aux peintures en base : lire et écrire, sans règle métier.
import { getDb, type Db } from "./db";

export type Paint = { id: number; color: string; quantity: number };

type Row = Record<string, unknown>;

function toPaint(row: Row): Paint {
  return {
    id: Number(row.id),
    color: String(row.color),
    quantity: Number(row.quantity),
  };
}

export function paintRepository(db: Db) {
  return {
    async insertPaint(paint: Omit<Paint, "id">): Promise<Paint> {
      const result = await db.execute({
        sql: "INSERT INTO paints (color, quantity) VALUES (?, ?) RETURNING id, color, quantity",
        args: [paint.color, paint.quantity],
      });
      return toPaint(result.rows[0]);
    },

    async findPaintByColor(color: string): Promise<Paint | null> {
      const result = await db.execute({
        sql: "SELECT id, color, quantity FROM paints WHERE color = ?",
        args: [color],
      });
      return result.rows[0] ? toPaint(result.rows[0]) : null;
    },

    async listPaints(): Promise<Paint[]> {
      const result = await db.execute(
        "SELECT id, color, quantity FROM paints ORDER BY id",
      );
      return result.rows.map(toPaint);
    },
  };
}

const app = async () => paintRepository(await getDb());

export const insertPaint = async (paint: Omit<Paint, "id">) =>
  (await app()).insertPaint(paint);
export const findPaintByColor = async (color: string) =>
  (await app()).findPaintByColor(color);
export const listPaints = async () => (await app()).listPaints();

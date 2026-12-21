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
    async insertPaint(userId: number, paint: Omit<Paint, "id">): Promise<Paint> {
      const result = await db.execute({
        sql: "INSERT INTO paints (user_id, color, quantity) VALUES (?, ?, ?) RETURNING id, color, quantity",
        args: [userId, paint.color, paint.quantity],
      });
      return toPaint(result.rows[0]);
    },

    async findPaintByColor(userId: number, color: string): Promise<Paint | null> {
      const result = await db.execute({
        sql: "SELECT id, color, quantity FROM paints WHERE user_id = ? AND color = ?",
        args: [userId, color],
      });
      return result.rows[0] ? toPaint(result.rows[0]) : null;
    },

    async listPaints(userId: number): Promise<Paint[]> {
      const result = await db.execute({
        sql: "SELECT id, color, quantity FROM paints WHERE user_id = ? ORDER BY id",
        args: [userId],
      });
      return result.rows.map(toPaint);
    },
  };
}

const app = async () => paintRepository(await getDb());

export const insertPaint = async (userId: number, paint: Omit<Paint, "id">) =>
  (await app()).insertPaint(userId, paint);
export const findPaintByColor = async (userId: number, color: string) =>
  (await app()).findPaintByColor(userId, color);
export const listPaints = async (userId: number) => (await app()).listPaints(userId);
